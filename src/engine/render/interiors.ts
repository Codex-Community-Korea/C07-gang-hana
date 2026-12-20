import * as T from 'three'
import { resource } from '../geometry/kit'

export async function interiors() {
  const params = new URLSearchParams(location.search)
  if (params.has('bake') || params.has('layout') || !window.DecompressionStream) return null
  const response = await fetch(resource('interiors.bin'))
  if (!response.ok || !response.body) return null
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
  const raw = new Uint16Array(await new Response(stream).arrayBuffer())
  if (raw.length !== (256 ** 2 + 192 ** 2) * 6 * 4 + 1920 * 1080) return null
  let offset = 0
  function reflection(size: number) {
    const faces = Array.from({ length: 6 }, () => {
      const start = offset
      offset += size * size * 4
      return new T.DataTexture(raw.subarray(start, offset), size, size, T.RGBAFormat, T.HalfFloatType)
    })
    const cube = new T.CubeTexture(faces)
    cube.type = T.HalfFloatType
    cube.generateMipmaps = false
    cube.minFilter = T.LinearFilter
    cube.needsUpdate = true
    return cube
  }
  return { train: reflection(256), study: reflection(192), luminance: raw.subarray(offset) }
}
