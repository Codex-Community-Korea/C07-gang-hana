export function weavePile(data: ImageData, seed: number) {
  const { width: w, height: h, data: pixels } = data
  const { sin, cos } = Math
  function rnd() {
    seed = (48271 * seed) % 2147483647
    return seed / 2147483647
  }
  const warp = Array.from({ length: w }, (_, i) => 1 - 0.077 * (i % 3 === 0 ? 1 : 0) + rnd() * 0.07 - 0.035)
  for (let y = 0; y < h; y++) {
    const weft = 0.93 + (y % 3) * 0.07 + 0.044 * sin(y * 0.089) + 0.068 * (rnd() - 0.5)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const stain = 0.14 * sin(x * 0.023 + cos(y * 0.062)) * sin(y * 0.026 + sin(x * 0.03))
      const lightness = weft * warp[x] + stain + (rnd() - 0.5) * 0.42
      const scuff = rnd() ** 29 * 42
      for (let t = 0; t < 3; t++) pixels[i + t] = pixels[i + t] * lightness + scuff
    }
  }
}
