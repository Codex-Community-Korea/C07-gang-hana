import { group, canvas, paint, ball, ring, PI, tau, rod, wire, lathe, sin, cos } from '../geometry/kit'
export function atlasGlobe(globe, aged, post) {
  let seed = 41131
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const chart = canvas(3072, 1536, (c) => {
    c.scale(3, 3)
    c.fillStyle = '#c4ab81'
    c.fillRect(0, 0, 1024, 512)
    c.strokeStyle = '#66543467'
    c.lineWidth = 0.37
    for (let x = 0; x < 1024; x += 1024 / 36) c.strokeRect(x, 0, 1024 / 36, 512)
    for (let y = 0; y < 512; y += 512 / 18) c.strokeRect(0, y, 1024, 512 / 18)
    function edge(x, y, u, v, n) {
      if (!n) {
        c.lineTo(u, v)
        return
      }
      const s = (r() - 0.5) * 0.68
      const a = (x + u) * 0.5 + (y - v) * s,
        b = (y + v) * 0.5 + (u - x) * s
      edge(x, y, a, b, n - 1)
      edge(a, b, u, v, n - 1)
    }
    for (let i = 0; i < 27; i++) {
      const cx = i < 9 ? (i + 0.6) * 112 : r() * 1024,
        cy = i < 9 ? 139 + 73 * cos(i * 2.9) : r() * 357 + 85
      const w = i < 9 ? 57 + r() * 62 : 16 + r() * 35,
        h = w * (0.41 + r() * 0.652)
      c.beginPath()
      let ox = cx + w,
        oy = cy
      c.moveTo(ox, oy)
      for (let j = 1; j <= 19; j++) {
        const a = (tau * j) / 19,
          k = j === 19 ? 1 : 0.67 + r() * 0.54 + 0.2 * sin(a * 5)
        const x = cx + w * cos(a) * k,
          y = cy + h * sin(a) * k
        edge(ox, oy, x, y, 4)
        ox = x
        oy = y
      }
      c.closePath()
      c.lineWidth = 3.1
      c.strokeStyle = '#685a4163'
      c.stroke()
      c.fillStyle = ['#968260', '#8a7651', '#888563', '#b08964'][i % 4]
      c.fill()
      c.strokeStyle = '#503d2e'
      c.lineWidth = 0.68
      c.stroke()
      c.save()
      c.clip()
      for (let j = 0; j < 46; j++) {
        const a = r() * w - w * 0.5,
          b = r() * h - h * 0.5
        c.beginPath()
        c.moveTo(cx + a - 2, cy + b + 2)
        c.lineTo(cx + a, cy + b - 3)
        c.lineTo(cx + a + 3, cy + b + 2)
        c.lineWidth = 0.42
        c.stroke()
      }
      c.restore()
    }
    c.fillStyle = '#402d20'
    c.font = 'italic 8px Georgia'
    c.textAlign = 'center'
    for (const [i, text] of [
      'Lindenmere',
      'Thornreach',
      'Veyrholt',
      'West of the Sound',
      'Morrowfen',
      'The Narrows',
      'Wrenhaven',
      'The Pale Sea',
    ].entries()) {
      c.save()
      c.translate(71 + i * 125, 162 + 72 * cos(i * 2.9))
      c.rotate(0.35 * cos(i))
      c.fillText(text, 0, 0)
      c.restore()
    }
    for (let i = 0; i < 40000; i++) {
      c.fillStyle = i % 2 ? '#69462833' : '#ffe6b33c'
      c.fillRect(1024 * r(), 512 * r(), r() * 0.87, r() * 0.87)
    }
    for (const x of [151, 606, 898]) {
      c.save()
      c.translate(x, 343)
      for (let k = 0; k < 16; k++) {
        c.rotate(PI / 8)
        c.beginPath()
        c.moveTo(-2, 0)
        c.lineTo(0, k % 4 === 0 ? 31 : 15)
        c.lineTo(2, 0)
        c.fillStyle = k % 2 ? '#45331f' : '#d9b983'
        c.fill()
      }
      c.restore()
    }
  })
  const globeAxis = group(globe, 0, 1.071, 0)
  globeAxis.rotation.z = 0.357
  ball(globeAxis, paint('#f1dfbf', 0.49, 0, chart), 0, 0, 0, 0.329, 0.329, 0.329, 96).rotation.y = 0.936
  ring(globeAxis, aged, 0, 0, 0, 0.351, 0.009, 112)
  ring(globeAxis, aged, 0, 0, 0, 0.357, 0.004, 112)
  for (let i = 0; i < 144; i++) {
    const a = (i * tau) / 144
    rod(
      globeAxis,
      post,
      [0.347 * cos(a), 0.347 * sin(a), 0.009],
      [0.355 * cos(a), 0.355 * sin(a), 0.009],
      i % 6 ? 0.00058 : 0.0011,
      5,
    )
  }
  for (const s of [-1, 1]) rod(globeAxis, aged, [0, 0.326 * s, 0], [0, 0.369 * s, 0], 0.008)
  ring(globe, post, 0, 1.071, 0, 0.381, 0.022, 120).rotation.x = PI / 2
  for (const h of [1.06, 1.082]) ring(globe, aged, 0, h, 0, 0.398, 0.0025, 120).rotation.x = PI / 2
  for (let i = 0; i < 4; i++) {
    const leg = group(globe)
    leg.rotation.y = (i * PI) / 2
    wire(
      leg,
      post,
      [
        [0, 0.604, 0.051],
        [0, 0.659, 0.209],
        [0, 0.764, 0.336],
        [0, 0.914, 0.378],
        [0, 1.065, 0.38],
      ],
      0.017,
      false,
      30,
      12,
    )
  }
  lathe(globe, aged, 0, 0.689, 0, [
    [0, 0],
    [0.069, 0],
    [0.068, 0.012],
    [0.039, 0.02],
    [0.037, 0.035],
    [0, 0.035],
  ])
}
