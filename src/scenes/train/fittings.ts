import * as T from 'three'
import {
  V,
  PI,
  tau,
  sin,
  cos,
  group,
  mesh,
  box,
  ball,
  wire,
  rod,
  ring,
  lathe,
  old,
  gold,
  bright,
  cross,
  trim,
  black,
  bone,
  wood,
  edge,
  green,
  paint,
  flat,
  canvas,
  Obj,
  cylinder,
  rand,
} from '../../engine/geometry/kit'
const antique = paint('#896032', 0.34, 0.88)
const stripe = paint('#bf8b51', 0.38, 0.42)
const countersink = paint('#2d1a10', 0.46, 0.52)
export function bolt(p: Obj, x: number, y: number, z: number, r = 0.005) {
  ball(p, old, x, y, z, r, r, r * 0.5, 12)
  const slot = box(p, countersink, x, y, z + r * 0.5, r * 1.56, r * 0.24, r * 0.2)
  slot.rotation.z = rand() * PI
}
export function marquetry(p: Obj, x: number, y: number, w: number, h: number) {
  const ox = w * 0.5 - 0.088,
    oy = h * 0.5 - 0.088
  for (let i of [-1, 1]) {
    box(p, stripe, x, y + i * oy, 0.014, (ox - 0.074) * 2, 0.0037, 0.002)
    box(p, stripe, x + i * ox, y, 0.014, 0.0037, (oy - 0.074) * 2, 0.002)
    for (let j of [-1, 1]) {
      const a = x + i * ox,
        b = y + j * oy
      const d = (u, v) => [a - i * u, b - j * v, 0.0144]
      wire(
        p,
        stripe,
        [d(0.074, 0), d(0.044, 0), d(0.042, 0.017), d(0.034, 0.034), d(0.017, 0.042), d(0, 0.044), d(0, 0.074)],
        0.00185,
        false,
        15,
      )
      wire(
        p,
        stripe,
        [d(0.076, 0.009), d(0.047, 0.009), d(0.038, 0.036), d(0.009, 0.047), d(0.009, 0.076)],
        0.00076,
        false,
        15,
      )
      const flower = ring(p, stripe, a - i * 0.018, b - j * 0.018, 0.014, 0.012, 0.00165, 18)
      ball(p, stripe, a - i * 0.018, b - j * 0.018, 0.014, 0.0033, 0.0033, 0.001, 8)
    }
  }
}
export function casement(wall: Obj, x: number, w: number, transom = true) {
  function contour(a: T.Path, w: number, h: number, r: number) {
    const l = -w / 2,
      b = -h / 2
    a.moveTo(l + r, b)
    a.lineTo(-l - r, b)
    a.absarc(-l - r, b + r, r, -PI / 2, 0, false)
    a.lineTo(-l, -b - r)
    a.absarc(-l - r, -b - r, r, 0, PI / 2, false)
    a.lineTo(l + r, -b)
    a.absarc(l + r, -b - r, r, PI / 2, PI, false)
    a.lineTo(l, b + r)
    a.absarc(l + r, b + r, r, PI, PI * 1.5, false)
    a.closePath()
  }
  function reveal(m: T.Material, inset: number, width: number, z: number, depth: number, bevel: number) {
    const profile = new T.Shape(),
      hole = new T.Path(),
      W = w + 0.042 - 2 * inset,
      H = 1.372 - 2 * inset,
      R = 0.139 - inset
    contour(profile, W, H, R)
    contour(hole, W - width * 2, H - width * 2, R - width)
    profile.holes.push(hole)
    const geo = new T.ExtrudeGeometry(profile, {
      depth,
      curveSegments: 12,
      bevelSegments: 3,
      bevelThickness: bevel,
      bevelSize: bevel,
    })
    mesh(wall, geo, m, x, 1.41, z)
  }
  reveal(cross, 0, 0.05, 0.021, 0.064, 0.005)
  reveal(trim, 0.049, 0.026, 0.012, 0.06, 0.004)
  reveal(antique, 0.075, 0.008, 0.008, 0.058, 0.0018)
  reveal(countersink, 0.083, 0.007, -0.003, 0.04, 0.001)
  if (!transom) return
  const span = w - 0.137
  box(wall, cross, x, 1.725, 0.029, span, 0.064, 0.065, 0.004)
  box(wall, antique, x, 1.697, 0.064, span, 0.006, 0.006, 0.001)
  for (let i of [-1, 0, 1]) {
    const u = x + i * span * 0.255
    box(wall, trim, u, 1.884, 0.026, 0.022, 0.257, 0.044, 0.002)
    box(wall, old, u, 1.884, 0.049, 0.006, 0.251, 0.005, 0.001)
  }
  for (let s of [-1, 1]) {
    const u = x + s * 0.074
    box(wall, old, u, 1.727, 0.066, 0.052, 0.042, 0.009, 0.004)
    for (let t of [-1, 1]) bolt(wall, u + t * 0.018, 1.727, 0.071, 0.003)
    cylinder(wall, gold, u, 1.727, 0.076, 0.011, 0.014).rotation.x = PI / 2
  }
  wire(
    wall,
    gold,
    [
      [x - 0.074, 1.727, 0.078],
      [x - 0.074, 1.719, 0.104],
      [x - 0.06, 1.711, 0.118],
      [x + 0.06, 1.711, 0.118],
      [x + 0.074, 1.719, 0.104],
      [x + 0.074, 1.727, 0.078],
    ],
    0.0065,
    false,
    44,
    12,
  )
  for (let i = 0; i < 7; i++) bolt(wall, x + (i / 6 - 0.5) * (w - 0.26), 0.766, 0.09, 0.004)
}
export function doorFittings(p: Obj) {
  const decal = canvas(768, 174, (c) => {
    c.fillStyle = '#201914'
    c.fillRect(0, 0, 768, 174)
    c.strokeStyle = '#d3aa68'
    c.lineWidth = 4
    c.strokeRect(8, 8, 752, 158)
    c.strokeRect(16, 16, 736, 142)
    c.fillStyle = '#e3bc7b'
    c.font = '56px Georgia'
    c.textAlign = 'center'
    c.fillText('F I R S T    C L A S S', 384, 107)
  })
  box(p, old, 0, 2.045, 0.034, 0.48, 0.096, 0.014, 0.006)
  flat(p, paint('#fceadc', 0.32, 0.38, decal), 0, 2.045, 0.042, 0.43, 0.087)
  for (let s of [-1, 1]) bolt(p, s * 0.228, 2.045, 0.048)
  for (const s of [1]) {
    for (let t of [-1, 1]) {
      bolt(p, s * 0.309, 1.002 + t * 0.114, 0.042, 0.0058)
      ball(p, antique, s * 0.309, 1.002 + t * 0.076, 0.043, 0.022, 0.023, 0.008)
      ring(p, bright, s * 0.309, 1.002 + t * 0.076, 0.049, 0.017, 0.002)
    }
    ball(p, old, s * 0.309, 0.825, 0.036, 0.025, 0.032, 0.012)
    cylinder(p, black, s * 0.309, 0.831, 0.048, 0.0045, 0.002).rotation.x = PI / 2
    box(p, black, s * 0.309, 0.826, 0.048, 0.005, 0.016, 0.002)
  }
  const frosting = canvas(768, 1024, (c) => {
    c.strokeStyle = '#fff6c8'
    c.lineWidth = 5
    c.strokeRect(32, 37, 704, 950)
    c.lineWidth = 3
    c.strokeRect(42, 51, 684, 922)
    c.translate(384, 504)
    for (let i of [-1, 1]) {
      c.beginPath()
      c.ellipse(0, 0, 114 + i * 6, 137 + i * 6, 0, 0, tau)
      c.stroke()
      for (let j = 0; j < 5; j++) {
        c.beginPath()
        c.moveTo(i * 117, j * 13 - 31)
        c.bezierCurveTo(i * 153, j * 17 - 54, i * 234, j * 17 - 13, i * (292 - j * 32), j * 17 - 47)
        c.stroke()
      }
    }
    c.fillStyle = '#fff6c8'
    c.textAlign = 'center'
    c.font = 'italic 104px Georgia'
    c.fillText('V R', 0, 25)
    c.font = '25px Georgia'
    c.fillText('EST. 1846', 0, 73)
  })
  const mark = flat(
    p,
    new T.MeshBasicMaterial({ map: frosting, transparent: true, opacity: 0.32, depthWrite: false }),
    0,
    1.439,
    0.012,
    0.54,
    0.963,
  )
  mark.renderOrder = 3
}
export function hallway(c: Obj) {
  const amber = paint('#ffe7c3', 0.36, 0, undefined, { emissive: 0xffbe64, emissiveIntensity: 1.82 })
  const linen = paint('#b58f62', 0.85)
  const runner = runnerPattern()
  runner.repeat.set(1, 7)
  flat(c, paint('#ddcca5', 0.92, 0, runner), 0, 0.0168, 0, 0.523, 9).rotation.x = -PI * 0.5
  for (let y of [0.728, 0.84, 1.851, 2.115]) {
    box(c, cross, -0.35, y, 0, 0.073, 0.061, 9, 0.01)
    box(c, old, -0.31, y + 0.026, 0, 0.017, 0.008, 9)
  }
  for (let i = -3; i < 4; i++) {
    const z = i * 1.34
    ball(c, amber, 0, 2.124, z, 0.095, 0.089, 0.095, 20)
    ring(c, gold, 0, 2.107, z, 0.099, 0.005).rotation.x = PI * 0.5
    box(c, linen, -0.329, 1.799, z + 0.665, 0.025, 0.109, 1.18, 0.008)
    box(c, green, -0.365, 0.416, z + 0.663, 0.049, 0.563, 1.13, 0.019)
    for (let h of [0.128, 0.707]) box(c, old, -0.331, h, z + 0.663, 0.015, 0.012, 1.099)
    if (i === 0) continue
    const panel = group(c, 0.34, 0, z)
    panel.rotation.y = -PI / 2
    box(panel, green, 0, 1, 0.019, 0.608, 2.014, 0.04, 0.019)
    for (let x of [-0.292, 0.292]) box(panel, trim, x, 1, 0.046, 0.042, 2.049, 0.067, 0.008)
    box(panel, old, 0, 1.462, 0.053, 0.514, 0.856, 0.014, 0.004)
    box(panel, paint('#182b28', 0.217, 0.27), 0, 1.462, 0.068, 0.493, 0.837, 0.015, 0.004)
    ball(panel, gold, 0.212, 0.975, 0.132, 0.035, 0.035, 0.048)
  }
}

export function runnerPattern() {
  return canvas(512, 1024, (k) => {
    k.fillStyle = '#6c2521'
    k.fillRect(0, 0, 512, 1024)
    k.lineWidth = 2
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 16; j++) {
        let x = i * 64 + 32,
          y = j * 64 + 32
        k.save()
        k.translate(x, y)
        k.rotate(PI / 4)
        k.strokeStyle = '#e2bb7899'
        k.fillStyle = i % 2 === j % 2 ? '#552429' : '#33322f'
        k.fillRect(-21, -21, 42, 42)
        k.strokeRect(-18, -18, 36, 36)
        k.fillStyle = '#b36742'
        k.fillRect(-7, -7, 14, 14)
        k.restore()
      }
    for (let x of [5, 47, 465, 507]) {
      k.strokeStyle = '#c68e57'
      k.lineWidth = 6
      k.beginPath()
      k.moveTo(x, 0)
      k.lineTo(x, 1024)
      k.stroke()
    }
  })
}
