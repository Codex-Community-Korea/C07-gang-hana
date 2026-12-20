import * as T from 'three'
import { resource } from '../geometry/kit'

export async function localVisibility(props: any) {
  const names = ['fixed', 'lid', 'body', 'cover', 'tea', 'saucer', 'lamp', 'shaft', 'stopper', 'links']
  const args = new URLSearchParams(location.search),
    exporting = args.has('cavity')
  if (args.has('nocavity')) return
  let key = 2166136261,
    total = 0
  const surfaces: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = []
  const parts: BlobPart[] = []
  for (const name of names) {
    const part = props[name] as T.Group
    if (exporting) part.updateWorldMatrix(true, true)
    const inv = part.matrixWorld.clone().invert()
    const groupStart = surfaces.length
    part.traverse((o: any) => {
      if (!o.isMesh || o.material.transparent || !o.material.isMeshStandardMaterial) return
      surfaces.push(o)
      const g: T.BufferGeometry = o.geometry,
        vertices = g.attributes.position.count
      total += vertices
      key = Math.imul(key ^ vertices, 16777619)
      if (!exporting) return
      const a = g.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))
      const indices = g.index
        ? new Uint32Array(g.index.array)
        : Uint32Array.from({ length: vertices }, (_, i) => i)
      parts.push(
        new Uint32Array([
          surfaces.length === groupStart + 1 ? 1 : 0,
          vertices,
          indices.length,
          Number(o.material.side === T.DoubleSide),
        ]),
        new Float32Array(a.attributes.position.array),
        new Float32Array(a.attributes.normal.array),
        indices,
      )
      a.dispose()
    })
  }
  const id = (key >>> 0).toString(16)
  if (exporting) {
    const data = new Blob(parts)
    await fetch('./cavity?key=' + id + '&size=' + total + '&names=' + names.join(','), {
      method: 'POST',
      body: data,
    })
    ;(window as any).exportDone = true
    return
  }
  if (id !== 'fe094efa') throw Error('Rebuild visibility for prop set ' + id)
  const bytes = new Uint8Array(await (await fetch(resource('cavity-' + id + '.bin'))).arrayBuffer())
  if (bytes.length !== total) throw Error('Prop geometry and visibility data differ')
  const materials = new Map<T.MeshStandardMaterial, T.MeshStandardMaterial>()
  let pos = 0
  for (const obj of surfaces) {
    let mat = materials.get(obj.material)
    if (!mat) {
      mat = obj.material.clone()
      mat.onBeforeCompile = obj.material.onBeforeCompile
      mat.customProgramCacheKey = obj.material.customProgramCacheKey
      mat.vertexColors = true
      materials.set(obj.material, mat)
    }
    obj.material = mat
    const count = obj.geometry.attributes.position.count
    const rgb = new Uint8Array(3 * count)
    for (let n = 0; n < count; n++) {
      const shade = bytes[pos++]
      rgb[3 * n] = Math.min(255, shade + (255 - shade) * 0.077)
      rgb[3 * n + 1] = shade
      rgb[3 * n + 2] = Math.round(shade * (0.919 + (0.081 * shade) / 255))
    }
    obj.geometry.setAttribute('color', new T.BufferAttribute(rgb, 3, true))
  }
}
