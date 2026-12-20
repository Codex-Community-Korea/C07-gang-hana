import { runner } from './loom'
import type { LightAtlas } from '../../engine/render/atlas'
import * as T from 'three'
import {
  V,
  PI,
  tau,
  sin,
  cos,
  rand,
  group,
  mesh,
  box,
  ball,
  cylinder,
  ring,
  wire,
  flat,
  rod,
  surface,
  canvas,
  paint,
  leather,
  piping,
  old,
  gold,
  wood,
  cross,
  dark,
  shadow,
  combine,
  Obj,
  Mat,
} from '../../engine/geometry/kit'
export function fleck(c: CanvasRenderingContext2D, width: number, height: number, n: number) {
  const data = c.getImageData(0, 0, width, height)
  for (let i = 0; i < data.data.length; i += 4) {
    let a = (rand() - 0.5) * n
    for (let j = 0; j < 3; j++) data.data[i + j] += a
  }
  c.putImageData(data, 0, 0)
}
export const weave = canvas(512, 512, (c) => {
  c.fillStyle = '#d5c9bb'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 512; i += 4) {
    c.fillStyle = i % 8 ? '#55473664' : '#ffffff44'
    c.fillRect(i, 0, 2, 512)
    c.fillRect(0, i, 512, 2)
  }
  fleck(c, 512, 512, 56)
})
weave.repeat.set(3, 4)
export const wool = paint('#303235', 0.92, 0, weave, { bumpMap: weave, bumpScale: 0.0008 })
let pile: ReturnType<typeof runner>
export function rug(p: Obj) {
  const { texture: t, ready } = (pile ??= runner())
  const m = paint('#fff7eb', 0.95, 0, t, { bumpMap: t, bumpScale: 0.00075 })
  box(p, m, 0, 0.009, 0.09, 1.19, 0.014, 2.08, 0.006)
  const fringe = paint('#cfb189')
  for (let s of [-1, 1])
    for (let i = 0; i < 134; i++)
      box(p, fringe, (i - 67) * 0.0087, 0.008, 0.09 + s * 1.059, 0.006, 0.004, 0.026 + rand() * 0.025)
  return ready
}
const plaid = canvas(1024, 1024, (c) => {
  c.fillStyle = '#baa780'
  c.fillRect(0, 0, 1024, 1024)
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 4; i++) {
      for (const [x, w, color] of [
        [0, 75, '#223338be'],
        [80, 6, '#302328bb'],
        [95, 5, '#422727a6'],
        [18, 4, '#eaa661bb'],
        [54, 4, '#eaa661bb'],
        [145, 32, '#772421cf'],
        [157, 4, '#f7e8cbcd'],
        [185, 7, '#eeeece84'],
      ] as [number, number, string][]) {
        c.fillStyle = color
        c.fillRect(i * 256 + x, 0, w, 1024)
      }
    }
    c.translate(1024, 0)
    c.rotate(PI / 2)
  }
  fleck(c, 1024, 1024, 71)
})
plaid.repeat.set(1, 1.8)
export const plaidMat = paint('#cbbeb1', 0.88, 0, plaid, {
  side: T.DoubleSide,
  bumpMap: weave,
  bumpScale: 0.001,
})
export function blanket(p: Obj) {
  const g = group(p, 0.633, 0.499, -1.251)
  g.rotation.y = 0.149
  const width = 0.472
  for (let i = 0; i < 3; i++) {
    const pad = group(g, -0.003 * i, 0.019 + i * 0.033, -0.011 * i)
    pad.rotation.y = -0.014 * i
    box(pad, plaidMat, 0, 0, 0, width - 0.014 * i, 0.049, 0.352, 0.024, 9)
    wire(
      pad,
      plaidMat,
      [
        [-0.229, 0.006, 0.165],
        [-0.127, 0.008, 0.172],
        [0.021, -0.002, 0.177],
        [0.14, -0.004, 0.176],
        [0.224, 0.003, 0.168],
      ],
      0.011,
      false,
      26,
      10,
    )
  }
  const trace = new T.CatmullRomCurve3(
    [
      [0, 0.001, -0.165],
      [0, 0.041, -0.222],
      [0, 0.111, -0.172],
      [0, 0.113, -0.04],
      [0, 0.106, 0.056],
      [0, 0.121, 0.168],
      [0, 0.081, 0.197],
      [0, 0.024, 0.179],
      [0, 0.008, 0.248],
      [0, -0.013, 0.312],
      [0, -0.087, 0.329],
      [0, -0.119, 0.32],
    ].map((a) => new V(...a)),
  )
  const folds = (u: number, v: number) => {
    const q = trace.getPointAt(1 - v),
      x = (u - 0.5) * width
    const d = sin(12 * u) + 0.22 * sin(38 * u + 3 * v)
    const drop = 1 - T.MathUtils.smoothstep(v, 0.02, 0.27)
    const tangent = trace.getTangentAt(1 - v)
    return [
      x + 0.008 * cos(7 * v + u),
      q.y + 0.008 * d * tangent.z + 0.004 * sin(v * 21 + u * 9) + drop * (0.042 * u + 0.004 * d),
      q.z - 0.012 * d * tangent.y + 0.017 * drop * cos(13 * u + 0.8),
    ]
  }
  surface(g, plaidMat, 64, 89, folds)
  for (let u of [0, 1])
    wire(
      g,
      plaidMat,
      Array.from({ length: 48 }, (_, j) => folds(u, j / 47)),
      0.0029,
    )
  for (let j = 0; j < 96; j++) {
    const u = j / 95,
      [x, y, z] = folds(u, 0),
      l = 0.038 + rand() * 0.039
    wire(
      g,
      j % 9 < 7 ? paintTassel : piping,
      [
        [x, y, z],
        [x + 0.003, y - 0.019, z + 0.003],
        [x + 0.004 + rand() * 0.006, y - l * 0.76, z + 0.002],
        [x + 0.012 * rand(), y - l, z + 0.013 * rand()],
      ],
      0.0013,
      false,
      8,
      4,
    )
  }
  shadow(g, 0, 0.01, 0, 0.78, 0.58)
  combine(g)
  return g
}
const paintTassel = paint('#c1a284', 0.94)
const skin = leather.clone()
skin.onBeforeCompile = leather.onBeforeCompile
skin.customProgramCacheKey = leather.customProgramCacheKey
skin.vertexColors = true
function grille(g: Obj, w: number) {
  const grill = paint('#37251c', 0.38, 0.73),
    sable = paint('#130f0c')
  const center = w > 0.98 ? 3 : 1
  for (let i = 0; i < center; i++) {
    const length = (w - 0.14) / center,
      x = length * (i - (center - 1) / 2)
    box(g, sable, x, 0.17, 0.301, length - 0.053, 0.126, 0.01, 0.003)
    for (let sy of [-1, 1]) box(g, old, x, 0.17 + 0.058 * sy, 0.308, length - 0.047, 0.005, 0.008)
    for (let sign of [-1, 1]) {
      for (let k = -length * 0.5; k < length * 0.5 + 0.047; k += 0.023) {
        const lo = Math.max(-0.056, -length * 0.5 + 0.03 - k),
          hi = Math.min(0.056, length * 0.5 - 0.03 - k)
        if (hi > lo)
          rod(
            g,
            grill,
            [x + k + lo, 0.17 + sign * lo, 0.311],
            [x + k + hi, 0.17 + sign * hi, 0.311],
            0.00151,
            5,
          )
      }
    }
  }
}
function arm(g: Obj, s: number, w: number, wing: boolean) {
  const x = s * (w / 2 - 0.06),
    p = group(g, x, 0, 0)
  const end = wing ? 0.372 : 0.334
  const profile = new T.Shape()
  profile.moveTo(-0.274, 0.134)
  profile.lineTo(-0.274, 0.697)
  profile.lineTo(end, 0.697)
  profile.bezierCurveTo(end - 0.064, 0.543, end - 0.016, 0.504, end + 0.023, 0.466)
  profile.quadraticCurveTo(end + 0.034, 0.433, end + 0.017, 0.346)
  profile.bezierCurveTo(end - 0.001, 0.288, end - 0.002, 0.232, end - 0.003, 0.134)
  profile.closePath()
  const solid = new T.ExtrudeGeometry(profile, {
    depth: 0.068,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 5,
    curveSegments: 14,
  })
  solid.rotateY(-PI / 2)
  solid.translate(0.034, 0, 0)
  mesh(p, solid, wood)
  wire(
    p,
    cross,
    [
      [0.045 * s, 0.292, end + 0.004],
      [0.046 * s, 0.417, end + 0.029],
      [0.046 * s, 0.454, end + 0.024],
      [0.046 * s, 0.553, end - 0.017],
      [0.046 * s, 0.638, end - 0.016],
    ],
    0.006,
  )
  box(p, leather, 0, 0.678, 0.05, 0.138, 0.105, wing ? 0.661 : 0.578, 0.052, 7)
  box(p, old, 0, 0.625, 0.05, 0.115, 0.007, wing ? 0.584 : 0.509, 0.003)
  for (let side of [-1, 1]) {
    const a = wing ? 0.286 : 0.239,
      pt = [
        [side * 0.065, 0.673, 0.05 - a],
        [side * 0.069, 0.677, 0.05],
        [side * 0.064, 0.674, 0.05 + a],
        [side * 0.044, 0.678, 0.05 + a + 0.03],
        [0, 0.68, 0.05 + a + 0.039],
      ]
    wire(p, piping, pt, 0.0027)
  }
}
export function seat(atlas: LightAtlas, p: Obj, x: number, z: number, w: number, a: number) {
  const g = group(p, x, 0, z)
  g.rotation.y = a
  const wing = w < 1
  box(g, dark, 0, 0.195, 0, w, 0.369, 0.59, 0.035)
  box(g, cross, 0, 0.294, 0.297, w - 0.064, 0.079, 0.027, 0.009)
  box(g, cross, 0, 0.061, 0.294, w - 0.044, 0.08, 0.033, 0.011)
  box(g, old, 0, 0.245, 0.307, w - 0.085, 0.007, 0.011)
  grille(g, w)
  box(g, leather, 0, 0.412, 0.015, w - 0.035, 0.148, 0.645, 0.069, 7)
  const seating = surface(g, skin, 153, 56, (u, v) => {
    const a = (u - 0.5) * (w - 0.134),
      b = (0.5 - v) * 0.578
    const contact =
      z < 0
        ? Math.exp(-((a + 0.36) ** 2 * 20 + (b - 0.08) ** 2 * 48)) +
          0.77 * Math.exp(-((a - 0.61) ** 2 * 26 + b * b * 23))
        : 0
    const tension = sin(PI * u) * sin(PI * v)
    const ripple = 0.0022 * sin(51 * u + sin(v * 14)) * sin(23 * v) + 0.0017 * cos(a * 48 + 32 * b)
    return [
      a,
      0.476 + 0.039 * Math.pow(Math.max(0, tension), 0.24) - 0.023 * contact + ripple * (0.28 + contact),
      0.015 + b,
    ]
  })
  let cs = []
  for (let i = 0; i < seating.geometry.attributes.position.count; i++) {
    const u = seating.geometry.attributes.uv.getX(i),
      v = seating.geometry.attributes.uv.getY(i)
    const a = (u - 0.5) * (w - 0.134),
      b = (0.5 - v) * 0.578
    const press =
      z < 0
        ? 0.79 * Math.exp(-((a + 0.36) ** 4 * 207 + (b - 0.056) ** 4 * 1920)) +
          0.62 * Math.exp(-((a - 0.61) ** 4 * 266 + b ** 4 * 1120))
        : 0
    const k = 0.9 - press - 0.27 * v ** 7 + 0.061 * sin(u * 21) * cos(16 * v)
    cs.push(k, k, k)
  }
  seating.geometry.setAttribute('color', new T.Float32BufferAttribute(cs, 3))
  const span = w - 0.151,
    rows = 4,
    cols = Math.max(3, Math.round(span / 0.148)),
    height = 0.728
  box(g, leather, 0, 0.847, -0.293, w - 0.039, 0.806, 0.181, 0.085, 8)
  function relief(u: number, v: number) {
    const ix = u * cols,
      iy = v * rows
    let q = ix + iy,
      r = ix - iy - 1
    const A = Math.abs(sin((PI * q) / 2)),
      B = Math.abs(sin((PI * r) / 2)),
      radius = Math.hypot(A, B)
    const pinch = Math.exp(-radius * radius * 3.4),
      warp = (0.05 + 0.028 * sin(11 * ix)) * Math.min(1, radius * 2)
    const a = Math.abs(sin((PI * q) / 2 + warp * sin(4 * r + ix))),
      b = Math.abs(sin((PI * r) / 2 + warp * cos(3 * q + iy)))
    const seam = (Math.exp(-a * 17) * (1 - 0.74 * b) + Math.exp(-b * 17) * (1 - 0.74 * a)) * 0.006
    const fill = 0.021 * Math.pow(0.03 + 0.97 * a * b, 0.39) + 0.006 * sin(u * PI) * sin(v * PI)
    const angle = Math.atan2(sin(q * PI * 0.5), sin(r * PI * 0.5)),
      wrinkle = sin(angle * 9 + radius * 3 + sin(angle * 7))
    const crease = pinch * 0.0083 * wrinkle + 0.00065 * sin(ix * 13 + v * 12) * cos(15 * iy)
    const seamEnd = T.MathUtils.smoothstep(Math.abs(iy - 2), 1.51, 1.86)
    const row = iy > 2 ? 0.5 : 1.5
    const track = Math.abs(sin(PI * (ix - row) * 0.5))
    const channel = 0.002 + 0.017 * Math.pow(track, 0.42) - 0.008 * Math.exp(-17 * track)
    const depth = T.MathUtils.lerp(fill - 0.026 * pinch + crease - seam, channel, seamEnd)
    const shade = T.MathUtils.lerp(
      0.62 + 0.448 * Math.pow(a * b, 0.41) - 0.42 * pinch,
      0.57 + 0.49 * Math.pow(track, 0.37),
      seamEnd,
    )
    return [depth, shade]
  }
  const tuft = surface(g, skin, cols * 32, 144, (u, v) => {
    const l = 2 * u - 1,
      bend = wing ? 0.136 : 0.014
    return [l * span * 0.5, 0.487 + v * height, -0.13 - v * 0.043 + relief(u, v)[0] + bend * l ** 6]
  })
  const uv = tuft.geometry.attributes.uv,
    cc = []
  for (let i = 0; i < uv.count; i++) {
    const v = relief(uv.getX(i), uv.getY(i))[1]
    cc.push(v, v, v)
  }
  tuft.geometry.setAttribute('color', new T.Float32BufferAttribute(cc, 3))
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      if ((i + j) % 2 === 1) {
        const u = (i + 0.5) / cols,
          v = (j + 0.5) / rows
        const x = (u - 0.5) * span,
          y = 0.487 + v * height,
          z = -0.132 - 0.043 * v + (wing ? 0.136 : 0.014) * (2 * u - 1) ** 6
        ball(g, piping, x, y, z, 0.013, 0.013, 0.012, 18)
        ring(g, piping, x, y, z + 0.004, 0.0115, 0.0015, 20)
      }
  for (let side of [-1, 1]) {
    const center = side * (w / 2 - 0.065)
    box(
      g,
      leather,
      center,
      0.83,
      wing ? -0.144 : -0.208,
      0.125,
      0.848,
      wing ? 0.335 : 0.212,
      0.06,
      6,
    ).rotation.x = -0.073
    wire(
      g,
      piping,
      Array.from({ length: 27 }, (_, i) => [center, 0.497 + i * 0.027, (wing ? 0.044 : -0.086) - i * 0.0027]),
      0.0035,
      false,
      42,
    )
    arm(g, side, w, wing)
  }
  box(g, leather, 0, 1.222, -0.205, w - 0.086, 0.084, 0.153, 0.04, 6)
  wire(
    g,
    piping,
    Array.from({ length: 33 }, (_, i) => [
      (i / 32 - 0.5) * span,
      1.211,
      -0.155 + (wing ? 0.136 : 0.014) * (i / 16 - 1) ** 6,
    ]),
    0.0039,
  )
  for (let y of [0.39, 0.46]) rod(g, piping, [-w / 2 + 0.073, y, 0.333], [w / 2 - 0.073, y, 0.333], 0.0032)
  shadow(g, 0, 0.019, 0, w * 1.55, 1.12, 0.93)
  g.userData.bake = true
  atlas.prepare(g)
  combine(g, [skin])
  if (z < 0) {
    const batch = g.children.find((o: any) => o.material === skin) as T.Mesh
    g.userData.cushion = { surface: seating.geometry, batch: batch.geometry }
  }
  return g
}
const brocade = canvas(1024, 1024, (c) => {
  c.fillStyle = '#c4988a'
  c.fillRect(0, 0, 1024, 1024)
  for (let i = 0; i < 1024; i += 3) {
    c.fillStyle = 'rgba(70,34,18,' + (0.045 + rand() * 0.25) + ')'
    c.fillRect(i, 0, 1, 1024)
  }
  for (let x = 0; x < 1024; x += 32)
    for (let y = x % 64; y < 1024; y += 64) {
      c.save()
      c.translate(x, y)
      c.fillStyle = '#f5c98245'
      for (let i = 0; i < 4; i++) {
        c.rotate(PI / 2)
        c.beginPath()
        c.ellipse(0, 5, 2, 4, 0, 0, tau)
        c.fill()
      }
      c.restore()
    }
  fleck(c, 1024, 1024, 49)
})
brocade.repeat.set(0.9, 2.8)
const velvet = paint('#852d37', 0.98, 0, brocade, { side: T.DoubleSide, bumpMap: weave, bumpScale: 0.00068 })
const baseProgram = velvet.onBeforeCompile
velvet.customProgramCacheKey = () => 'satin'
velvet.onBeforeCompile = (s, r) => {
  baseProgram(s, r)
  s.fragmentShader = s.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.9);
 float direct=pow(max(0.,dot(inverseTransformDirection(normal,viewMatrix),vec3(-.83,.3,.42))),3.);
 outgoingLight+=vec3(.106,.024,.014)*(.95*rim+.22*direct)*sun;
 #include <opaque_fragment>
 `,
  )
}
export function curtain(p: Obj, z: number, s: number) {
  const g = group(p, 1.02, 2.16, z),
    phase = z * 11
  const shape = (u: number, v: number) => {
    const t = 1 - v,
      gather = Math.exp(-((t - 0.692) ** 2) / 0.036)
    const width = 0.289 + 0.029 * sin(t * PI) - 0.191 * gather - 0.032 * t
    const spread = 0.064 + 0.099 * v * v + 0.022 * t - 0.041 * gather
    const swell = 0.024 * sin(PI * t) - 0.028 * t ** 7 + 0.012 * sin(phase + u * 4 + t * 6) * t
    const pleat =
      tau * (4.35 * u + 0.094 * sin(5 * u + phase) * sin(t * 4) + 0.114 * t + 0.08 * sin(5 * t + phase))
    const ridge = sin(pleat) + 0.19 * sin(2 * pleat + 0.4) + 0.083 * cos(3 * pleat + v)
    const x = swell + (0.032 - 0.017 * gather + 0.006 * cos(phase + u * 9)) * ridge - 0.01
    const y =
      -0.053 -
      1.279 * t -
      0.013 * sin(PI * u) ** 2 -
      0.006 * t * t * sin(4 * u + phase) -
      0.006 * sin(pleat) * t ** 3
    const d = (u - 0.5) * width + spread + 0.013 * t * t * sin(phase + v * 4 + u * 2)
    return [x, y, s * d]
  }
  surface(g, velvet, 106, 62, shape)
  g.userData.bake = true
  const binding = paint('#531c21', 0.72)
  const cord = paint('#ab7540', 0.54, 0.37)
  for (let j = 0; j < 6; j++) {
    const u = (j + 0.37) / 5.74,
      [x, y, d] = shape(u, 1)
    ring(g, old, 0, 0, d, 0.025, 0.0033, 32)
    wire(
      g,
      cord,
      [
        [0, -0.024, d],
        [x * 0.57, -0.043, d],
        [x, y - 0.007, d],
      ],
      0.0036,
      false,
      10,
      7,
    )
    ball(g, old, x - 0.003, y - 0.006, d, 0.0048, 0.006, 0.006, 10)
  }
  const across = (h: number) => Array.from({ length: 121 }, (_, j) => shape(j / 120, h))
  for (const h of [0.002, 0.997, 0.964]) wire(g, binding, across(h), 0.003, false, 126, 6)
  for (const h of [0.023, 0.947]) wire(g, cord, across(h), 0.00078, false, 126, 5)
  for (const u of [0, 1])
    wire(
      g,
      binding,
      Array.from({ length: 61 }, (_, j) => shape(u, j / 60)),
      0.003,
      false,
      60,
      6,
    )
  const belt = group(g, 0.005, -0.949, s * 0.043)
  belt.rotation.x = s * 0.12
  const rib = paint('#793332', 0.77, 0, brocade, { side: T.DoubleSide })
  const trace = (u, v) => [0.045 * cos(u * tau), 0.056 * (v - 0.5) + 0.008 * cos(u * tau), 0.076 * sin(u * tau)]
  surface(belt, rib, 56, 5, trace)
  for (let v of [0, 1])
    wire(
      belt,
      cord,
      Array.from({ length: 64 }, (_, i) => trace(i / 64, v)),
      0.0021,
      true,
      64,
    )
  const tassel = group(belt, -0.044, -0.006, 0.014 * s)
  for (const i of [-1, 1])
    wire(
      tassel,
      cord,
      [
        [0.006, 0, 0.026 * i],
        [-0.022, -0.031, 0.018 * i],
        [-0.031, -0.087, 0.005 * i],
      ],
      0.0028,
    )
  ball(tassel, gold, -0.031, -0.091, 0, 0.011, 0.014, 0.011)
  for (let j = 0; j < 28; j++) {
    const x = cos((tau * j) / 28),
      w = sin((tau * j) / 28)
    rod(
      tassel,
      j % 5 ? cord : old,
      [-0.031 + x * 0.008, -0.101, w * 0.008],
      [-0.039 + x * 0.019, -0.167 - rand() * 0.009, w * 0.019],
      0.0018,
      5,
    )
  }
  combine(g)
  return g
}
