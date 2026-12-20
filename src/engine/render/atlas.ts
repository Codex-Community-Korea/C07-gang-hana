import { globals, resource } from '../geometry/kit'
import * as T from 'three'
const border = 6
type Chart = { w: number; h: number; id: number; x: number; y: number }
export type LightAtlas = ReturnType<typeof createLightAtlas>
export function createLightAtlas(target: 'study' | 'train') {
  const study = target === 'study'
  const charts: Chart[] = []
  function prepare(root: T.Object3D) {
    root.traverse((node: any) => {
      if (!node.isMesh || node.material.transparent) return
      const g: T.BufferGeometry = node.geometry
      const coords = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)
      g.setAttribute('uv1', coords)
      const assign = (i: number, n: number, w: number, h: number, mode = 0) => {
        if (w * h < 0.0016 || Math.min(w, h) < 0.009 || node.material.metalness > 0.66) return
        const id = charts.length + 1
        charts.push({ id, w, h, x: 0, y: 0 })
        for (let j = i; j < i + n; j++) {
          if (study && g.type === 'PlaneGeometry') {
            const pitch = param.widthSegments + 1
            coords.setXY(
              j,
              id + (0.5 * (j % pitch)) / param.widthSegments,
              1 - Math.floor(j / pitch) / param.heightSegments,
            )
            continue
          }
          const u = mode ? g.attributes.position.getX(j) / w + 0.5 : g.attributes.uv.getX(j)
          const v = mode ? g.attributes.position.getY(j) / h + 0.5 : g.attributes.uv.getY(j)
          coords.setXY(j, id + u * 0.5, v)
        }
      }
      const param = (g as any).parameters
      if (g.type.includes('BoxGeometry')) {
        let { width: w, height: h, depth: d } = param
        for (let j = 0; j < 6; j++)
          assign((j * coords.count) / 6, coords.count / 6, j < 2 ? d : w, j < 2 ? h : j < 4 ? d : h)
      } else if (g.type === 'PlaneGeometry') {
        g.computeBoundingBox()
        const size = g.boundingBox.getSize(new T.Vector3()),
          s = size.toArray().sort((a, b) => b - a)
        let a = new T.Vector3().fromBufferAttribute(g.attributes.position, 0)
        let b = new T.Vector3().fromBufferAttribute(g.attributes.position, param.widthSegments)
        let u = a.distanceTo(b),
          v = a.distanceTo(
            new T.Vector3().fromBufferAttribute(g.attributes.position, coords.count - 1 - param.widthSegments),
          )
        if (study) {
          const length = (start: number, step: number, count: number) => {
            let length = 0
            a.fromBufferAttribute(g.attributes.position, start)
            for (let j = 1; j <= count; j++) {
              b.fromBufferAttribute(g.attributes.position, start + j * step)
              length += b.distanceTo(a)
              a.copy(b)
            }
            return length
          }
          const { widthSegments: w, heightSegments: h } = param
          u = length(Math.floor(h * 0.5) * (w + 1), 1, w)
          v = length(Math.floor(w * 0.5), w + 1, h)
        }
        assign(0, coords.count, u || s[0], v || s[1])
      } else if (g.type === 'ExtrudeGeometry' && root.name === 'shell' && param.options.depth === 0.015) {
        let chart = charts.length + 1
        charts.push({ id: chart, w: 1.031, h: 0.759, x: 0, y: 0 })
        for (let j = 0; j < coords.count; j++)
          if (
            g.attributes.normal.getZ(j) > 0.999 &&
            g.attributes.position.getZ(j) > 0.021 &&
            j < g.groups[0].count
          ) {
            coords.setXY(
              j,
              chart + 0.25 + g.attributes.position.getX(j) * 0.47,
              0.5 + g.attributes.position.getY(j) * 1.29,
            )
          }
      }
    })
  }
  function pack() {
    let x = 0,
      y = 0,
      row = 0
    const sorted = charts.map((c) => ({ ...c })).sort((a, b) => b.h - a.h)
    for (let density = 317; density > 24; density -= 3) {
      x = y = row = 0
      for (const c of sorted) {
        let w = Math.ceil(c.w * density) + 2 * border,
          h = Math.ceil(c.h * density) + 2 * border
        if (x + w >= 4096) {
          x = 0
          y += row
          row = 0
        }
        Object.assign(charts[c.id - 1], {
          x: x + border + 0.5,
          y: y + border + 0.5,
          w: w - border * 2 - 1,
          h: h - border * 2 - 1,
        })
        row = Math.max(row, h)
        x += w
      }
      if (y + row < 4096) return density
    }
    throw Error('Cabin atlas over capacity')
  }
  function layers(root: T.Object3D) {
    const nodes: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = []
    root.traverse((o: any) => {
      if (o.isMesh && o.geometry.attributes.uv1) nodes.push(o)
    })
    return nodes
  }

  async function apply(root: T.Object3D) {
    const nodes = layers(root),
      density = pack()
    let hash = 32889
    for (let obj of nodes) {
      let g = obj.geometry,
        c = g.attributes.uv1
      for (let i = 0; i < c.count; i++) {
        let u = c.getX(i),
          j = Math.floor(u)
        if (j === 0) continue
        const rect = charts[j - 1]
        c.setXY(i, (rect.x + rect.w * (u - j) * 2) / 4096, (rect.y + rect.h * c.getY(i)) / 4096)
      }
      // Merged batches were baked with one vertex per triangle corner.
      const count = g.userData.indexedBatch ? g.index.count : g.attributes.position.count
      hash = Math.imul(hash ^ count, 16777619)
    }
    for (const rect of charts) hash = Math.imul(hash ^ (rect.w * 4096 + rect.h), 16777619)
    const key = (hash >>> 0).toString(16),
      opts = new URLSearchParams(location.search)
    if (opts.has('bake') && study === (opts.get('bake') === 'study')) {
      root.updateWorldMatrix(true, true)
      const payload = []
      root.traverse((o: any) => {
        if (
          !o.isMesh ||
          o.material.transparent ||
          !o.castShadow ||
          !o.parent ||
          !o.geometry.attributes.position
        )
          return
        let n: any = o,
          active = study
        while (n) {
          if (n.userData.bake) active = true
          n = n.parent
        }
        if (!active) return
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
        g.applyMatrix4(o.matrixWorld)
        let count = g.attributes.position.count
        const attr = g.attributes.uv1
        const bytes = new Float32Array(count * 5 + 4)
        let col = o.material.color.clone()
        if (o.material.normalMap && o.material.map) {
          const name = o.material.map.image?.src || ''
          if (name.includes('leather')) col.multiplyScalar(0.62)
          else col.multiply(new T.Color(0.32, 0.149, 0.087))
        } else if (o.material.map) col.multiply(new T.Color(0.32, 0.19, 0.104))
        if (o.material.metalness > 0.64) col.multiplyScalar(0.41)
        bytes.set([count, col.r, col.g, col.b])
        bytes.set(g.attributes.position.array, 4)
        if (attr) bytes.set(attr.array, 4 + 3 * count)
        payload.push(bytes)
      })
      const blob = new Blob(payload)
      await fetch('./export?key=' + key + '&density=' + density + '&count=' + charts.length, {
        method: 'POST',
        body: blob,
      })
      ;(window as any).exportDone = true
      return
    }
    if (study) return key
    const path = resource('day-' + key + '.png')
    if (key !== '2ff9a3eb' && !opts.get('atlas')) throw new Error('No baked cabin lightmap for geometry ' + key)
    const [map, diffuse, panes] = await Promise.all(
      [opts.get('atlas') || path, resource('diffuse-' + key + '.png'), resource('panes-' + key + '.png')].map(
        (url) => new T.TextureLoader().loadAsync(url),
      ),
    )
    globals.diffuseGI.value = diffuse
    globals.skyMask.value = panes
    for (let layer of [map, diffuse, panes]) {
      layer.channel = 1
      layer.minFilter = T.LinearMipmapLinearFilter
      layer.anisotropy = 4
      layer.generateMipmaps = true
    }
    const copies = new Map<T.Material, T.MeshStandardMaterial>()
    for (const node of nodes) {
      const mat = node.material
      let clone = copies.get(mat)
      if (!clone) {
        clone = mat.clone()
        clone.customProgramCacheKey = mat.customProgramCacheKey
        clone.onBeforeCompile = mat.onBeforeCompile
        clone.lightMap = map
        clone.lightMapIntensity = 0
        copies.set(mat, clone)
      }
      node.material = clone
    }
  }

  return { prepare, apply }
}
