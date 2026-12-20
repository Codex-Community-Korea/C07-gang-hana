import { bolt, marquetry, casement, hallway, doorFittings } from './fittings'
import { createLightAtlas } from '../../engine/render/atlas'
import * as T from 'three'
import {
  V,
  PI,
  sin,
  cos,
  tau,
  group,
  box,
  rod,
  ball,
  cylinder,
  lathe,
  wire,
  flat,
  ring,
  paint,
  canvas,
  surface,
  combine,
  rand,
  mesh,
  wood,
  trim,
  cross,
  old,
  gold,
  bright,
  black,
  green,
  leather,
  dark,
  burl,
  edge,
  bone,
  tex,
  room,
  shadow,
  Obj,
  Mat,
} from '../../engine/geometry/kit'
import { seat, rug, curtain, wool, blanket } from './textiles'
const shell = group(room)
shell.name = 'shell'
export const drapes: T.Group[] = []
const pane = paint('#adcbbe', 0.13, 0.63, undefined, {
  transparent: true,
  opacity: 0.074,
  depthWrite: false,
  side: T.DoubleSide,
})
function frame(p: Obj, x: number, y: number, z: number, w: number, h: number, m: Mat, r: number, d: number) {
  for (let i of [-1, 1]) {
    box(p, m, x + (i * (w - r)) / 2, y, z, r, h, d, Math.min(r / 3, d / 3), 1)
    box(p, m, x, y + (i * (h - r)) / 2, z, w - 2 * r, r, d, Math.min(r / 3, d / 3), 1)
  }
}
function panel(p: Obj, x: number, y: number, w: number, h: number) {
  box(p, burl, x, y, 0.001, w - 0.011, h - 0.016, 0.024, 0.006)
  frame(p, x, y, 0.017, w, h, dark, 0.042, 0.038)
  frame(p, x, y, 0.038, w - 0.074, h - 0.074, edge, 0.018, 0.019)
  frame(p, x, y, 0.038, w - 0.105, h - 0.105, trim, 0.014, 0.026)
  if (w > 0.33 && h > 0.33) marquetry(p, x, y, w, h)
  if (h > 0.65 && w > 0.4)
    for (let dx of [-1, 1])
      for (let dy of [-1, 1]) {
        let xo = x + dx * (w * 0.5 - 0.085),
          yo = y + dy * (h * 0.5 - 0.085)
        rod(p, old, [xo - 0.058 * dx, yo, 0.016], [xo, yo - 0.058 * dy, 0.016], 0.00165, 6)
        ball(p, old, xo - 0.019 * dx, yo - 0.019 * dy, 0.017, 0.006, 0.006, 0.002, 8)
      }
}
function rack(p: Obj) {
  for (let z of [0.079, 0.425]) rod(p, old, [-0.944, 2.071, z], [0.944, 2.071, z], 0.0175, 16)
  for (let x of [-0.93, -0.32, 0.32, 0.93]) {
    rod(p, old, [x, 2.071, 0.048], [x, 2.071, 0.428], 0.011)
    wire(
      p,
      old,
      [
        [x, 1.91, 0.035],
        [x, 1.94, 0.206],
        [x, 1.98, 0.364],
        [x, 2.071, 0.426],
      ],
      0.011,
      false,
      16,
    )
    cylinder(p, old, x, 1.93, 0.055, 0.023, 0.135)
    for (let z of [0.084, 0.424]) {
      let a = cylinder(p, gold, x, 2.071, z, 0.024, 0.054)
      a.rotation.z = PI / 2
    }
  }
  for (let dir of [-1, 1])
    for (let i = -1.26; i < 1.26; i += 0.057) {
      let l = Math.max(-0.17, -0.93 - i),
        h = Math.min(0.17, 0.93 - i)
      if (h > l) rod(p, old, [i + l, 2.061, 0.252 + dir * l], [i + h, 2.061, 0.252 + dir * h], 0.0023, 5)
    }
}
function travellingKit() {
  const hat = group(room, -0.563, 2.064, -1.438)
  hat.rotation.y = 0.28
  const felt = paint('#716251', 0.98, 0, wool.map!, {
    side: T.DoubleSide,
    bumpMap: wool.map,
    bumpScale: 0.00018,
  })
  const ribbon = paint('#312321', 0.75, 0, undefined, { side: T.DoubleSide })
  const brim = (a: number, b: number) => {
    const r = 0.089 + 0.065 * b,
      k = cos(a)
    return [r * k, 0.003 + 0.021 * k * k * b * b + 0.0035 * b * sin(a), r * 1.09 * sin(a)]
  }
  surface(hat, felt, 88, 15, (u, v) => brim(tau * u, v))
  wire(
    hat,
    ribbon,
    Array.from({ length: 72 }, (_, i) => brim((tau * i) / 72, 1)),
    0.0019,
    true,
    124,
  )
  surface(hat, felt, 88, 44, (u, v) => {
    const a = tau * u,
      k = cos(a),
      s = sin(a),
      t = Math.min(1, v / 0.76)
    const r =
      (0.092 - 0.013 * t * t - 0.006 * Math.pow(Math.max(s, 0), 4) * sin(t * PI) ** 2) *
      cos((Math.max(0, v - 0.76) * PI) / 0.48)
    return [
      r * k,
      0.003 +
        0.117 * t +
        0.012 * sin(t * PI) +
        0.013 * sin((Math.max(0, v - 0.76) * PI) / 0.24) -
        0.017 * Math.pow(v, 13),
      r * 1.14 * s,
    ]
  })
  surface(hat, ribbon, 88, 5, (u, v) => [
    cos(tau * u) * (0.094 - 0.002 * v),
    0.007 + 0.031 * v,
    sin(tau * u) * (0.107 - 0.002 * v),
  ])
  for (const side of [-1, 1])
    box(hat, ribbon, side * 0.018, 0.023, 0.109, 0.038, 0.022, 0.007, 0.003).rotation.y = side * 0.21
  box(hat, ribbon, 0, 0.023, 0.115, 0.016, 0.026, 0.01, 0.004)
  const stick = group(room, 0.021, 2.106, -1.433)
  stick.rotation.y = -0.046
  const silk = paint('#273131', 0.82, 0, wool.map!, { side: T.DoubleSide })
  rod(stick, trim, [-0.166, 0, 0], [0.638, 0, 0], 0.0085, 18)
  rod(stick, old, [0.62, 0, 0], [0.697, 0, 0], 0.006)
  wire(
    stick,
    edge,
    [
      [-0.156, 0, 0],
      [-0.21, 0, 0],
      [-0.241, 0.018, 0.022],
      [-0.241, 0.046, 0.062],
      [-0.21, 0.065, 0.086],
      [-0.173, 0.06, 0.082],
      [-0.158, 0.044, 0.06],
    ],
    0.013,
    false,
    48,
    16,
  )
  for (const x of [-0.129, -0.05, 0.18, 0.603])
    rod(stick, gold, [x - 0.005, 0, 0], [x + 0.005, 0, 0], 0.014, 20)
  surface(stick, silk, 108, 44, (u, v) => {
    const a = u * tau,
      r =
        0.009 +
        0.037 *
          (1 - v) ** 0.67 *
          (0.88 + 0.11 * cos(10 * a + v * 8) + 0.045 * cos(20 * a + v * 16)) *
          (1 - 0.18 * Math.exp(-((v - 0.35) ** 2) / 0.0018))
    return [-0.048 + 0.65 * v + 0.019 * cos(10 * a) * (1 - v) ** 8, r * cos(a), r * sin(a)]
  })
  rod(stick, ribbon, [0.169, 0, 0], [0.194, 0, 0], 0.033, 32)
  ball(stick, old, 0.182, 0, 0.033, 0.005, 0.005, 0.002)
  combine(hat)
  combine(stick)
}
function sconce(p: Obj, x: number, y: number) {
  const a = group(p, x, y, 0.055)
  const rose = group(a)
  rose.rotation.x = PI / 2
  rose.scale.z = 1.27
  lathe(rose, old, 0, 0, 0, [
    [0, -0.006],
    [0.076, -0.006],
    [0.076, 0.004],
    [0.07, 0.011],
    [0.063, 0.012],
    [0.057, 0.008],
    [0.044, 0.011],
    [0.036, 0.018],
    [0.021, 0.024],
    [0, 0.024],
  ])
  for (const r of [0.069, 0.052, 0.033])
    ring(rose, gold, 0, r > 0.04 ? 0.011 : 0.019, 0, r, 0.0022).rotation.x = PI / 2
  for (let s of [-1, 1]) bolt(a, 0, s * 0.076, 0.014, 0.0042)
  const z = 0.178
  wire(
    a,
    old,
    [
      [0, 0, 0.016],
      [0, 0, 0.046],
      [0, -0.015, 0.065],
      [0, -0.063, 0.114],
      [0, -0.066, 0.153],
      [0, -0.041, z],
      [0, -0.003, z],
    ],
    0.011,
    false,
    48,
    14,
  )
  wire(
    a,
    gold,
    [
      [0, -0.039, 0.015],
      [0, -0.073, 0.06],
      [0, -0.084, 0.102],
      [0, -0.069, 0.13],
    ],
    0.004,
    false,
    28,
    8,
  )
  for (const depth of [0.025, 0.032, 0.043]) cylinder(a, gold, 0, 0, depth, 0.016, 0.004).rotation.x = PI / 2
  const cup = group(a, 0, 0, z)
  lathe(cup, old, 0, 0, 0, [
    [0, -0.031],
    [0.016, -0.031],
    [0.02, -0.025],
    [0.019, -0.02],
    [0.012, -0.016],
    [0.012, -0.008],
    [0.028, -0.004],
    [0.041, 0.008],
    [0.047, 0.018],
    [0.047, 0.023],
    [0.039, 0.026],
    [0.039, 0.038],
    [0.048, 0.042],
    [0.049, 0.061],
    [0.05, 0.065],
    [0.045, 0.066],
    [0.043, 0.053],
    [0, 0.05],
  ])
  for (const [h, r] of [
    [-0.024, 0.019],
    [0.02, 0.047],
    [0.041, 0.049],
    [0.065, 0.05],
  ])
    ring(cup, bright, 0, h, 0, r, 0.0019, 44).rotation.x = PI * 0.5
  for (let i = 0; i < 22; i++) {
    const pin = group(cup)
    pin.rotation.y = (tau * i) / 22
    ball(pin, black, 0, 0.053, 0.0487, 0.0029, 0.005, 0.0008, 8)
  }
  const opal = paint('#f3dfb9', 0.26, 0.06, undefined, {
    side: T.DoubleSide,
    emissive: 0xffba65,
    emissiveIntensity: 0.16,
  })
  const profile = [
    [0.045, 0.062],
    [0.045, 0.074],
    [0.059, 0.093],
    [0.068, 0.12],
    [0.066, 0.149],
    [0.049, 0.184],
    [0.035, 0.209],
    [0.032, 0.238],
    [0.035, 0.25],
  ]
  const curve = new T.CatmullRomCurve3(profile.map(([r, h]) => new V(r, h, 0)))
  surface(cup, opal, 144, 34, (u, v) => {
    const v0 = curve.getPoint(v),
      theta = tau * u,
      r = v0.x + 0.0018 * Math.pow(0.5 + 0.5 * cos(18 * theta), 2) * sin(PI * v)
    return [r * sin(theta), v0.y, r * cos(theta)]
  })

  ring(cup, gold, 0, 0.25, 0, 0.035, 0.002).rotation.x = PI / 2
  lathe(cup, old, 0, 0, 0, [
    [0.034, 0.246],
    [0.037, 0.251],
    [0.037, 0.259],
    [0.034, 0.263],
    [0.019, 0.267],
    [0.017, 0.273],
    [0, 0.273],
  ])
  for (const s of [-1, 1]) {
    wire(
      cup,
      gold,
      [
        [s * 0.048, 0.05, 0],
        [s * 0.076, 0.092, 0],
        [s * 0.074, 0.165, 0],
        [s * 0.039, 0.25, 0],
      ],
      0.0026,
      false,
      32,
      8,
    )
    ball(cup, bright, s * 0.049, 0.055, 0, 0.005, 0.005, 0.005, 10)
  }
  cylinder(cup, old, 0.046, 0.011, 0, 0.008, 0.032).rotation.z = PI / 2
  for (let i = 0; i < 32; i++) ball(cup, gold, 0.061, 0.006 - i * 0.0055, 0, 0.0024, 0.003, 0.0024, 7)
  lathe(
    cup,
    old,
    0.061,
    -0.189,
    0,
    [
      [0, -0.008],
      [0.008, 0],
      [0.009, 0.006],
      [0.004, 0.018],
      [0.004, 0.023],
      [0, 0.023],
    ],
    18,
  )
}
function windows() {
  const wall = group(shell, 1.2, 0, 0)
  wall.rotation.y = -PI / 2
  box(wall, wood, 0, 0.366, -0.043, 3.4, 0.736, 0.09)
  box(wall, cross, 0, 2.272, -0.043, 3.4, 0.426, 0.09)
  for (let x of [-1.275, -0.425, 0.425, 1.275]) panel(wall, x, 0.375, 0.85, 0.705)
  for (let [x, w] of [
    [-1.55, 0.3],
    [-0.187, 0.294],
    [1.51, 0.38],
  ]) {
    box(wall, wood, x, 1.4, -0.038, w, 1.35, 0.105)
    box(wall, dark, x, 1.4, 0.033, w * 0.75, 1.345, 0.038, 0.008)
  }
  for (let [x, w] of [
    [-0.867, 1.067],
    [0.64, 1.36],
  ]) {
    casement(wall, x, w)
    const glass = flat(wall, pane, x, 1.4, -0.006, w, 1.35)
    glass.renderOrder = 4
  }
  for (const [z, s] of [
    [-1.46, 1],
    [-0.294, -1],
    [-0.074, 1],
    [1.32, -1],
  ])
    drapes.push(curtain(room, z, s))
  for (let y of [0.678, 0.716, 2.121, 2.223]) box(wall, cross, 0, y, 0.061, 3.396, 0.042, 0.112, 0.006)
  for (let y of [0.654, 2.152]) box(wall, old, 0, y, 0.112, 3.39, 0.007, 0.01)
  rod(wall, gold, [-1.58, 2.16, 0.18], [1.51, 2.16, 0.18], 0.012, 24)
  for (const x of [-1.56, -0.185, 1.47]) {
    cylinder(wall, old, x, 2.16, 0.106, 0.032, 0.034).rotation.x = PI / 2
    rod(wall, gold, [x, 2.16, 0.108], [x, 2.16, 0.18], 0.008)
    ring(wall, old, x, 2.16, 0.18, 0.015, 0.005).rotation.y = PI / 2
  }
  for (const end of [-1.59, 1.52]) ball(wall, old, end, 2.16, 0.18, 0.027, 0.024, 0.024)
}
export const door = group(room, -1.361, 0, -0.615)
function corridor() {
  const a = group(shell, -1.2, 0, 0)
  a.rotation.y = PI / 2
  for (let [x, w] of [
    [1.338, 0.724],
    [-0.721, 1.958],
  ]) {
    box(a, wood, x, 1.19, -0.05, w, 2.42, 0.102)
    let n = w > 1 ? 3 : 1
    for (let j = 0; j < n; j++) panel(a, x - w / 2 + ((j + 0.5) * w) / n, 1.238, w / n, 1.94)
  }
  box(a, cross, 0.616, 2.269, -0.042, 0.72, 0.3, 0.1)
  for (let x of [0.257, 0.97]) {
    box(a, dark, x, 1.074, -0.044, 0.064, 2.1, 0.165, 0.006)
    box(a, trim, x, 1.072, 0.048, 0.089, 2.099, 0.05, 0.01)
    box(a, old, x + (x > 0.6 ? -0.029 : 0.029), 1.077, 0.074, 0.006, 2.076, 0.005, 0.002, 1)
    box(a, wood, x, 0.103, 0.043, 0.097, 0.16, 0.077, 0.007)
  }
  box(a, cross, 0.614, 2.139, 0.021, 0.821, 0.078, 0.115, 0.008)
  box(a, old, 0.614, 2.119, 0.079, 0.783, 0.006, 0.006)
  box(a, dark, 0.614, 2.105, -0.081, 0.719, 0.038, 0.1, 0.006)
  box(a, old, 0.616, 0.026, -0.056, 0.66, 0.016, 0.208)
  for (let i = -1; i <= 1; i++) box(a, trim, 0.616, 0.035, -0.05 + i * 0.038, 0.65, 0.004, 0.008)
  for (const h of [0.024, 2.141]) box(a, old, 0.29, h, -0.162, 1.46, 0.022, 0.073, 0.003)
  door.rotation.y = PI / 2
  const w = 0.756
  box(door, green, 0, 0.469, 0, w, 0.866, 0.056, 0.005)
  for (let x of [-0.331, 0.331]) box(door, green, x, 1.454, 0, 0.094, 1.105, 0.056, 0.004)
  box(door, green, 0, 2.068, 0, w, 0.13, 0.056, 0.005)
  frame(door, 0, 0.46, 0.035, 0.603, 0.684, green, 0.041, 0.021)
  frame(door, 0, 0.46, 0.041, 0.53, 0.61, old, 0.005, 0.006)
  box(door, green, 0, 0.46, 0.03, 0.501, 0.579, 0.018, 0.008)
  frame(door, 0, 1.452, 0.031, 0.59, 1.123, old, 0.015, 0.013)
  frame(door, 0, 1.452, 0.017, 0.567, 1.099, trim, 0.009, 0.019)
  flat(door, pane, 0, 1.452, 0, 0.569, 1.106)
  const x = 0.309
  box(door, old, x, 1.002, 0.035, 0.049, 0.26, 0.013, 0.005)
  wire(
    door,
    gold,
    [
      [x, 0.926, 0.042],
      [x, 0.926, 0.082],
      [x, 0.948, 0.095],
      [x, 1.053, 0.095],
      [x, 1.078, 0.082],
      [x, 1.078, 0.042],
    ],
    0.009,
    false,
    44,
    16,
  )
  for (const y of [0.941, 1.061]) cylinder(door, bright, x, y, 0.095, 0.011, 0.006)
  doorFittings(door)
  const c = group(shell, -1.585, 0, 0)
  hallway(c)
  box(c, wood, 0, -0.04, 0, 0.84, 0.08, 9)
  box(c, paint('#60202b'), 0, 0.009, 0, 0.56, 0.012, 9)
  for (let x of [-0.255, 0.255]) box(c, old, x, 0.016, 0, 0.009, 0.003, 9)
  box(c, bone, 0, 2.24, 0, 0.84, 0.122, 9)
  box(c, wood, -0.426, 0.42, 0, 0.075, 0.84, 9)
  for (let i = -3; i < 4; i++) {
    let z = i * 1.34
    box(c, wood, -0.419, 1.55, z, 0.071, 1.44, 0.19)
    box(c, cross, -0.42, 2.05, z, 0.077, 0.371, 1.35)
    box(c, wood, -0.41, 1.65, z, 0.091, 0.043, 1.35)
    cylinder(c, old, 0, 2.166, z, 0.131, 0.056)
    ball(c, bone, 0, 2.114, z, 0.098, 0.077, 0.098)
    if (i !== 0) box(c, wood, 0.416, 1.145, i < 0 ? z - 0.322 : z, 0.098, 2.3, 1.344)
  }
  for (let i of [-1, 1]) box(c, dark, 0, 1.12, i * 4.44, 0.9, 2.4, 0.09)
}
export function cabin() {
  const atlas = createLightAtlas('train')
  const ground = group(shell)
  for (let i = 0; i < 16; i++) {
    let x = -1.125 + 0.15 * i
    box(ground, i % 3 ? wood : dark, x, -0.038, 0, 0.1495, 0.077, 3.42, 0.002, 1)
  }
  const carpet = rug(shell)
  for (let s of [-1, 1]) {
    let p = group(shell, 0, 0, -s * 1.7)
    p.rotation.y = s === 1 ? 0 : PI
    box(p, wood, 0, 1.22, -0.056, 2.45, 2.49, 0.113)
    for (let i = -1; i <= 1; i++) panel(p, i * 0.771, 1.63, 0.769, 0.754)
    for (let [y, h, d] of [
      [1.19, 0.086, 0.076],
      [1.239, 0.027, 0.091],
      [2.024, 0.068, 0.1],
      [2.091, 0.029, 0.137],
      [2.131, 0.076, 0.114],
      [2.193, 0.058, 0.13],
      [2.247, 0.04, 0.11],
    ])
      box(p, cross, 0, y, 0.038, 2.4, h, d, 0.008)
    for (let y of [1.228, 2.063, 2.155, 2.246]) box(p, old, 0, y, 0.097, 2.39, 0.009, 0.019, 0.002, 1)
    rack(p)
    sconce(p, -0.704, 1.567)
    const view = tex('hills.jpg')
    view.repeat.set(0.23, 0.24)
    view.offset.set(0.056, 0.374)
    flat(p, paint('#f4d2a8', 0.79, 0, view), 0, 1.634, 0.06, 0.41, 0.257)
    frame(p, 0, 1.634, 0.075, 0.554, 0.411, dark, 0.058, 0.054)
    frame(p, 0, 1.634, 0.099, 0.475, 0.332, gold, 0.022, 0.022)
    frame(p, 0, 1.634, 0.064, 0.436, 0.29, bone, 0.017, 0.012)
  }
  const ivory = paint('#c9b698', 0.89, 0, undefined, { side: T.DoubleSide })
  surface(shell, ivory, 48, 2, (u, v) => [(u - 0.5) * 2.41, 2.445 - 0.305 * (2 * u - 1) ** 4, (v - 0.5) * 3.41])
  for (let i = 0; i <= 5; i++) {
    let z = -1.66 + i * 0.664
    const pts = Array.from({ length: 24 }, (_, j) => {
      let u = j / 23
      return [(u - 0.5) * 2.4, 2.44 - 0.305 * (2 * u - 1) ** 4, z]
    })
    wire(shell, trim, pts, 0.024, false, 46, 8)
  }
  windows()
  corridor()
  const bench = seat(atlas, room, 0, -1.335, 2.123, 0)
  seat(atlas, room, -0.097, 1.371, 1.956, PI)
  seat(atlas, room, -0.788, 0.449, 0.856, PI / 2)
  const table = group(shell, 0.628, 0, 0.395)
  box(table, dark, 0, 0.691, 0, 1.028, 0.094, 0.763, 0.043, 5)
  box(table, edge, 0, 0.726, 0, 1.017, 0.027, 0.752, 0.013, 4)
  const top = new T.Shape(),
    w = 0.515,
    d = 0.379,
    r = 0.086
  top.moveTo(-w + r, -d)
  top.lineTo(w - r, -d)
  top.quadraticCurveTo(w, -d, w, -d + r)
  top.lineTo(w, d - r)
  top.quadraticCurveTo(w, d, w - r, d)
  top.lineTo(-w + r, d)
  top.quadraticCurveTo(-w, d, -w, d - r)
  top.lineTo(-w, -d + r)
  top.quadraticCurveTo(-w, -d, -w + r, -d)
  const geom = new T.ExtrudeGeometry(top, {
    depth: 0.015,
    bevelThickness: 0.013,
    bevelSize: 0.014,
    bevelSegments: 6,
    curveSegments: 16,
  })
  mesh(table, geom, cross, 0, 0.739, 0).rotation.x = -PI / 2
  const bead = top.getPoints(16)
  for (let [factor, height, radius] of [
    [1.007, 0.739, 0.0068],
    [0.977, 0.723, 0.0045],
    [0.959, 0.699, 0.0067],
  ]) {
    const bounds = bead.slice(0, -1).map((v) => [v.x * factor, height, -v.y * factor])
    wire(table, height > 0.705 ? dark : cross, bounds, radius, true, 174, 8)
  }
  for (let s of [-1, 1]) {
    box(table, old, 0, 0.7673, s * 0.361, 0.847, 0.0006, 0.002)
    box(table, old, s * 0.496, 0.7673, 0, 0.002, 0.0006, 0.561)
  }
  lathe(table, dark, 0, 0, 0, [
    [0.14, 0],
    [0.148, 0.029],
    [0.116, 0.042],
    [0.09, 0.05],
    [0.053, 0.145],
    [0.062, 0.175],
    [0.054, 0.193],
    [0.051, 0.502],
    [0.08, 0.585],
    [0.08, 0.695],
  ])
  for (let y of [0.08, 0.186, 0.588]) cylinder(table, old, 0, y, 0, 0.074, 0.022)
  shadow(table, 0, 0.022, 0, 0.72, 0.72)
  shell.userData.bake = true
  door.userData.bake = true
  atlas.prepare(shell)
  combine(shell)
  combine(door)
  const grip = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })
  for (let x of [0.309]) {
    const hit = box(door, grip, x, 1.007, 0.084, 0.081, 0.205, 0.098)
    hit.castShadow = hit.receiveShadow = false
  }
  travellingKit()
  return { atlas, bench, carpet, plaid: blanket(room) }
}
