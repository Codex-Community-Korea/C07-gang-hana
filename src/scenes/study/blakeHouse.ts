import { bindery } from '../../presentation/bindery'
import { hearth } from './hearth'
import * as T from 'three'
import {
  Obj,
  Mat,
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
import { weave } from '../train/textiles'
import { furnish } from './blakeFurniture'

export function blakeHouse(shell: Obj) {
  let seed = 73991
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const choose = <T>(xs: T[]) => xs[Math.floor(rnd() * xs.length)]
  const forest = paint('#475941', 0.85),
    coal = paint('#130f0c'),
    parchment = paint('#debd91')
  const aged = paint('#b88d52', 0.38, 0.71)
  const oak = wood.clone()
  oak.color.set('#d3c3ae')
  const post = cross.clone()
  post.color.set('#dac6ab')
  const leather = tex('brown_leather_albedo_2k.jpg')
  leather.name = 'study-calfskin'
  const calf = (color: string) =>
    paint(color, 0.75, 0, leather, {
      normalMap: tex('brown_leather_nor_gl_1k.jpg', false),
      roughnessMap: tex('brown_leather_rough_1k.jpg', false),
      normalScale: new T.Vector2(0.5, 0.5),
    })
  const wine = calf('#ffae86'),
    olive = calf('#83b59a')
  const plaster = canvas(768, 768, (c) => {
    c.fillStyle = '#673e2a'
    c.fillRect(0, 0, 768, 768)
    for (let i = -1; i < 7; i++)
      for (let j = -1; j < 7; j++) {
        c.save()
        c.translate(128 * i + (j % 2 ? 64 : 0), 128 * j)
        for (let s of [-1, 1]) {
          c.save()
          c.scale(s, 1)
          for (let k = 0; k < 2; k++) {
            c.strokeStyle = k ? '#c7a66b' : '#321e18'
            c.lineWidth = k ? 1.9 : 6
            c.beginPath()
            c.moveTo(0, 64)
            c.bezierCurveTo(6, 19, 53, 39, 41, -4)
            c.bezierCurveTo(37, -28, 7, -24, 19, -7)
            c.bezierCurveTo(34, 5, 33, -15, 24, -11)
            c.stroke()
            c.beginPath()
            c.moveTo(0, 46)
            c.quadraticCurveTo(16, 16, 5, -9)
            c.lineTo(0, -43)
            c.stroke()
          }
          for (let a = 0; a < 7; a++) {
            c.fillStyle = a % 2 ? '#b89660' : '#946d45'
            c.beginPath()
            c.ellipse(3 + a * 3, 14 - a * 8, 3.1, 6 + a * 0.55, -0.7, 0, tau)
            c.fill()
          }
          for (let a = 0; a < 7; a++) {
            c.fillStyle = '#c6a063'
            c.beginPath()
            c.arc(30 + a * 5, 42 - 5 * a, 2, 0, tau)
            c.fill()
          }
          c.restore()
        }
        c.restore()
      }
    const img = c.getImageData(0, 0, 768, 768)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (rnd() - 0.5) * 67
      for (let j = 0; j < 3; j++) img.data[i + j] += v
    }
    c.putImageData(img, 0, 0)
  })
  const wallpaper = (w, h) => {
    const t = plaster.clone()
    t.repeat.set(w * 0.695, h * 0.477)
    return paint('#e9dfc9', 0.84, 0, t, { bumpMap: t, bumpScale: 0.0009 })
  }
  const frame = (p: Obj, m: Mat, x, y, z, w, h, t = 0.02, d = t) => {
    for (const s of [-1, 1]) {
      box(p, m, x + (s * w) / 2, y, z, t, h + t, d, t * 0.15, 1)
      box(p, m, x, y + (s * h) / 2, z, w - t, t, d, t * 0.15, 1)
    }
  }
  const painting = (p, x, y, z, w, h, map: T.Texture) => {
    const a = group(p, x, y, z)
    box(a, trim, 0, 0, 0, w, h, 0.032, 0.006)
    box(a, parchment, 0, 0, 0.018, w * 0.91, h * 0.92, 0.004)
    flat(a, paint('#fff5da', 0.79, 0, map), 0, 0, 0.021, w * 0.76, h * 0.76).castShadow = true
    for (const [k, m, t] of [
      [1, post, 0.046],
      [0.958, aged, 0.009],
      [0.91, dark, 0.029],
      [0.866, gold, 0.006],
    ] as const)
      frame(a, m, 0, 0, 0.025, w * k, h * k, t)
    return a
  }
  const scenery = tex('met436535.jpg'),
    flowers = tex('met436528.jpg')
  const turn = (p, m, x, y, z, w, h) =>
    lathe(
      p,
      m,
      x,
      y,
      z,
      [
        [0, 0],
        [0.83, 0],
        [1, 0.03],
        [1, 0.075],
        [0.59, 0.11],
        [0.47, 0.24],
        [0.63, 0.34],
        [0.37, 0.42],
        [0.36, 0.62],
        [0.81, 0.735],
        [0.81, 0.771],
        [0.57, 0.814],
        [0.95, 0.91],
        [1, 0.96],
        [1, 1],
        [0, 1],
      ].map(([a, b]) => [w * a, h * b]),
      24,
    )
  const floor = tex('wood_floor_worn_diff_2k.jpg'),
    normal = tex('wood_floor_worn_nor_gl_1k.jpg', false),
    rough = tex('wood_floor_worn_rough_1k.jpg', false)
  for (const t of [floor, normal, rough]) t.repeat.set(2.38, 2.16)
  const boards = paint('#a0a2a5', 0.64, 0, floor, {
    normalMap: normal,
    normalScale: new T.Vector2(0.44, 0.44),
    roughnessMap: rough,
  })
  box(shell, boards, 0, -0.045, 0, 7.23, 0.09, 6.04)
  const carpet = tex('blake-rug.jpg')
  carpet.repeat.set(0.865, 0.974)
  carpet.offset.set(0.061, 0.014)
  const wool = paint('#ffbcac', 0.95, 0, carpet, { bumpMap: weave, bumpScale: 0.0017 })
  const rug = group(shell, 0.16, 0, -0.07)
  rug.rotation.y = PI / 2
  box(rug, paint('#532620'), 0, 0.0046, 0, 3.41, 0.0092, 4.04, 0.004)
  surface(rug, wool, 98, 118, (u, v) => [
    (u - 0.5) * 3.41,
    0.0135 + 0.001 * cos(u * 25 + v * 19) + 0.0015 * sin(v * 19) * cos(u * 12),
    (0.5 - v) * 4.04,
  ])
  for (let s of [-1, 1])
    for (let i = 0; i < 302; i++) {
      const tuft = box(
        rug,
        parchment,
        -1.675 + i * 0.0111,
        0.005,
        2.034 * s,
        0.007,
        0.003,
        0.03 + 0.028 * rnd(),
      )
      tuft.rotation.y = 0.33 * (rnd() - 0.5)
    }
  const north = group(shell, 0, 0, -3),
    south = group(shell, 0, 0, 3),
    west = group(shell, -3.6),
    east = group(shell, 3.6)
  south.rotation.y = PI
  west.rotation.y = PI / 2
  east.rotation.y = -PI / 2
  box(shell, forest, 0, 3.42, 0, 7.42, 0.12, 6.28)
  function bay(p: Obj, a: number, b: number, pattern = true) {
    const m = (a + b) / 2,
      w = b - a,
      n = Math.max(1, Math.round(w / 0.64))
    box(p, pattern ? wallpaper(w, 3.36) : forest, m, 1.68, -0.077, w, 3.36, 0.154)
    for (let i = 0; i < n; i++) {
      let x = a + ((i + 0.5) * w) / n
      box(p, dark, x, 0.411, 0.015, w / n - 0.004, 0.822, 0.045)
      frame(p, oak, x, 0.423, 0.051, w / n - 0.106, 0.606, 0.024)
      frame(p, cross, x, 0.423, 0.052, w / n - 0.162, 0.55, 0.015)
    }
    for (const [h, t, d] of [
      [0.062, 0.125, 0.087],
      [0.144, 0.034, 0.06],
      [0.78, 0.04, 0.052],
      [0.826, 0.047, 0.088],
      [0.866, 0.019, 0.101],
      [0.894, 0.022, 0.068],
    ])
      box(p, h === 0.866 ? aged : post, m, h, d / 2, w, t, d, 0.006, 1)
  }
  bay(north, -3.6, -1.128, false)
  bay(north, -1.128, 1.128)
  bay(north, 1.128, 3.6, false)
  bay(south, -3.6, -2.66, false)
  bay(south, -2.66, 1.4)
  bay(south, 1.4, 3.6, false)
  bay(west, -3, -1.106, false)
  bay(west, 2.183, 3)
  bay(east, -3, -0.35)
  bay(east, 0.91, 3, false)
  for (const [p, w] of [
    [north, 7.2],
    [south, 7.2],
    [west, 6],
    [east, 6],
  ] as const) {
    for (const [h, t, d] of [
      [3.03, 0.024, 0.047],
      [3.11, 0.14, 0.063],
      [3.181, 0.028, 0.115],
      [3.24, 0.065, 0.131],
      [3.31, 0.11, 0.193],
    ])
      box(p, h === 3.181 ? aged : post, 0, h, d / 2, w, t, d, 0.006, 1)
    for (const sign of [-1, 1]) box(p, oak, sign * (w / 2 - 0.052), 1.589, 0.052, 0.104, 3.18, 0.104, 0.01, 1)
  }
  box(east, wallpaper(1.26, 0.92), 0.28, 2.925, -0.062, 1.26, 0.89, 0.124)
  for (const z of [-0.35, 0.91]) {
    box(east, oak, z, 1.244, -0.067, 0.096, 2.488, 0.246, 0.008)
    for (const [dx, d, w] of [
      [0, 0.079, 0.131],
      [0.049, 0.104, 0.03],
      [-0.049, 0.104, 0.03],
      [0, 0.112, 0.016],
    ])
      box(east, w === 0.016 ? aged : post, z + dx, 1.218, d, w, 2.436, 0.042, 0.004)
  }
  for (const [y, t, w] of [
    [2.445, 0.131, 1.43],
    [2.549, 0.062, 1.55],
    [2.614, 0.055, 1.6],
  ])
    box(east, cross, 0.28, y, 0.018, w, t, 0.256, 0.011)
  box(east, boards, 0.28, -0.04, -1.22, 6, 0.08, 2.44)
  box(east, wallpaper(6, 3.4), 0.28, 1.7, -2.445, 6, 3.4, 0.12)
  box(east, dark, 0.28, 0.412, -2.358, 6, 0.824, 0.07)
  box(east, forest, 0.28, 3.42, -1.22, 6, 0.12, 2.44)
  for (const s of [-1, 1]) box(east, dark, 0.28 + s * 2.94, 1.7, -1.22, 0.12, 3.4, 2.44)
  painting(east, 0.33, 1.866, -2.33, 1.43, 0.899, scenery)
  painting(south, -0.347, 2.012, 0.046, 1.616, 1.1, scenery)
  painting(west, -2.111, 1.88, 0.028, 0.86, 1.08, flowers)
  box(west, dark, 0.5385, 0.319, -0.08, 3.289, 0.638, 0.16)
  box(west, dark, 0.5385, 3.157, -0.08, 3.289, 0.406, 0.16)
  const glow = flat(
    west,
    new T.MeshBasicMaterial({ color: new T.Color(2.85, 2.58, 1.91) }),
    0.538,
    1.793,
    -0.34,
    5.96,
    4.36,
  )
  glow.receiveShadow = false
  glow.material.visible = false
  for (const y of [0.638, 1.652, 2.32, 2.951]) box(west, oak, 0.5385, y, 0.021, 3.346, 0.048, 0.126, 0.006)
  for (let i = 0; i <= 5; i++) {
    const x = -1.106 + i * 0.6578
    box(west, oak, x, 1.795, 0.026, 0.049, 2.354, 0.123, 0.005)
    box(west, aged, x, 1.795, 0.094, 0.008, 2.354, 0.009)
  }
  box(west, post, 0.5385, 0.613, 0.07, 3.541, 0.087, 0.473, 0.014)
  rod(west, aged, [-1.48, 3.069, 0.284], [2.551, 3.069, 0.284], 0.023)
  const velvet = paint('#873931', 0.82, 0, weave, { side: T.DoubleSide, bumpMap: weave, bumpScale: 0.001 })
  for (const s of [-1, 1]) {
    const q = group(west, 0.5385 + 1.453 * s, 0, 0.268)
    const drape = (u, v) => {
      const t = u * tau * 7.3 + 0.23 * cos(u * 21 + v * 6) + 0.17 * sin(v * 7)
      const k = 1 - 0.61 * Math.exp(-(((v - 0.3) * 4.3) ** 2))
      return [
        (u - 0.5) * 1.009 * k + s * (0.22 * (1 - k) - 0.053 * v * v),
        0.015 + v * 3.015 + 0.014 * cos(t) * (1 - v),
        0.082 * k * (cos(t) + 0.124 * sin(2 * t)) + 0.05 * sin(v * 7) + 0.031 * (1 - v),
      ]
    }
    surface(q, velvet, 138, 53, drape)
    for (let j = 0; j < 10; j++) ring(q, old, (j - 4.5) * 0.109, 3.048, 0.016, 0.048, 0.005).rotation.y = PI / 2
    for (const h of [0.293, 0.3, 0.307])
      wire(
        q,
        aged,
        Array.from({ length: 46 }, (_, i) => drape(i / 45, h).map((x, k) => (k === 2 ? x + 0.009 : x))),
        0.007,
      )
    for (const u of [0.01, 0.99])
      wire(
        q,
        aged,
        Array.from({ length: 44 }, (_, j) => drape(u, j / 43).map((x, k) => (k === 2 ? x + 0.003 : x))),
        0.003,
      )
  }
  const scallop = (u, v) => [
    (u - 0.5) * 3.87 + 0.539,
    3.118 - v * (0.219 + 0.169 * cos(tau * u)),
    0.401 + 0.032 * sin(u * 125) + 0.034 * v * v,
  ]
  surface(west, velvet, 188, 14, scallop)
  for (const v of [0.929, 1])
    wire(
      west,
      aged,
      Array.from({ length: 145 }, (_, i) => scallop(i / 144, v)),
      0.004,
      false,
      182,
    )
  const { tome, stack } = bindery(rnd)
  for (const sign of [-1, 1]) {
    const shelf = group(north, sign * 1.504, 0, 0.157)
    box(shelf, forest, 0, 1.53, -0.12, 1.194, 3.03, 0.062)
    for (const s of [-1, 1]) {
      box(shelf, oak, s * 0.597, 1.526, 0.07, 0.081, 3.043, 0.38, 0.01, 1)
      box(shelf, aged, s * 0.597, 1.526, 0.265, 0.009, 3.021, 0.012)
      box(shelf, post, 0.272 * s, 0.354, 0.12, 0.537, 0.664, 0.377, 0.012, 1)
      frame(shelf, oak, s * 0.272, 0.358, 0.32, 0.419, 0.517, 0.023)
      ball(shelf, gold, s * 0.078, 0.471, 0.337, 0.019)
    }
    for (const [y, w, h] of [
      [0.063, 1.32, 0.126],
      [0.697, 1.28, 0.052],
      [2.947, 1.287, 0.064],
      [3.01, 1.39, 0.072],
      [3.06, 1.437, 0.034],
    ])
      box(shelf, post, 0, y, 0.074, w, h, 0.47, 0.008)
    for (let row = 0; row < 5; row++) {
      const y = 0.721 + row * 0.437
      box(shelf, oak, 0, y, 0.056, 1.176, 0.032, 0.373, 0.005)
      box(shelf, aged, 0, y, 0.249, 1.167, 0.004, 0.004)
      const loose = (row + (sign === 1 ? 2 : 0)) % 3 === 0
      if (loose) stack(shelf, -0.369, y + 0.016, 0.087, 3 + Math.floor(rnd() * 3))
      if (sign === -1 && row === 1) {
        painting(shelf, -0.099, y + 0.191, 0.065, 0.366, 0.305, flowers).rotation.x = -0.09
        stack(shelf, 0.23, y + 0.016, 0.124, 2)
        continue
      }
      let at = loose ? -0.178 : -0.538,
        end = row === 2 ? 0.25 : 0.543
      let i = 0
      while (at < end - 0.04 && i++ < 25) {
        const height = 0.209 + rnd() * 0.16,
          w = 0.026 + rnd() * 0.053
        if (at + w > end) break
        const lean = i > 1 && at + w + 0.15 < end && rnd() < 0.104
        const a = lean ? 0.18 + rnd() * 0.206 : 0
        const d = 0.153 + rnd() * 0.1
        const offset = sin(a) * height
        const volume = tome(
          shelf,
          at + offset + w * 0.5,
          y + 0.016 + w * 0.5 * sin(a),
          0.181 - d * 0.5 + rnd() * 0.039,
          w,
          height,
          d,
        )
        volume.rotation.z = a
        at += w + 0.002 + offset
      }
      if (row === 2) {
        turn(shelf, aged, 0.364, y + 0.016, 0.084, 0.042, 0.213)
        const porcelain = choose([parchment, forest])
        lathe(
          shelf,
          porcelain,
          0.364,
          y + 0.111,
          0.084,
          [
            [0, 0],
            [0.046, 0],
            [0.046, 0.01],
            [0.038, 0.018],
            [0.047, 0.032],
            [0.078, 0.062],
            [0.083, 0.097],
            [0.08, 0.122],
            [0.057, 0.145],
            [0.037, 0.164],
            [0.03, 0.198],
            [0.042, 0.21],
            [0.041, 0.218],
            [0.035, 0.218],
            [0.026, 0.2],
          ],
          38,
        )
        for (const [h, r] of [
          [0.122, 0.046],
          [0.203, 0.084],
          [0.216, 0.084],
          [0.325, 0.043],
        ])
          ring(shelf, aged, 0.364, y + h, 0.084, r, 0.0028).rotation.x = PI / 2
      }
    }
  }
  const fire = group(north, 0, 0, 0.122)
  hearth(fire, { oak, post, dark, old, aged, gold, black, coal, wallpaper, frame })
  const panel = canvas(1024, 1024, (c) => {
    c.translate(512, 512)
    c.fillStyle = '#1e302a'
    c.fillRect(-512, -512, 1024, 1024)
    c.strokeStyle = '#bc9259'
    c.lineWidth = 6
    for (let t of [445, 462, 493]) c.strokeRect(-t, -t, t * 2, t * 2)
    for (let j = 0; j < 8; j++) {
      c.rotate(PI / 4)
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(-169, -119, -12, -235, 0, -368)
      c.bezierCurveTo(12, -235, 169, -119, 0, 0)
      c.fillStyle = '#762e19'
      c.fill()
      c.stroke()
      for (let k = 0; k < 8; k++) {
        c.beginPath()
        c.ellipse(0, -64 - 34 * k, 8 + 15 * sin(k * 0.43), 21, 0.27 * k, 0, tau)
        c.stroke()
      }
      c.beginPath()
      c.arc(0, 0, 397, 0, tau)
      c.stroke()
    }
    for (let j = 0; j < 8; j++) {
      c.rotate(PI / 4)
      c.save()
      c.translate(0, -218)
      for (const s of [-1, 1]) {
        c.scale(-1, 1)
        c.strokeStyle = '#b3a467'
        c.lineWidth = 3
        c.beginPath()
        c.moveTo(4, 107)
        c.bezierCurveTo(49, 44, 0, 8, 18, -121)
        c.stroke()
        for (let k = 0; k < 7; k++) {
          c.fillStyle = k % 2 ? '#bb9760' : '#8c925e'
          c.beginPath()
          c.ellipse(22, 60 - k * 24, 6, 18, 0.7, 0, tau)
          c.fill()
        }
      }
      c.restore()
      c.save()
      c.rotate(PI / 8)
      for (const s of [-1, 1]) {
        c.scale(-1, 1)
        c.strokeStyle = '#8d9b74'
        c.lineWidth = 5
        c.beginPath()
        c.moveTo(0, -384)
        c.bezierCurveTo(181, -315, -71, -281, 23, -225)
        c.stroke()
        c.beginPath()
        c.arc(44, -254, 34, 1.96, 6.89)
        c.stroke()
        for (let k = 0; k < 6; k++) {
          c.fillStyle = k % 2 ? '#63867b' : '#949d64'
          c.beginPath()
          c.ellipse(36 + k * 5, -311 - k * 9, 6, 23, 0.19 * k, 0, tau)
          c.fill()
        }
      }
      for (let k = 0; k < 9; k++) {
        c.fillStyle = '#d4b681'
        c.beginPath()
        c.arc(20 * cos((tau * k) / 9), -162 + 20 * sin((tau * k) / 9), 8, 0, tau)
        c.fill()
      }
      c.restore()
    }
    for (let k = 0; k < 120; k++) {
      c.rotate(tau / 120)
      c.fillStyle = '#c29e67'
      c.fillRect(409, -3, 22, 6)
    }
  })
  painting(fire, 0, 2.172, 0.145, 1.149, 1.137, panel)
  stack(fire, -0.548, 1.319, 0.348, 3)
  painting(fire, 0.202, 1.486, 0.29, 0.387, 0.306, scenery).rotation.x = -0.13
  for (const x of [-0.223, 0.611]) {
    turn(fire, aged, x, 1.319, 0.449, 0.045, 0.201)
    cylinder(fire, parchment, x, 1.596, 0.449, 0.017, 0.173)
    rod(fire, coal, [x, 1.68, 0.449], [x + 0.003, 1.691, 0.451], 0.0017)
    wire(
      fire,
      parchment,
      [
        [x, 1.682, 0.462],
        [x, 1.67, 0.466],
        [x + 0.002, 1.636, 0.466],
      ],
      0.0027,
    )
    ring(fire, old, x, 1.52, 0.449, 0.021, 0.0025).rotation.x = PI / 2
  }
  const ladder = group(shell, -2.137, 0.009, -1.964)
  ladder.rotation.x = -0.197
  for (const s of [-1, 1]) {
    box(ladder, oak, s * 0.18, 1.351, 0, 0.048, 2.702, 0.076, 0.009)
    box(ladder, aged, s * 0.18, 0.09, 0, 0.052, 0.123, 0.079, 0.007)
  }
  for (let j = 1; j <= 9; j++) box(ladder, post, 0, j * 0.282, 0, 0.324, 0.036, 0.094, 0.007)
  for (const x of [-1.504, 1.504]) {
    const z = -2.427
    rod(shell, aged, [x - 0.864, 2.65, z], [x + 0.864, 2.65, z], 0.015, 22)
    for (const s of [-1, 1]) {
      const X = x + s * 0.597
      ball(shell, aged, x + s * 0.864, 2.65, z, 0.026)
      rod(shell, aged, [X, 2.65, -2.578], [X, 2.65, z], 0.013, 20)
      rod(shell, old, [X, 2.65, -2.598], [X, 2.65, -2.558], 0.034, 24)
      ring(shell, old, X, 2.65, z, 0.019, 0.006).rotation.y = PI / 2
      wire(
        shell,
        aged,
        [
          [X, 2.527, -2.589],
          [X, 2.556, -2.529],
          [X, 2.636, -2.46],
        ],
        0.008,
      )
    }
  }
  for (const s of [-1, 1]) {
    const x = -2.137 + s * 0.18
    box(shell, old, x, 2.62, -2.449, 0.033, 0.054, 0.08, 0.005)
    ring(shell, aged, x, 2.65, -2.427, 0.026, 0.008).rotation.y = PI / 2
  }
  furnish(shell, {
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
  })
}
