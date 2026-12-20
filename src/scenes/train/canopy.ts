import * as T from 'three'

const width = 64,
  rows = 32,
  density = width / 4
const pixels = new Uint8Array(width * rows).fill(255)
export const canopy = new T.DataTexture(pixels, width, rows, T.RedFormat)
canopy.minFilter = canopy.magFilter = T.LinearFilter
canopy.needsUpdate = true

type Tree = { x: number; z: number; height: number; width: number; kind: number }
function coverage(t: T.Texture) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')!
  c.imageSmoothingQuality = 'high'
  c.drawImage(t.image as HTMLImageElement, 0, 0, 512, 512)
  return c.getImageData(0, 0, 512, 512).data
}
export function canopyTrack(
  items: Tree[],
  length: number,
  a: T.Texture,
  b: T.Texture,
  slope: T.Vector2,
  light: T.Vector4,
) {
  const stride = density * length
  const trees = items.filter((t) => t.x > 1.2 && t.x < 15 && t.height > 4)
  let path: Uint8Array | undefined,
    prev = NaN
  function build() {
    const maps = [coverage(a), coverage(b)]
    const route = new Uint8Array(stride * rows).fill(255)
    for (const t of trees) {
      const dx = t.x - 1.2,
        center = t.z - dx * slope.x,
        tex = maps[t.kind >> 4]
      const k = T.MathUtils.smoothstep(t.x, 7, 30)
      const root = 1.68 + (t.z < 113 || t.z > 3059 ? 3.1 * k : 0)
      for (let y = 0; y < rows; y++) {
        const h = (0.766 + ((y + 0.5) * 1.268) / rows + dx * slope.y + root) / t.height
        if (h >= 1) continue
        const v = ((t.kind % 16) >> 2) * 128 + Math.floor((1 - h) * 128)
        const lo = (center - t.width * 0.5) * density
        for (let i = Math.ceil(lo); i < lo + t.width * density; i++) {
          const u = (t.kind % 4) * 128 + Math.floor(((i - lo) * 128) / (t.width * density))
          let total = 0
          for (let yy = -2; yy <= 2; yy++)
            for (let xx = -2; xx <= 2; xx++) {
              if ((u + xx) >> 7 === u >> 7 && (v + yy) >> 7 === v >> 7)
                total += tex[((v + yy) * 512 + u + xx) * 4 + 3]
            }
          const index = y * stride + ((i + stride) % stride)
          route[index] *= 1 - (0.86 * total) / (255 * 25)
        }
      }
    }
    return route
  }
  return (distance: number) => {
    if (!a.image || !b.image || distance === prev) return
    path ??= build()
    prev = distance
    const p = ((distance % length) + length) * density - width / 2 + 0.5,
      i = Math.floor(p),
      mix = p - i
    let left = 0,
      midLeft = 0,
      midRight = 0,
      right = 0
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < width; x++) {
        const j = (i + x) % stride,
          base = y * stride
        const flux = path[base + j] * (1 - mix) + path[base + ((j + 1) % stride)] * mix
        pixels[y * width + x] = flux
        if (x >= 11 && x < 18) left += flux
        if (x >= 18 && x < 25) midLeft += flux
        if (x >= 33 && x < 42) midRight += flux
        if (x >= 42 && x < 51) right += flux
      }
    light.set(left / 7, midLeft / 7, midRight / 9, right / 9).multiplyScalar(1 / (rows * 255))
    canopy.needsUpdate = true
  }
}
