import * as T from 'three'
import { group, paint, surface, PI, sin, cos, Obj } from '../../engine/geometry/kit'

export const flapLength = 0.132
export function fracture(x: number) {
  return 0.00057 * sin(x * 656) + 0.00031 * sin(x * 1512 + 0.24) + 0.00019 * sin(x * 3340)
}
function matrix() {
  const die = document.createElement('canvas')
  die.width = die.height = 384
  const c = die.getContext('2d')!
  c.translate(192, 192)
  c.rotate(-0.13)
  c.lineWidth = 9
  c.strokeStyle = '#fff'
  c.fillStyle = '#fff'
  for (const r of [103, 119]) {
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * PI)
    c.stroke()
  }
  c.textAlign = 'center'
  c.font = 'bold 133px Georgia'
  c.fillText('M', 0, 42)
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(-54, 61)
  c.quadraticCurveTo(4, 77, 54, 61)
  c.stroke()
  for (const x of [-22, 0, 22]) {
    c.beginPath()
    c.ellipse(x, -66 + (x === 0 ? -5 : 0), 5, 10, x * 0.03, 0, 2 * PI)
    c.fill()
  }
  const pixels = c.getImageData(0, 0, 384, 384).data
  return (x: number, y: number) => {
    const i = 192 + Math.round(x * 10000),
      j = 192 - Math.round(y * 10000)
    if (i < 3 || i > 380 || j < 3 || j > 380) return 0
    const n = (j * 384 + i) * 4 + 3
    return (pixels[n] * 4 + pixels[n - 8] + pixels[n + 8] + pixels[n - 3072] + pixels[n + 3072]) / 2040
  }
}
export function waxSeal(flap: Obj, envelope: Obj) {
  const die = matrix()
  const wax = paint('#881c12', 0.305, 0.012, undefined, { side: T.DoubleSide, vertexColors: true })
  const broken = paint('#641c16', 0.58, 0, undefined, { side: T.DoubleSide })
  const top = group(flap, 0, -flapLength, 0)
  const base = group(envelope, 0, 0.135 - flapLength, 0)
  for (const sign of [1, -1]) {
    const parent = sign > 0 ? top : base
    const faceOffset = sign > 0 ? 0.00283 : 0
    function point(u: number, v: number, back = false) {
      const a = (u - 0.5) * PI
      const x = sign * 0.0164 * sin(a)
      const y = fracture(x) + sign * 0.0158 * cos(a) * v
      const theta = Math.atan2(y, x),
        r = Math.hypot(x, y)
      const rim = Math.min(1, r / 0.016) ** 5
      const wobble = 1 + rim * (0.049 * sin(3 * theta) + 0.034 * sin(7 * theta + 1) + 0.017 * sin(15 * theta))
      const X = x * wobble,
        Y = y * wobble
      const height =
        0.00475 +
        0.00122 * Math.exp(-((r - 0.01335) ** 2) / 0.0000024) +
        0.00055 * die(X, Y) +
        rim * (0.00032 * sin(5 * theta + 0.5) - 0.00121) +
        0.000035 * cos(r * 1700)
      const h = Math.max(0, (Y + 0.0009) / flapLength),
        across = 0.5 + (0.5 * X) / (0.0177 + 0.0763 * h)
      const bed =
        sign > 0
          ? 0.00314 + (0.0023 * sin(PI * across) + 0.00061 * sin(5 * across + 2 * h)) * sin(h * PI)
          : 0.00248
      return [X, Y, (back ? bed : Math.max(bed + 0.00023, height)) - faceOffset]
    }
    const face = surface(parent, wax, 160, 80, (u, v) => point(u, v))
    const vertices = face.geometry.attributes.position
    const pigment = new Float32Array(vertices.count * 3)
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i),
        y = vertices.getY(i),
        r = Math.hypot(x, y)
      const shine = 0.82 + 0.61 * die(x, y) + 0.18 * sin(r * 517) + 0.16 * cos(233 * x - 610 * y)
      pigment.set([shine, shine * 0.88, shine * 0.76], 3 * i)
    }
    face.geometry.setAttribute('color', new T.BufferAttribute(pigment, 3))
    surface(parent, broken, 72, 10, (u, v) => point(u, v, true))
    for (const edge of [0, 1]) {
      surface(parent, broken, 160, 3, (u, v) => {
        const p = point(u, edge),
          q = point(u, edge, true)
        return [p[0], p[1], p[2] + (q[2] - p[2]) * v]
      })
    }
  }
  let cracked = false
  return (progress: number) => {
    if (progress > 0.015) cracked = true
    top.position.y = -flapLength + (cracked ? 0.0011 : 0)
    base.rotation.z = cracked ? 0.041 : 0
    base.position.y = 0.135 - flapLength - (cracked ? 0.00064 : 0)
    return cracked
  }
}
