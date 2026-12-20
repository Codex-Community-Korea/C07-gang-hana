import { writingSet } from '../train/writingSet'
import { atlasGlobe } from '../../engine/render/atlasGlobe'
import * as T from 'three'
import {
  Obj,
  group,
  box,
  ball,
  cylinder,
  wire,
  flat,
  paint,
  wood,
  dark,
  cross,
  old,
  gold,
  edge,
  black,
  PI,
  tex,
  canvas,
  shadow,
  ring,
  burl,
  trim,
  bright,
  bone,
  lathe,
  rod,
  surface,
  sin,
  cos,
  tau,
} from '../../engine/geometry/kit'
import { weave, plaidMat } from '../train/textiles'
export function furnish(shell: Obj, kit) {
  const {
    oak,
    post,
    forest,
    aged,
    coal,
    parchment,
    wine,
    olive,
    frame,
    turn,
    painting,
    scenery,
    flowers,
    rnd,
    stack,
  } = kit
  const socket = paint('#ffe9b7', 0.35, 0, undefined, { emissive: 0xffd997, emissiveIntensity: 3.7 })
  const diffusion = canvas(1024, 256, (c) => {
    const tint = c.createLinearGradient(0, 0, 0, 256)
    for (const [t, color] of [
      [0, '#593f29'],
      [0.06, '#b58754'],
      [0.43, '#fffcea'],
      [0.87, '#b98750'],
      [1, '#68411e'],
    ] as const)
      tint.addColorStop(t, color)
    c.fillStyle = tint
    c.fillRect(0, 0, 1024, 256)
    for (let x = 0; x < 1024; x++) {
      c.fillStyle = 'rgba(65,27,5,' + (0.17 - 0.129 * cos((x * tau) / 32)) + ')'
      c.fillRect(x, 0, 1, 256)
    }
  })
  const silk = paint('#f9eacf', 0.74, 0, weave, {
    emissive: 0xffbd72,
    emissiveMap: diffusion,
    emissiveIntensity: 1.23,
    side: T.DoubleSide,
  })
  function light(p, x, y, z, tall = false) {
    const q = group(p, x, y, z)
    const b = tall ? 1.366 : 0.3
    lathe(
      q,
      aged,
      0,
      0,
      0,
      [
        [0, 0],
        [0.126, 0],
        [0.123, 0.016],
        [0.117, 0.023],
        [0.112, 0.033],
        [0.066, 0.04],
        [0.048, 0.064],
        [0.026, 0.069],
        [0.016, 0.09],
        [0.016, b],
        [0.03, b + 0.041],
      ],
      42,
    )
    for (let h of [0.091, b - 0.044, b]) ring(q, gold, 0, h, 0, 0.019, 0.004).rotation.x = PI / 2
    if (tall) turn(q, post, 0, 0.103, 0, 0.052, 0.386)
    const shade = surface(q, silk, 256, 8, (u, v) => {
      const a = u * tau,
        r = 0.206 - v * 0.091 + 0.0058 * cos(a * 32) * sin(PI * v) ** 0.4
      return [r * cos(a), b + 0.25 * v, r * sin(a)]
    })
    shade.castShadow = false
    for (const [y, r] of [
      [b, 0.207],
      [b + 0.013, 0.201],
      [b + 0.238, 0.12],
      [b + 0.25, 0.116],
    ])
      ring(q, aged, 0, y, 0, r, 0.0027).rotation.x = PI / 2
    lathe(
      q,
      aged,
      0,
      b - 0.09,
      0,
      [
        [0, 0],
        [0.017, 0],
        [0.023, 0.004],
        [0.016, 0.01],
        [0.027, 0.04],
        [0.028, 0.053],
        [0.018, 0.079],
        [0.034, 0.087],
        [0.032, 0.097],
        [0.026, 0.105],
        [0.026, 0.155],
        [0.022, 0.16],
      ],
      42,
    )
    for (const y of [0.011, 0.021, 0.034, 0.067, b - 0.077, b - 0.012, b + 0.051])
      ring(q, old, 0, y, 0, y < 0.04 ? 0.118 - y * 0.355 : y === 0.067 ? 0.025 : 0.022, 0.0026).rotation.x =
        PI / 2
    ball(q, socket, 0, b + 0.125, 0, 0.044, 0.062, 0.044, 28).castShadow = false
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3
      wire(
        q,
        aged,
        [
          [0.018 * cos(a), b + 0.043, 0.018 * sin(a)],
          [0.076 * cos(a), b + 0.046, 0.076 * sin(a)],
          [0.205 * cos(a), b, 0.205 * sin(a)],
        ],
        0.0025,
      )
    }
    for (const s of [-1, 1])
      wire(
        q,
        aged,
        [
          [0.018 * s, b + 0.047, 0],
          [0.077 * s, b + 0.111, 0],
          [0.063 * s, b + 0.218, 0],
          [0, b + 0.251, 0],
        ],
        0.003,
      )
    ball(q, aged, 0, b + 0.257, 0, 0.014, 0.018, 0.014)
    rod(q, aged, [0.02, b + 0.061, 0], [0.092, b + 0.059, 0], 0.005)
    for (let i = 0; i < 30; i++) ball(q, old, 0.092, b + 0.06 - i * 0.0061, 0, 0.00327, 0.0036, 0.00327, 7)
    ball(q, gold, 0.092, b - 0.128, 0, 0.008, 0.014, 0.008)
  }
  function pad(p, m, x, y, z, width, depth, thickness, pressure) {
    const q = group(p, x, y, z),
      a = width * 0.5,
      b = depth * 0.5,
      h = thickness * 0.5
    const profile = (s, f) => Math.sign(s) * Math.abs(s) ** f
    function shape(u, v) {
      const t = -tau * u,
        latitude = (v - 0.5) * PI
      const r = profile(cos(latitude), 0.47)
      const X = profile(cos(t), 0.239) * r,
        Z = profile(sin(t), 0.256) * r
      const top = profile(sin(latitude), 0.5)
      const crease = 0.0017 * (sin(t * 43 + 0.48 * cos(t * 32) + v * 8) + 0.52 * cos(t * 69 + v * 11))
      const crush =
        pressure * (0.62 + 0.21 * sin(X * 5 + Z * 2) + 0.14 * cos(Z * 6)) * Math.exp(-2.51 * (X * X + Z * Z))
      const bend = crease * sin(PI * v) ** 3
      return [(a + bend) * X, h * top - crush * Math.max(0, top) + bend * 0.67, (b + bend) * Z]
    }
    const ts = [0]
    let len = 0,
      prev = shape(0, 0.5)
    for (let i = 1; i <= 1200; i++) {
      const point = shape(i / 1200, 0.5)
      len += Math.hypot(point[0] - prev[0], point[2] - prev[2])
      ts.push(len)
      prev = point
    }
    const arc = (u, v) => {
      const t = len * u
      let a = 0,
        b = 1200
      while (a + 1 < b) {
        const mid = (a + b) >> 1
        if (ts[mid] > t) b = mid
        else a = mid
      }
      return shape((a + (t - ts[a]) / (ts[b] - ts[a])) / 1200, v)
    }
    const skin = surface(q, m, 136, 42, arc)
    const { position, uv } = skin.geometry.attributes
    if (m.map === plaidMat.map)
      for (let i = 0; i < position.count; i++)
        uv.setXY(i, 0.5 + position.getX(i) / (a * 2.04), 0.5 + position.getZ(i) / (b * 2.04))
    for (const v of [0.372, 0.653]) {
      const seam = Array.from({ length: 148 }, (_, j) => arc(j / 148, v))
      wire(q, m, seam, 0.0044, true, 176, 8)
    }
    return q
  }
  function club(x, z, yaw, width, m, scale = 1) {
    const p = group(shell, x, 0, z)
    p.rotation.y = yaw
    p.scale.setScalar(scale)
    const a = width / 2,
      count = Math.round(width / 0.181)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const X = s * a,
          Z = t * 0.342
        const onRug = z + scale * (Z * cos(yaw) - X * sin(yaw)) >= -1.775 && z < 1.8
        const bottom = onRug ? 0.012 / scale : 0
        turn(p, post, X, bottom, Z, 0.056, 0.17 - bottom)
        lathe(
          p,
          aged,
          X,
          bottom,
          Z,
          [
            [0, 0],
            [0.042, 0],
            [0.045, 0.003],
            [0.045, 0.024],
            [0.038, 0.031],
            [0.038, 0.038],
          ],
          22,
        )
      }
    box(p, dark, 0, 0.171, -0.006, width + 0.242, 0.066, 0.883, 0.018, 3)
    box(p, post, 0, 0.196, -0.006, width + 0.264, 0.035, 0.892, 0.013, 3)
    box(p, m, 0, 0.279, -0.022, width + 0.26, 0.162, 0.915, 0.057, 5)
    for (let k = 0; k <= count * 6; k++)
      ball(p, aged, (k / (count * 6) - 0.5) * (width - 0.03), 0.258, 0.436, 0.0052, 0.0052, 0.0036, 8)
    box(p, m, 0, 0.631, -0.404, width + 0.208, 0.744, 0.182, 0.082, 5).rotation.x = -0.133
    const point = (u, v) => {
      const A = u * count + 2 * v,
        B = u * count - 2 * v
      const da = Math.abs(sin(PI * A)),
        db = Math.abs(sin(PI * B))
      const edge = Math.min(1, 14 * u, 14 * (1 - u), 9 * v, 9 * (1 - v))
      const line = Math.min(da, db)
      const puckering = 0.0039 * sin(34 * line + 2.11 * cos(24 * u + 31 * v)) * Math.exp(-line * 2.8)
      const w = 0.081 * Math.pow(da * db, 0.38) - 0.024 * Math.exp(-5 * (da * da + db * db)) + puckering
      return [
        (u - 0.5) * (width + 0.123),
        0.315 + 0.72 * v,
        -0.265 - 0.123 * v + 0.089 * (2 * u - 1) ** 4 + 0.032 * sin(PI * v) + edge * w,
      ]
    }
    surface(p, m, count * 40, 110, point)
    for (let j = 1; j < 4; j++)
      for (let k = 0; k < count; k++) {
        const u = (k + (j % 2) * 0.5) / count
        if (u < 0.025 || u > 0.98) continue
        const [x, y, z] = point(u, j * 0.25)
        ball(p, m, x, y, z + 0.017, 0.017, 0.017, 0.013, 16)
      }
    const crest = Array.from({ length: 24 }, (_, j) => point(j / 23, 1))
    wire(p, m, crest, 0.085, false, 58, 26)
    wire(
      p,
      m,
      crest.map(([x, y, z]) => [x, y + 0.064, z + 0.054]),
      0.0045,
      false,
      58,
    )
    const seats = width > 1 ? 3 : 1
    for (let j = 0; j < seats; j++) {
      const w = width / seats,
        x = (j - (seats - 1) / 2) * w
      pad(p, m, x, 0.438, 0.099, w - 0.008, 0.703, 0.188, 0.045 + 0.008 * sin(j + x))
    }
    for (const s of [-1, 1]) {
      const r = group(p, s * (a + 0.072), 0, 0)
      box(r, m, 0, 0.446, 0.011, 0.176, 0.468, 0.86, 0.072, 5)
      const path = [
        [0, 0.643, 0.441],
        [0, 0.65, 0.205],
        [0, 0.683, -0.053],
        [0, 0.809, -0.228],
        [0, 1.009, -0.334],
      ]
      wire(r, m, path, 0.125, false, 50, 32)
      ball(r, m, 0, 1.009, -0.334, 0.125, 0.125, 0.125, 32)
      ball(r, m, 0, 0.643, 0.44, 0.1255, 0.1255, 0.048, 38)
      ring(r, m, 0, 0.643, 0.467, 0.104, 0.005, 64)
      for (let i = 0; i < 24; i++)
        ball(
          r,
          aged,
          0.09 * cos((i * tau) / 24),
          0.643 + 0.09 * sin((i * tau) / 24),
          0.474,
          0.006,
          0.006,
          0.0054,
          10,
        )
      for (let j = 0; j < 7; j++) ball(r, aged, 0, 0.28 + 0.036 * j, 0.442, 0.006, 0.006, 0.005, 10)
      const welt = path.map(([x, y, z]) => [x + s * 0.123, y + 0.019, z])
      wire(r, m, welt, 0.004, false, 48)
      wire(
        r,
        m,
        [
          [s * 0.065, 0.25, 0.405],
          [s * 0.066, 0.433, 0.415],
          [s * 0.072, 0.555, 0.434],
        ],
        0.004,
      )
    }
    return p
  }
  const chair = club(-1.069, -1.667, 0.609, 0.715, wine, 0.893)
  const fireside = club(1.214, -1.716, -0.834, 0.747, wine, 0.92)
  const settee = club(0.213, 2.348, PI, 1.948, olive)
  const damask = paint('#c8a383', 0.95, 0, plaidMat.map, { bumpMap: weave, bumpScale: 0.0012 })
  const pillow = pad(settee, damask, -0.682, 0.727, -0.026, 0.497, 0.501, 0.187, 0.008)
  pillow.rotation.set(1.024, -0.099, 0.212)
  const second = pad(settee, damask, 0.712, 0.727, 0.026, 0.463, 0.525, 0.184, 0.013)
  second.rotation.set(0.944, 0.124, -0.217)
  light(shell, 1.993, 0, -2.281, true)
  const blanket = paint('#b9a895', 0.97, 0, plaidMat.map, {
    side: T.DoubleSide,
    bumpMap: weave,
    bumpScale: 0.002,
  })
  const drape = (p, pts, width, axis) => {
    const path = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)))
    const cloth = (u, v) => {
      const spot = path.getPointAt(v),
        t = path.getTangentAt(v)
      const f = sin(28 * u + 1.57 * v) + 0.39 * sin(47 * u - 2 * v) + 0.21 * cos(69 * u + 7 * v)
      const r = 0.013 * f + 0.023 * Math.exp(-u * 16) + 0.014 * Math.exp(-(1 - u) * 23)
      const x = spot.x - r * t.y,
        y = spot.y + r * t.x + 0.017 * v * v * sin(u * 26),
        w = (u - 0.5) * width + 0.03 * sin(v * 5.61)
      return axis ? [w - 0.028, y, x] : [x, y, 0.147 + w]
    }
    surface(p, blanket, 104, 74, cloth)
    for (const edge of [0.003, 0.997])
      wire(
        p,
        blanket,
        Array.from({ length: 67 }, (_, i) => cloth(edge, i / 66)),
        0.0036,
        false,
        78,
        6,
      )
    for (let j = 0; j < 62; j++) {
      const [x, y, z] = cloth((j + 0.5) / 62, 1)
      wire(
        p,
        parchment,
        [
          [x, y, z],
          [x + 0.003, y - 0.032, z + 0.004],
          [x + 0.008 * cos(j), y - 0.061 - 0.01 * sin(4 * j), z + 0.014],
        ],
        0.00166,
        false,
        6,
        5,
      )
    }
  }
  drape(
    chair,
    [
      [-0.254, 0.534],
      [-0.279, 0.672],
      [-0.34, 0.777],
      [-0.442, 0.804],
      [-0.548, 0.765],
      [-0.585, 0.609],
      [-0.613, 0.303],
    ],
    0.457,
    false,
  )
  drape(
    fireside,
    [
      [-0.553, 0.657],
      [-0.537, 0.902],
      [-0.492, 1.082],
      [-0.428, 1.138],
      [-0.319, 1.124],
      [-0.273, 1.038],
      [-0.245, 0.922],
      [-0.17, 0.754],
    ],
    0.522,
    true,
  )
  const stand = group(shell, 1.892, 0.015, -0.996)
  turn(stand, post, 0, 0.093, 0, 0.061, 0.479)
  for (let k = 0; k < 3; k++) {
    const leg = group(stand)
    leg.rotation.y = (k * tau) / 3
    wire(
      leg,
      post,
      [
        [0, 0.23, 0],
        [0.111, 0.139, 0],
        [0.186, 0.087, 0],
        [0.215, 0.028, 0],
      ],
      0.021,
    )
    ball(leg, aged, 0.216, 0.018, 0, 0.018)
  }
  cylinder(stand, burl, 0, 0.589, 0, 0.262, 0.046, 0.253, 60)
  ring(stand, aged, 0, 0.612, 0, 0.245, 0.0028).rotation.x = PI / 2
  stack(stand, -0.034, 0.613, 0.014, 2)
  const end = group(shell, 1.91, 0, 2.163)
  turn(end, post, 0, 0.058, 0, 0.09, 0.619)
  for (let k = 0; k < 3; k++) {
    const leg = group(end)
    leg.rotation.y = (k * tau) / 3
    wire(
      leg,
      post,
      [
        [0, 0.19, 0],
        [0.133, 0.158, 0],
        [0.222, 0.101, 0],
        [0.276, 0.022, 0],
      ],
      0.028,
    )
    ball(leg, aged, 0.276, 0.023, 0, 0.026)
  }
  cylinder(end, burl, 0, 0.689, 0, 0.353, 0.049, 0.345, 68)
  ring(end, aged, 0, 0.711, 0, 0.331, 0.003).rotation.x = PI / 2
  light(end, 0.022, 0.714, -0.04)
  const desk = group(shell, -2.239, 0, -0.552)
  desk.name = 'writingDesk'
  desk.rotation.y = PI / 2
  for (const s of [-1, 1]) {
    const x = s * 0.739
    box(desk, oak, x, 0.418, -0.012, 0.49, 0.594, 0.819, 0.011)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        turn(desk, post, x + a * 0.188, 0, b * 0.329, 0.057, 0.143)
        turn(desk, post, x + a * 0.238, 0.151, 0.409 * b, 0.025, 0.551)
      }
    box(desk, dark, x, 0.423, 0.414, 0.458, 0.51, 0.019, 0.006)
    box(desk, post, x, 0.136, 0, 0.556, 0.079, 0.881, 0.017)
    for (let j = 0; j < 3; j++) {
      const y = 0.26 + j * 0.173
      box(desk, burl, x, y, 0.419, 0.407, 0.16, 0.058, 0.009)
      frame(desk, post, x, y, 0.452, 0.343, 0.104, 0.009)
      for (const a of [-1, 1]) ball(desk, aged, x + a * 0.061, y, 0.46, 0.02, 0.02, 0.01)
      for (const a of [-1, 1]) {
        ring(desk, aged, x + a * 0.061, y, 0.462, 0.019, 0.003)
        ball(desk, gold, x + a * 0.061, y, 0.472, 0.008)
      }
      lathe(
        desk,
        aged,
        x,
        y + 0.032,
        0.455,
        [
          [0, 0],
          [0.014, 0],
          [0.014, 0.007],
          [0.011, 0.012],
          [0, 0.012],
        ],
        20,
      ).rotation.x = PI / 2
      ball(desk, black, x, y + 0.032, 0.467, 0.003, 0.005, 0.001)
      wire(
        desk,
        aged,
        [
          [x - 0.061, y, 0.46],
          [x - 0.025, y - 0.043, 0.489],
          [x + 0.025, y - 0.043, 0.489],
          [x + 0.061, y, 0.46],
        ],
        0.006,
      )
    }
    for (let d of [-1, 1]) {
      const side = group(desk, x + d * 0.246, 0.426, 0)
      side.rotation.y = (d * PI) / 2
      frame(side, post, 0, 0, 0.004, 0.653, 0.393, 0.027)
      frame(side, aged, 0, 0, 0.006, 0.608, 0.346, 0.004)
    }
  }
  box(desk, post, 0, 0.727, 0, 2.032, 0.1, 0.886, 0.015)
  box(desk, burl, 0, 0.786, 0, 2.132, 0.061, 0.976, 0.021, 3)
  box(desk, aged, 0, 0.766, 0, 2.134, 0.004, 0.974, 0.002)
  const blot = olive.clone()
  blot.color.set('#92a58b')
  blot.roughnessMap = null
  blot.roughness = 0.76
  blot.normalScale.set(0.17, 0.17)
  box(desk, blot, 0, 0.819, 0, 1.204, 0.004, 0.68, 0.002)
  for (const s of [-1, 1]) {
    box(desk, aged, 0, 0.8213, s * 0.329, 1.179, 0.00045, 0.002)
    box(desk, aged, s * 0.589, 0.8213, 0, 0.002, 0.00045, 0.658)
  }
  light(desk, 0.793, 0.817, -0.21)
  stack(desk, -0.795, 0.817, -0.183, 4)
  writingSet(desk, { aged, post, olive, wine })
  const fallen = group(shell, -1.732, 0, 0.871)
  fallen.rotation.y = -1.073
  const chairBack = group(fallen, 0, 0.313, 0)
  chairBack.rotation.z = -PI / 2 - 0.024
  const detail = group(shell.parent!)
  detail.position.copy(fallen.position)
  detail.rotation.copy(fallen.rotation)
  const trimChair = group(detail)
  trimChair.position.copy(chairBack.position)
  trimChair.rotation.copy(chairBack.rotation)
  shadow(detail, 0.46, 0.017, 0, 1.15, 0.85, 0.49)
  shadow(detail, 0.447, 0.017, 0, 0.27, 0.77, 0.85)
  shadow(detail, 0.574, 0.017, -0.211, 1.48, 0.23, 0.62)
  box(chairBack, post, 0, 0.447, 0, 0.579, 0.084, 0.536, 0.028)
  box(chairBack, wine, 0, 0.512, 0, 0.562, 0.094, 0.499, 0.047, 4)
  for (const s of [-1, 1]) {
    box(trimChair, oak, s * 0.24, 0.376, 0, 0.037, 0.069, 0.434, 0.008)
    box(trimChair, post, 0, 0.376, s * 0.219, 0.475, 0.064, 0.039, 0.008)
    for (let i = -5; i <= 5; i++) ball(trimChair, aged, s * 0.28, 0.51, 0.037 * i, 0.006)
    turn(chairBack, post, s * 0.241, 0, 0.219, 0.042, 0.416)
    turn(chairBack, post, s * 0.241, 0, -0.219, 0.043, 1.118)
  }
  for (let j = -3; j <= 3; j++) turn(chairBack, oak, 0.061 * j, 0.451, -0.222, 0.021, 0.521)
  box(chairBack, post, 0, 1.021, -0.227, 0.56, 0.138, 0.056, 0.02)
  box(trimChair, oak, 0, 0.651, -0.221, 0.476, 0.042, 0.035, 0.007)
  box(trimChair, post, 0, 1.021, -0.256, 0.557, 0.137, 0.012, 0.006)
  box(trimChair, burl, 0, 1.021, -0.195, 0.412, 0.096, 0.011, 0.005)
  frame(trimChair, aged, 0, 1.021, -0.188, 0.395, 0.077, 0.003)
  const globe = group(shell, 2.647, 0, -1.739)
  turn(globe, post, 0, 0, 0, 0.136, 0.741)
  for (let j = 0; j < 3; j++) {
    const foot = group(globe)
    foot.rotation.y = (j * tau) / 3
    wire(
      foot,
      post,
      [
        [0, 0.227, 0],
        [0.149, 0.149, 0],
        [0.237, 0.092, 0],
        [0.293, 0.029, 0],
      ],
      0.032,
    )
  }
  atlasGlobe(globe, aged, post)
  const hutch = group(shell, 2.632, 0, 2.618)
  hutch.name = 'teaCabinet'
  hutch.rotation.y = PI
  box(hutch, post, 0, 0.049, 0, 1.39, 0.098, 0.651, 0.014)
  box(hutch, dark, 0, 0.442, 0, 1.36, 0.841, 0.637, 0.013)
  box(hutch, oak, 0, 0.873, 0, 1.424, 0.072, 0.669, 0.012)
  for (const s of [-1, 1]) {
    box(hutch, burl, s * 0.33, 0.456, 0.342, 0.616, 0.731, 0.043, 0.009)
    frame(hutch, post, s * 0.33, 0.456, 0.372, 0.537, 0.643, 0.029)
    ball(hutch, gold, s * 0.086, 0.538, 0.398, 0.022)
  }
  stack(hutch, -0.403, 0.912, 0.072, 3)
  painting(hutch, 0.22, 1.106, 0.027, 0.45, 0.36, flowers).rotation.x = -0.112
}
