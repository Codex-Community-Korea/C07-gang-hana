import * as T from 'three'

export function pebbleGrain() {
  const n = 512,
    k = 56
  const z = new Float32Array(n * n)
  const coords = new Float32Array(k * k * 2)
  let seed = 92871
  for (let i = 0; i < coords.length; i++)
    coords[i] = 0.04 + 0.92 * ((seed = Math.imul(seed, 48271) >>> 0) / 4294967296)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = (x * k) / n + 0.136 * Math.sin(y * 0.09817477),
        b = (y * k) / n + 0.14 * Math.cos(x * 0.147262)
      let near = 9,
        next = 10
      for (let j = Math.floor(b) - 1; j <= Math.floor(b) + 1; j++)
        for (let i = Math.floor(a) - 1; i <= Math.floor(a) + 1; i++) {
          const p = 2 * (((j + k) % k) * k + ((i + k) % k)),
            u = i + coords[p] - a,
            v = j + coords[p + 1] - b,
            d = u * u + v * v
          if (d < near) {
            next = near
            near = d
          } else if (d < next) next = d
        }
      z[y * n + x] = Math.max(0, 1 - 0.27 * near - 0.71 * Math.exp(-7 * (Math.sqrt(next) - Math.sqrt(near))))
    }
  const val = (x: number, y: number) => z[((y + n) % n) * n + ((x + n) % n)]
  const bytes = new Uint8ClampedArray(n * n * 4)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = val(i - 1, j) - val(i + 1, j),
        v = val(i, j - 1) - val(i, j + 1)
      bytes.set([128 + 165 * u, 128 + 165 * v, 255 * val(i, j), 255], (j * n + i) * 4)
    }
  const tex = new T.DataTexture(new Uint8Array(bytes.buffer), n, n)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}
