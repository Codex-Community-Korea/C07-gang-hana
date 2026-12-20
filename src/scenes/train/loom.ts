import { canvas, PI, tau, sin, cos } from '../../engine/geometry/kit'
export function runner() {
  const w = 1536,
    h = 2688
  const cream = '#c8a273',
    ink = '#2f2627',
    marine = '#2f4246',
    rust = '#ae5535',
    light = '#bc8360',
    wine = '#6f231d',
    olive = '#88754a',
    sage = '#73827b',
    claret = '#762c25'
  let seed = 3911
  function rnd() {
    seed = (48271 * seed) % 2147483647
    return seed / 2147483647
  }
  return canvas(w, h, (c) => {
    function oval(x, y, a, b, ang, col, edge = ink, weight = 1.5) {
      c.beginPath()
      c.ellipse(x, y, a, b, ang, 0, tau)
      c.fillStyle = col
      c.fill()
      if (weight > 0) {
        c.lineWidth = weight
        c.strokeStyle = edge
        c.stroke()
      }
    }
    function petal(x, y, r, col, accent, petals = 7) {
      c.save()
      c.translate(x, y)
      c.rotate(rnd() * 0.7)
      for (let j = 0; j < petals; j++) {
        c.rotate(tau / petals)
        oval(0, r * 0.56, r * 0.223, r * 0.43, 0.12, col, ink, 1.6)
        if (r > 12) oval(-0.045 * r, 0.63 * r, 0.05 * r, 0.216 * r, 0.142, accent, ink, 0.84)
      }
      oval(0, 0, r * 0.366, r * 0.371, 0, accent)
      oval(0, 0, r * 0.19, r * 0.19, 0, col)
      c.restore()
    }
    function leaf(x, y, a, r, col) {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(-r * 0.28, -r * 0.32, -r * 0.12, -r * 0.74, r * 0.3, -r)
      c.bezierCurveTo(r * 0.28, -r * 0.72, r * 0.54, -r * 0.39, 0, 0)
      c.closePath()
      c.fillStyle = col
      c.fill()
      c.lineWidth = 1.7
      c.strokeStyle = ink
      c.stroke()
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0.18 * r, -0.72 * r)
      c.strokeStyle = cream
      c.stroke()
      c.restore()
    }
    function sprig(x, y, angle, r, col) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      for (let q of [4.6, 1.65]) {
        c.beginPath()
        c.moveTo(0, 0)
        c.bezierCurveTo(-0.56 * r, -r * 0.45, r * 0.3, -r * 0.88, 0, -r)
        c.strokeStyle = q > 2 ? ink : olive
        c.lineWidth = q
        c.stroke()
      }
      leaf(-r * 0.123, -r * 0.25, -1.3, r * 0.38, sage)
      leaf(-r * 0.132, -r * 0.36, 0.99, r * 0.42, olive)
      leaf(0.011 * r, -0.69 * r, -1.67, r * 0.32, col)
      petal(0, -r, r * 0.22, col, wine)
      c.restore()
    }
    function medallion(x, y, r, n, colors, stretch = 1) {
      c.save()
      c.translate(x, y)
      c.scale(1, stretch)
      for (let i = 0; i < colors.length; i++) {
        const a = r * (1 - i * 0.127)
        c.beginPath()
        for (let j = 0; j < 320; j++) {
          let theta = (tau * j) / 320
          const radius =
            a * (0.85 + 0.073 * cos(theta * n) + 0.063 * cos(theta * 4) + 0.016 * sin(theta * n * 4))
          c.lineTo(radius * cos(theta), radius * sin(theta))
        }
        c.closePath()
        c.strokeStyle = ink
        c.lineWidth = 3
        c.fillStyle = colors[i]
        c.fill()
        c.stroke()
        if (i % 2 === 0)
          for (let j = 0; j < n; j++) {
            c.save()
            c.rotate((tau * j) / n)
            petal(a * 0.829, 0, a * 0.073, cream, rust, 6)
            c.restore()
          }
      }
      for (let i = 0; i < 8; i++) {
        c.rotate(PI / 4)
        sprig(0, 0, 0, r * 0.269, i % 2 ? rust : cream)
      }
      petal(0, 0, r * 0.137, cream, marine, 12)
      c.restore()
    }
    c.fillStyle = wine
    c.fillRect(0, 0, w, h)
    for (let sx of [-1, 1])
      for (let sy of [-1, 1]) {
        c.save()
        c.translate(w / 2, h / 2)
        c.scale(sx, sy)
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 24; j++) {
            const x = 21 + 43 * i + sin(j * 0.9) * 13,
              y = 28 + j * 44
            if ((i + j) % 2 === 0) petal(x, y, 6 + rnd() * 5, rnd() > 0.5 ? olive : light, marine, 6)
          }
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 8; j++) {
            const x = i * 138 + 77,
              y = j * 141 + 68
            c.save()
            c.translate(x, y)
            c.rotate((((i + j) % 2) * PI) / 2)
            for (let k = 0; k < 4; k++) {
              c.rotate(PI / 2)
              sprig(0, 0, 0.2, 65 + rnd() * 25, k % 2 ? rust : cream)
              if (k % 2 === 0) leaf(12, -14, 0.81, 32, marine)
            }
            if (i % 2 == j % 2) medallion(0, 0, 46, 8, [marine, rust, olive])
            else petal(0, 0, 24, cream, marine)
            c.restore()
          }
        c.beginPath()
        c.moveTo(197, 1206)
        c.lineTo(197, 1084)
        c.lineTo(315, 1029)
        c.bezierCurveTo(305, 919, 492, 963, 448, 796)
        c.lineTo(598, 701)
        c.lineTo(610, 1206)
        c.closePath()
        c.fillStyle = marine
        c.fill()
        c.lineWidth = 8
        c.strokeStyle = light
        c.stroke()
        medallion(512, 1055, 147, 12, [claret, rust, marine, olive])
        for (let i = 0; i < 7; i++) sprig(553, 1066, -PI * 0.48 - i * 0.28, 178, light)
        c.restore()
      }
    medallion(768, 1344, 324, 16, [marine, light, claret, ink, rust, marine], 1.35)
    for (let s of [-1, 1]) {
      medallion(768, 1344 + 506 * s, 89, 12, [marine, rust, olive], 1.4)
      medallion(768 + 395 * s, 1344, 63, 12, [marine, rust, olive], 1.12)
    }
    for (let [offset, thick, color] of [
      [16, 32, ink],
      [24, 6, olive],
      [47, 39, marine],
      [68, 7, cream],
      [137, 129, claret],
      [204, 8, cream],
      [226, 36, marine],
      [247, 8, olive],
      [257, 9, ink],
      [267, 9, rust],
    ] as [number, number, string][]) {
      c.strokeStyle = color
      c.lineWidth = thick
      c.strokeRect(offset, offset, w - offset * 2, h - offset * 2)
    }
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate([0, w, w, 0][i], [0, 0, h, h][i])
      c.rotate((PI * i) / 2)
      let span = i % 2 ? h : w
      for (let d of [48, 226]) {
        for (let x = d; x < span - d; x += 34) {
          petal(x, d, 12, x % 3 === 0 ? rust : light, marine, 5)
          leaf(x + 9, d + 7, 1, 16, sage)
        }
      }
      for (let x = 137, j = 0; x < span - 177; x += 116, j++) {
        c.save()
        c.translate(x, 137)
        for (let s of [-1, 1]) {
          leaf(s * 31, 0, 0.85 * s, 43, olive)
          leaf(s * 31, 0, 2.17 * s, 43, sage)
          petal(s * 57, 0, 15, cream, ink, 6)
        }
        medallion(0, 0, 55, j % 2 === 0 ? 8 : 12, [marine, olive, rust], 0.99)
        c.restore()
      }
      c.restore()
    }
    const data = c.getImageData(0, 0, w, h),
      pixels = data.data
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
    c.putImageData(data, 0, 0)
  })
}
