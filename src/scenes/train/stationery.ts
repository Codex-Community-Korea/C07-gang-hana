import * as T from 'three'
import {
  room,
  group,
  paint,
  gold,
  old,
  bright,
  shadow,
  PI,
  cos,
  sin,
  tau,
  lathe,
  canvas,
  flat,
  combine,
  wire,
  ring,
  cylinder,
  ball,
  surface,
} from '../../engine/geometry/kit'

export function pressure(prop: T.Object3D, w: number, h: number, pad = 0.022, depth = 0.74) {
  const t = canvas(512, 512, (c) => {
    const x = (256 * pad) / (w + pad),
      y = (256 * pad) / (h + pad)
    c.translate(256, 256)
    for (let i = 1; i <= 22; i++) {
      c.fillStyle = 'rgba(26,11,5,' + 0.17 / (1 + i * 0.19) + ')'
      let a = 256 - x * 2 + (x * i) / 11,
        b = 256 - y * 2 + (y * i) / 11
      c.beginPath()
      c.roundRect(-a, -b, a * 2, b * 2, 1 + i * 0.215)
      c.fill()
    }
  })
  const m = new T.MeshBasicMaterial({ map: t, transparent: true, opacity: depth, depthWrite: false })
  const patch = flat(
    room,
    m,
    prop.position.x - 0.0014,
    0.76727,
    prop.position.z - 0.0011,
    w + pad * 2,
    h + pad * 2,
  )
  patch.rotation.set(-PI / 2, prop.rotation.y, 0, 'YXZ')
  prop.userData.contact = patch
  return patch
}
export function fountain() {
  const pen = group(room, 0.393, 0.777, 0.151)
  pen.rotation.set(-PI / 2, 0.27, 0, 'YXZ')
  const shaft = group(pen),
    stopper = group(pen)
  const hardRubber = canvas(512, 512, (c) => {
    c.fillStyle = '#201a16'
    c.fillRect(0, 0, 512, 512)
    for (let j = -1; j < 40; j++)
      for (let i = 0; i < 16; i++) {
        const y = j * 16
        c.beginPath()
        c.moveTo(32 * i, y)
        c.lineTo(32 * i + 16, y - 9)
        c.lineTo(32 * i + 32, y)
        c.lineWidth = 3
        c.strokeStyle = '#423431'
        c.stroke()
        c.lineWidth = 2
        c.strokeStyle = '#130f0a'
        c.stroke()
      }
  })
  const ebonite = paint('#fff2df', 0.34, 0.16, hardRubber, { bumpMap: hardRubber, bumpScale: 0.00017 })
  const black = paint('#181514', 0.23, 0.28)
  const nib = paint('#f2bf6f', 0.21, 0.86, undefined, { side: T.DoubleSide })
  const feed = paint('#0b090b', 0.47, 0.05)
  function ferrule(p: T.Group, y: number, r: number, w: number, m: T.Material) {
    cylinder(p, m, 0, y, 0, r, w, r, 72)
    for (const s of [-1, 1]) ring(p, bright, 0, y + (s * w) / 2, 0, r, 0.00011, 72).rotation.x = PI / 2
  }
  lathe(
    shaft,
    ebonite,
    0,
    0,
    0,
    [
      [0, -0.072],
      [0.005, -0.0718],
      [0.0067, -0.071],
      [0.007, -0.068],
      [0.007, 0.011],
      [0.0062, 0.013],
      [0, 0.013],
    ],
    76,
  )
  lathe(
    shaft,
    black,
    0,
    0,
    0,
    [
      [0, 0.012],
      [0.0063, 0.012],
      [0.0062, 0.017],
      [0.0056, 0.02],
      [0.0051, 0.028],
      [0.0055, 0.033],
      [0.006, 0.034],
      [0.006, 0.035],
      [0, 0.035],
    ],
    64,
  )
  for (const y of [-0.067, -0.065, 0.006, 0.009]) ferrule(shaft, y, 0.00707, 0.00058, gold)
  ferrule(shaft, -0.051, 0.00715, 0.0091, old)
  for (let i = 0; i < 5; i++)
    ring(shaft, black, 0, 0.0133 + i * 0.00085, 0, 0.00625, 0.00023).rotation.x = PI / 2
  ball(shaft, feed, 0, 0.043, -0.0004, 0.0035, 0.014, 0.0029, 32)
  for (let i = 0; i < 10; i++)
    cylinder(shaft, feed, 0, 0.036 + i * 0.00122, -0.00032, 0.00283, 0.00055, 0.00283, 36)
  const face = (u: number, v: number) => {
    const w = v < 0.42 ? 0.004 + v * 0.00275 : 0.00515 - (v - 0.42) * 0.00835
    return [(u - 0.5) * 2 * w, 0.034 + v * 0.025, 0.00398 - 0.00188 * v - 0.0037 * (2 * u - 1) ** 2 * (1 - v)]
  }
  surface(shaft, nib, 36, 48, face)
  wire(
    shaft,
    feed,
    [
      [0, 0.044, 0.00329],
      [0, 0.051, 0.00278],
      [0, 0.059, 0.00214],
    ],
    0.0001,
  )
  ball(shaft, feed, 0, 0.044, 0.00328, 0.00061, 0.00068, 0.00013, 18)
  ball(shaft, bright, 0, 0.059, 0.00213, 0.00037, 0.00053, 0.00043, 18)
  for (const s of [-1, 1]) {
    const points = [0.11, 0.23, 0.38, 0.53, 0.71].map((v) => face(0.5 + s * 0.38, v))
    wire(shaft, old, points, 0.00011)
  }
  lathe(
    stopper,
    ebonite,
    0,
    0,
    0,
    [
      [0.00725, 0.0105],
      [0.00832, 0.0105],
      [0.00835, 0.065],
      [0.00786, 0.068],
      [0.006, 0.0692],
      [0, 0.0698],
      [0, 0.068],
      [0.0071, 0.066],
      [0.00725, 0.0105],
    ],
    72,
  )
  ferrule(stopper, 0.0164, 0.00841, 0.0042, gold)
  for (const y of [0.012, 0.021, 0.064]) ferrule(stopper, y, 0.00839, 0.00063, bright)
  wire(
    stopper,
    gold,
    [
      [0, 0.064, 0.0078],
      [0, 0.064, 0.01],
      [0, 0.061, 0.0106],
      [0, 0.03, 0.0098],
      [0, 0.027, 0.009],
    ],
    0.00088,
    false,
    40,
    12,
  )
  ball(stopper, bright, 0, 0.027, 0.0096, 0.00174, 0.0023, 0.0013)
  stopper.rotation.order = 'ZXY'
  shaft.rotation.z = stopper.rotation.z = PI / 2
  combine(shaft)
  combine(stopper)
  pressure(pen, 0.139, 0.012, 0.016, 0.86)
  shadow(pen.userData.contact, -0.002, 0, 0.00005, 0.206, 0.038, 0.43).rotation.x = 0

  return { pen, shaft, stopper }
}
