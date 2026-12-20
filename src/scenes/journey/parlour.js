import * as T from 'three'
import {
  group,
  box,
  ball,
  rod,
  lathe,
  ring,
  wire,
  flat,
  surface,
  shadow,
  tex,
  canvas,
  combine,
  leather,
  PI,
} from '../../engine/geometry/kit'
import { bloom, glaze, plaque } from './interior'
import { hearth as studyHearth } from '../study/hearth'
import { fountain } from '../train/stationery'
import { waxSeal } from '../train/seal'
import { letterhead, penLine } from '../../presentation/stock'
import { createLightAtlas } from '../../engine/render/atlas'
import { parlourLight } from './parlourLight'

const tau = PI * 2
const material = (color, options) => new T.MeshStandardMaterial({ color, ...options })

function frame(parent, m, x, y, z, width, height, t, d = t) {
  for (const sign of [-1, 1]) {
    box(parent, m, x + (sign * width) / 2, y, z, t, height + t, d, t * 0.16, 1)
    box(parent, m, x, y + (sign * height) / 2, z, width - t, t, d, t * 0.16, 1)
  }
}

function damask() {
  const map = canvas(384, 384, (c) => {
    c.fillStyle = '#36544e'
    c.fillRect(0, 0, 384, 384)
    for (let i = 0; i <= 4; i++)
      for (let j = 0; j <= 4; j++) {
        if ((i + j) % 2) continue
        c.save()
        c.translate(i * 96, j * 96)
        for (const s of [-1, 1]) {
          c.save()
          c.scale(s, 1)
          c.strokeStyle = '#8f875b'
          c.lineWidth = 1.8
          c.beginPath()
          c.moveTo(0, 88)
          c.bezierCurveTo(0, 48, 76, 50, 62, 3)
          c.bezierCurveTo(53, -34, 20, -19, 33, 1)
          c.bezierCurveTo(40, 9, 50, 2, 41, -4)
          c.moveTo(0, 56)
          c.bezierCurveTo(43, 7, -30, 14, 0, -64)
          c.stroke()
          for (let k = 0; k < 5; k++) {
            c.fillStyle = k % 2 ? '#6f7956' : '#89845a'
            c.beginPath()
            c.ellipse(7 + 5 * k, 17 - 13 * k, 4, 12, 0.42, 0, tau)
            c.fill()
          }
          c.restore()
        }
        c.restore()
      }
  })
  map.repeat.set(2.94, 3.44)
  return material('#e6d9c8', { map, roughness: 0.91 })
}

function panel(wall, length, palette, paper, window = false) {
  const { dark, wood, gold, cross, trim } = palette
  if (!window) box(wall, paper, 0, 2.14, -0.055, length, 2.5, 0.11)
  box(wall, dark, 0, 0.466, 0, length, 0.93, 0.088)
  const count = Math.round(length / 0.51)
  const panelWidth = length / count
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * panelWidth - length / 2
    frame(wall, wood, x, 0.46, 0.052, panelWidth - 0.046, 0.67, 0.031)
    frame(wall, trim, x, 0.46, 0.056, panelWidth - 0.097, 0.619, 0.013)
  }
  for (const [y, h, d, m] of [
    [0.05, 0.1, 0.13, dark],
    [0.86, 0.08, 0.16, wood],
    [0.914, 0.047, 0.198, cross],
    [0.89, 0.006, 0.184, gold],
    [3.18, 0.05, 0.14, cross],
    [3.27, 0.138, 0.21, dark],
    [3.23, 0.012, 0.24, gold],
    [3.346, 0.063, 0.32, wood],
  ])
    box(wall, m, 0, y, 0, length, h, d, 0.006, 1)
}

function hearth(wall, palette, paper) {
  const { dark, old, wood, gold, black, cross } = palette
  const place = group(wall, 0, 0, 0.228)
  const lining = paper.clone()
  lining.map = paper.map.clone()
  lining.map.repeat.set(2.502, 2.93)
  studyHearth(place, {
    oak: wood,
    post: cross,
    dark,
    old,
    aged: old,
    gold,
    black,
    coal: black,
    wallpaper: () => lining,
    frame,
  })
  const display = group(place, 0, 0.039, 0.041)
  for (const s of [-1, 1]) {
    const stem = group(display, s * 0.527, 1.281, 0.271)
    lathe(stem, old, 0, 0, 0, [
      [0, 0],
      [0.073, 0],
      [0.071, 0.026],
      [0.025, 0.041],
      [0.037, 0.076],
      [0.013, 0.158],
      [0.041, 0.187],
      [0.029, 0.23],
      [0, 0.23],
    ])
    rod(stem, palette.bone, [0, 0.225, 0], [0, 0.379, 0], 0.019)
  }
  const clock = group(display, 0, 1.28, 0.266)
  box(clock, wood, 0, 0.08, 0, 0.422, 0.148, 0.172, 0.026)
  box(clock, dark, 0, 0.026, 0, 0.47, 0.052, 0.201, 0.009)
  ball(clock, dark, 0, 0.15, 0, 0.153, 0.153, 0.099)
  ring(clock, gold, 0, 0.154, 0.101, 0.119, 0.015)
  ball(clock, palette.bone, 0, 0.154, 0.105, 0.116, 0.116, 0.013)
  const dial = canvas(384, 384, (c) => {
    c.translate(192, 192)
    c.strokeStyle = c.fillStyle = '#351f14'
    c.textAlign = 'center'
    c.font = '30px Georgia'
    const hours = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    for (let i = 0; i < 60; i++) {
      if (i % 5 === 0) c.fillText(hours[i / 5], 0, -115)
      c.fillRect(-1.25, -184, 2.5, i % 5 === 0 ? 10 : 5)
      c.rotate(tau / 60)
    }
    for (const radius of [104, 109, 187]) {
      c.lineWidth = 1.8
      c.beginPath()
      c.arc(0, 0, radius, 0, tau)
      c.stroke()
    }
  })
  flat(
    clock,
    material('#d7bf92', { map: dial, transparent: true, depthWrite: false }),
    0,
    0.154,
    0.119,
    0.214,
    0.214,
  )
  ball(clock, gold, 0, 0.154, 0.13, 0.007, 0.007, 0.004, 12)
  rod(clock, black, [0, 0.154, 0.124], [-0.081, 0.212, 0.124], 0.005)
  rod(clock, black, [0, 0.154, 0.124], [0.048, 0.201, 0.124], 0.007)
  for (let i = 0; i < 12; i++)
    ball(
      clock,
      old,
      Math.sin((i * PI) / 6) * 0.092,
      0.154 + Math.cos((i * PI) / 6) * 0.092,
      0.118,
      0.005,
      0.005,
      0.004,
      8,
    )
  painting(group(place, 0, 0, 0.115), palette, 0, 2.28, 1.31, 0.97, 'met436535.jpg')
}

function painting(wall, palette, x, y, w, h, file) {
  const { old, bright, dark, bone } = palette
  box(wall, dark, x, y, 0.052, w, h, 0.084)
  box(wall, bone, x, y, 0.098, w - 0.097, h - 0.097, 0.011)
  flat(wall, material('#fff7e0', { map: tex(file) }), x, y, 0.105, w - 0.174, h - 0.174)
  frame(wall, old, x, y, 0.087, w, h, 0.061)
  frame(wall, bright, x, y, 0.111, w - 0.065, h - 0.065, 0.013)
}

function sash(wall, palette, paper, velvet) {
  const { old, wood, dark, cross, gold } = palette
  const vista = tex('hills.jpg')
  vista.repeat.set(0.235, 0.39)
  vista.offset.set(0.382, 0.34)
  flat(
    wall,
    new T.MeshBasicMaterial({ map: vista, color: new T.Color(1.52, 1.76, 2.04) }),
    0,
    1.88,
    -0.18,
    2.08,
    2.39,
  )
  const glass = glaze('#92abbc', 0.63, 1972)
  glass.emissiveMap = glass.map
  glass.emissive.setHex(0xa5bcca)
  glass.emissiveIntensity = 0.63
  flat(wall, glass, 0, 1.92, -0.028, 1.76, 2.09)
  for (const s of [-1, 1]) box(wall, paper, s * 0.955, 2, -0.04, 0.22, 2.4, 0.075)
  box(wall, paper, 0, 3.06, -0.04, 2.08, 0.31, 0.075)
  for (let i = -2; i <= 2; i++)
    box(wall, dark, i * 0.419, 1.923, 0.022, i % 2 ? 0.035 : 0.073, 2.067, 0.062, 0.006)
  for (let i = -2; i <= 2; i++)
    box(wall, wood, 0, 1.923 + i * 0.497, 0.026, 1.75, i === 1 ? 0.049 : 0.031, 0.063, 0.006)
  frame(wall, cross, 0, 1.923, 0.048, 1.77, 2.086, 0.063)
  box(wall, cross, 0, 0.916, 0.083, 1.88, 0.068, 0.302, 0.012)
  rod(wall, old, [-1, 3.064, 0.14], [1, 3.064, 0.14], 0.025)
  for (const s of [-1, 1]) {
    ball(wall, gold, s, 3.064, 0.14, 0.049)
    const fold = (u, v) => {
      const b = Math.min(1, Math.pow(Math.abs(v - 0.435) * 1.74, 1.14))
      const ripple = Math.sin(tau * (u * 5.8 + 0.089 * Math.sin(v * 11)))
      return [
        s * (0.977 - u * (0.216 + 0.385 * b)),
        0.103 + v * 2.94 + (1 - v) * ripple * 0.012,
        0.207 + (0.048 + 0.046 * b) * ripple,
      ]
    }
    surface(wall, velvet, 55, 19, fold)
    wire(
      wall,
      old,
      Array.from({ length: 19 }, (_, i) => fold(1, i / 18)),
      0.008,
    )
    for (let i = 0; i < 3; i++)
      wire(
        wall,
        gold,
        [
          [s * 0.746, 1.453 - 0.018 * i, 0.191],
          [s * 0.785, 1.398 - 0.018 * i, 0.294],
          [s * 0.875, 1.377 - 0.018 * i, 0.311],
          [s * 1.008, 1.432, 0.2],
        ],
        0.009,
      )
    rod(wall, gold, [s * 0.854, 1.372, 0.3], [s * 0.889, 1.15, 0.299], 0.007)
    lathe(wall, old, s * 0.889, 1.046, 0.299, [
      [0.03, 0],
      [0.017, 0.067],
      [0.023, 0.083],
      [0.009, 0.11],
    ])
  }
  const valance = (u, v) => {
    const arc = Math.sin(PI * u)
    return [
      (u - 0.5) * 1.98,
      3.122 - v * (0.272 - 0.166 * arc + 0.018 * Math.cos(4 * PI * u)),
      0.253 + 0.057 * arc + 0.012 * Math.sin(44 * PI * u),
    ]
  }
  surface(wall, velvet, 112, 8, valance)
  for (const v of [0.82, 0.98])
    wire(
      wall,
      old,
      Array.from({ length: 94 }, (_, i) => valance(i / 93, v)),
      0.004,
      false,
      125,
    )
  const halo = new T.Sprite(bloom(0xe0f3ff, 0.65))
  halo.position.set(-0.12, 1.93, 0.286)
  halo.scale.set(3.7, 3.33, 1)
  wall.add(halo)
}

function doorway(wall, palette) {
  const { dark, cross, trim, old, gold, wood, green } = palette
  box(wall, wood, 0, 1.16, 0.084, 1.21, 2.32, 0.12)
  frame(wall, dark, 0, 1.19, 0.151, 1.299, 2.446, 0.106)
  frame(wall, trim, 0, 1.19, 0.193, 1.365, 2.483, 0.041)
  for (const [y, h] of [
    [0.508, 0.714],
    [1.616, 1.087],
  ]) {
    box(wall, green, 0, y, 0.16, 0.958, h, 0.04, 0.016)
    frame(wall, cross, 0, y, 0.196, 0.978, h + 0.02, 0.049)
    frame(wall, old, 0, y, 0.199, 0.902, h - 0.071, 0.012)
  }
  box(wall, dark, 0, 2.466, 0.125, 1.534, 0.109, 0.242, 0.021)
  box(wall, gold, 0, 2.443, 0.244, 1.51, 0.013, 0.012)
  const latch = group(wall, -0.554, 1.014, 0.196)
  box(latch, old, 0, 0, 0, 0.068, 0.263, 0.031, 0.014)
  for (const s of [-1, 1]) {
    ball(latch, old, 0, s * 0.133, 0.013, 0.026, 0.037, 0.009)
    ball(latch, gold, 0, s * 0.129, 0.022, 0.006, 0.006, 0.003, 12)
    box(latch, palette.black, 0, s * 0.129, 0.025, 0.007, 0.001, 0.0008).rotation.z = s * 0.52
  }
  frame(latch, gold, 0, 0, 0.016, 0.056, 0.242, 0.002)
  ring(latch, gold, 0, -0.048, 0.018, 0.023, 0.0028)
  ring(latch, old, 0, 0.052, 0.022, 0.033, 0.007)
  ring(latch, gold, 0, 0.052, 0.025, 0.034, 0.002)
  rod(latch, old, [0, 0.05, 0], [0, 0.05, 0.085], 0.026)
  ball(latch, old, 0, 0.05, 0.092, 0.047, 0.047, 0.039, 36)
  for (const z of [0.066, 0.09, 0.098]) ring(latch, gold, 0, 0.05, z, z < 0.07 ? 0.034 : 0.047, 0.0027)
  ring(latch, gold, 0, 0.05, 0.126, 0.024, 0.0018)
  ball(latch, palette.black, 0, -0.044, 0.017, 0.007, 0.007, 0.004)
  box(latch, palette.black, 0, -0.052, 0.019, 0.006, 0.018, 0.001)
}

function library(p, palette, side) {
  const { wood, old, dark, gold, cross } = palette
  const colors = [
    '#2f4235',
    '#613128',
    '#75482d',
    '#2b3531',
    '#6d5c37',
    '#4e2018',
    '#6a5119',
    '#513a25',
    '#663937',
    '#2c1d12',
    '#26372b',
  ].map((color) => {
    const skin = leather.clone()
    skin.color.set(color).multiplyScalar(1.93)
    return skin
  })
  const pick = (i) => colors[(i * 37 + 5 + 2 * side) % colors.length]
  box(p, dark, 0, 1.19, 0.05, 2.15, 2.37, 0.112)
  for (const s of [-1, 1]) box(p, cross, s * 1.043, 1.223, 0.153, 0.1, 2.45, 0.318, 0.011)
  box(p, wood, 0, 0.43, 0.193, 2.073, 0.855, 0.402)
  for (const s of [-1, 1]) {
    frame(p, dark, s * 0.494, 0.434, 0.401, 0.89, 0.701, 0.053)
    ball(p, old, s * 0.103, 0.452, 0.438, 0.024)
  }
  for (let j = 0; j <= 4; j++) {
    const y = 0.841 + 0.396 * j
    box(p, wood, 0, y, 0.22, 2.147, 0.048, 0.409, 0.007, 1)
    box(p, old, 0, y, 0.429, 2.132, 0.007, 0.007)
    if (j === 4) continue
    let edge = -0.979
    for (let i = 0; i < 42; i++) {
      if (i === [19, 6, 13, 3][j]) {
        if (edge + 0.399 > 0.977) break
        for (let k = 0; k < 3 + (j % 2); k++) {
          const pile = group(p, edge + 0.195, y + 0.059 + 0.069 * k, 0.268)
          pile.rotation.y = Math.sin(5 * j + 13 * k) * 0.086
          const cover = pick(2 * j + k)
          box(pile, palette.bone, 0, 0, 0, 0.317, 0.057, 0.205)
          for (const s of [-1, 1]) box(pile, cover, 0, s * 0.03, 0, 0.336, 0.007, 0.225)
          box(pile, cover, 0, 0, 0.104, 0.337, 0.067, 0.039, 0.012, 1)
          frame(pile, old, 0, 0, 0.123, 0.256, 0.033, 0.002)
        }
        edge += 0.402
      }
      const h = 0.197 + 0.129 * (Math.sin(19 * i + j * 8) + 1) * 0.5
      const w = 0.052 + Math.sin(13 * i + 33 * j) * 0.016
      const x = edge + w * 0.5,
        z = 0.269 + Math.sin(i * 41 - j * 3) * 0.019
      if (edge + w > 0.974) break
      edge += w + 0.003
      const book = pick(i * i + 7 * j + i * 3)
      box(p, book, x, y + 0.024 + h / 2, z, w, h, 0.238, 0.006, 1)
      for (const f of (i + j) % 4 ? [0.095, 0.137, 0.813, 0.895] : [0.17, 0.82])
        box(p, (i + j) % 3 ? old : gold, x, y + 0.024 + h * f, z + 0.119, w - 0.006, 0.003, 0.004)
      if (i % 4) box(p, dark, x, y + 0.024 + h * 0.66, z + 0.119, w * 0.87, h * 0.167, 0.003)
    }
  }
}

function post(p, wood, x, y, z, h, w) {
  lathe(
    p,
    wood,
    x,
    y,
    z,
    [
      [0, 0],
      [0.8, 0],
      [0.72, 0.06],
      [0.4, 0.11],
      [0.52, 0.26],
      [0.58, 0.46],
      [0.36, 0.58],
      [0.72, 0.61],
      [0.52, 0.69],
      [0.86, 0.72],
      [1, 0.84],
      [0.67, 0.92],
      [0.81, 1],
      [0, 1],
    ].map(([a, b]) => [a * w, b * h]),
    18,
  )
}

function seat(parent, palette, upholstery) {
  const { dark, old, gold } = palette
  const piping = material('#55291e', { roughness: 0.59 })
  box(parent, dark, 0, 0.287, 0, 0.839, 0.157, 0.796, 0.056)
  box(parent, upholstery, 0, 0.419, 0.071, 0.694, 0.181, 0.656, 0.083, 4)
  for (const s of [-1, 1]) {
    for (const z of [-0.278, 0.285]) post(parent, dark, s * 0.328, 0, z, 0.249, 0.062)
    box(parent, upholstery, s * 0.404, 0.507, 0, 0.136, 0.473, 0.78, 0.058, 3)
    box(parent, upholstery, s * 0.404, 0.709, 0.012, 0.182, 0.166, 0.805, 0.081, 4)
    for (let i = 0; i < 6; i++) ball(parent, old, s * 0.407, 0.4 + i * 0.048, 0.392, 0.007, 0.007, 0.007, 9)
    ring(parent, old, s * 0.405, 0.711, 0.41, 0.046, 0.005)
    ball(parent, gold, s * 0.405, 0.711, 0.415, 0.013)
    const arm = 0.404 * s
    const points = Array.from({ length: 28 }, (_, i) => {
      const theta = (tau * i) / 28
      return [arm + Math.cos(theta) * 0.087, 0.709 + Math.sin(theta) * 0.08, 0.358]
    })
    wire(parent, piping, points, 0.0042, true, 44, 6)
    for (const edge of [-1, 1])
      wire(
        parent,
        piping,
        [
          [arm + 0.091 * edge, 0.709, -0.287],
          [arm + 0.091 * edge, 0.709, 0.015],
          [arm + 0.091 * edge, 0.709, 0.33],
          [arm + 0.087 * edge, 0.709, 0.358],
        ],
        0.0038,
      )
  }
  for (const y of [0.379, 0.459]) {
    wire(
      parent,
      piping,
      [
        [-0.33, y, 0.356],
        [-0.296, y, 0.386],
        [-0.25, y, 0.394],
        [0, y, 0.394],
        [0.25, y, 0.394],
        [0.296, y, 0.386],
        [0.33, y, 0.356],
      ],
      0.004,
    )
  }
  const back = group(parent, 0, 0.386, -0.319)
  back.rotation.x = -0.11
  box(back, upholstery, 0, 0.366, 0, 0.833, 0.795, 0.183, 0.091, 5)
  function tuft(u, v) {
    const a = Math.abs(Math.sin(PI * (u * 4 + v * 2)))
    const b = Math.abs(Math.sin(PI * (u * 4 - v * 2)))
    const padded = Math.pow(a * b, 0.36) * 0.064
    const border = Math.min(1, u * 12, (1 - u) * 12, v * 9, (1 - v) * 9)
    return [(u - 0.5) * 0.807, 0.068 + v * 0.634, 0.089 + border * padded]
  }
  const face = upholstery.clone()
  face.vertexColors = true
  const cushion = surface(back, face, 88, 68, tuft)
  const tint = []
  const positions = cushion.geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const depth = T.MathUtils.smoothstep(positions.getZ(i), 0.089, 0.15)
    const shade = 0.52 + 0.61 * depth
    tint.push(shade, shade, shade)
  }
  cushion.geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  wire(
    back,
    piping,
    [
      [-0.386, 0.652, 0.069],
      [-0.347, 0.699, 0.091],
      [-0.27, 0.702, 0.092],
      [0, 0.702, 0.092],
      [0.27, 0.702, 0.092],
      [0.347, 0.699, 0.091],
      [0.386, 0.652, 0.069],
    ],
    0.004,
  )
  for (let i = 0; i < 4; i++)
    for (let j = 1; j < 4; j++) {
      const u = (i + (j % 2) * 0.5) / 4
      if (u === 0) continue
      const [x, y, z] = tuft(u, j / 4)
      ball(back, old, x, y, z + 0.015, 0.014, 0.014, 0.011, 10)
    }
  for (let i = 0; i < 20; i++) ball(parent, old, (i - 9.5) * 0.037, 0.336, 0.397, 0.005, 0.005, 0.005, 8)
  shadow(parent, 0, 0.02, 0.03, 1.55, 1.36)
}

function readingLamp(base, palette) {
  const { old, gold, bone } = palette
  lathe(base, old, 0, 0, 0, [
    [0, 0],
    [0.106, 0],
    [0.109, 0.012],
    [0.096, 0.019],
    [0.083, 0.021],
    [0.068, 0.044],
    [0.031, 0.055],
    [0.022, 0.077],
    [0.015, 0.106],
    [0.011, 0.348],
    [0.034, 0.37],
    [0.023, 0.392],
  ])
  for (const y of [0.09, 0.323]) ball(base, gold, 0, y, 0, 0.029, 0.034, 0.029)
  const fabric = canvas(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    for (const [y, color] of [
      [0, '#684022'],
      [0.06, '#be8d59'],
      [0.36, '#fff3d5'],
      [0.69, '#ffdfa7'],
      [0.92, '#da995d'],
      [1, '#8a552c'],
    ])
      g.addColorStop(y, color)
    c.fillStyle = g
    c.fillRect(0, 0, 512, 256)
    for (let x = 0; x < 512; x++) {
      c.fillStyle = 'rgba(62,25,5,' + (0.124 + 0.091 * Math.cos((x * PI) / 8)) + ')'
      c.fillRect(x, 0, 1, 256)
    }
  })
  const linen = material('#d8c0a1', {
    emissive: 0xffb25f,
    emissiveIntensity: 1.31,
    emissiveMap: fabric,
    map: fabric,
    side: T.DoubleSide,
  })
  const shape = (u, v) => {
    const a = u * tau
    const r = 0.164 - 0.074 * v + 0.005 * Math.cos(32 * a)
    return [Math.sin(a) * r, 0.385 + 0.193 * v, Math.cos(a) * r]
  }
  surface(base, linen, 128, 2, shape)
  for (const v of [0, 1])
    ring(base, old, 0, 0.385 + 0.193 * v, 0, 0.164 - 0.074 * v, 0.005, 64).rotation.x = PI / 2
  rod(base, old, [0, 0.37, 0], [0, 0.606, 0], 0.007)
  ball(base, gold, 0, 0.618, 0, 0.015, 0.024, 0.015)
  wire(
    base,
    old,
    [
      [0, 0.57, 0],
      [0.055, 0.559, 0.053],
      [0.093, 0.469, 0.074],
      [0.098, 0.276, 0.088],
    ],
    0.0013,
  )
  ball(base, bone, 0.098, 0.268, 0.088, 0.007, 0.014, 0.007)
  const light = new T.PointLight(0xffce95, 0.63, 1.7)
  light.position.set(0.057, 0.378, 0.082)
  const haze = new T.Sprite(bloom(0xffb758, 0.27))
  haze.position.set(0.061, 0.47, 0.116)
  haze.scale.setScalar(0.86)
  base.add(light, haze)
  shadow(base, 0, 0.003, 0, 0.365, 0.35)
}

function atlas(p, palette) {
  const { old, bone } = palette
  const merlot = leather.clone(),
    moss = leather.clone()
  merlot.color.set('#7a372c')
  moss.color.set('#355039')
  for (let i = 0; i < 3; i++) {
    const volume = group(p, 0, 0.067 + i * 0.134, 0)
    volume.rotation.y = [0.098, -0.054, 0.036][i]
    const m = i === 1 ? merlot : moss
    const w = [0.617, 0.596, 0.555][i]
    box(volume, bone, 0, 0, 0, w - 0.03, 0.11, 0.31, 0.008)
    for (const s of [-1, 1]) {
      box(volume, m, 0, s * 0.058, 0, w, 0.018, 0.336, 0.005)
      for (const k of [0, 1]) box(volume, old, s * (w / 2 - 0.025 - k * 0.018), 0, 0.192, 0.007, 0.102, 0.006)
    }
    box(volume, m, 0, 0, 0.163, w, 0.132, 0.059, 0.024)
    if (i === 2) flat(volume, plaque('A T L A S', 512, 124, '#17362a', '#ffdd8a'), 0, 0, 0.194, 0.39, 0.097)
    else {
      for (const t of [0.156, 0.168]) frame(volume, old, 0, 0, 0.194, w - t, 0.063 - (t - 0.156), 0.002)
      for (const s of [-1, 0, 1]) {
        const rosette = group(volume, s * (w * 0.5 - 0.118), 0, 0.195)
        for (const a of [0, 1, 2, 3]) {
          const f = (a * PI) / 2
          ball(rosette, old, 0.011 * Math.sin(f), 0.011 * Math.cos(f), 0, 0.004, 0.008, 0.001, 10).rotation.z =
            -f
        }
        ring(rosette, old, 0, 0, 0, 0.021, 0.001, 18)
      }
    }
  }
}

function desk(table, palette) {
  const { wood, old, gold, cross, burl, dark } = palette
  box(table, dark, 0, -0.166, 0, 1.594, 0.17, 0.756, 0.017)
  box(table, cross, 0, -0.068, 0, 1.779, 0.063, 0.918, 0.018)
  box(table, gold, 0, -0.039, 0, 1.759, 0.009, 0.932, 0.003)
  box(table, burl, 0, -0.019, 0, 1.802, 0.038, 0.953, 0.012)
  for (const s of [-1, 1]) {
    for (const z of [-0.325, 0.325]) post(table, wood, 0.725 * s, -0.812, z, 0.592, 0.071)
    box(table, wood, s * 0.394, -0.165, 0.393, 0.769, 0.138, 0.037, 0.012)
    frame(table, dark, s * 0.394, -0.165, 0.412, 0.724, 0.106, 0.011)
    ball(table, old, s * 0.394, -0.165, 0.431, 0.028, 0.028, 0.024)
  }
  const hide = leather.clone()
  hide.color.set('#364438')
  box(table, hide, 0, 0.004, 0, 1.534, 0.008, 0.756, 0.003)
  const inlay = group(table, 0, 0.008, 0)
  inlay.rotation.x = -PI / 2
  for (const k of [0.023, 0.041]) frame(inlay, old, 0, 0, 0, 1.534 - k, 0.756 - k, 0.002)
  readingLamp(group(table, -0.605, 0.009, -0.179), palette)
  const parcel = group(table, 0.504, 0.012, 0.085)
  parcel.rotation.y = -0.256
  shadow(parcel, 0, 0, 0, 0.526, 0.41)
  const paper = material('#d9b991', { map: tex('Paper001_2K-JPG_Color.jpg'), side: T.DoubleSide })
  for (let i = 0; i < 3; i++)
    box(parcel, paper, 0, i * 0.001, 0, 0.229, 0.001, 0.319).rotation.y = 0.103 * (i - 1)
  const writing = canvas(980, 1365, (c) => {
    letterhead(c)
    penLine(c, '14 October 1894', 622, 255, 51, 272, 0.6)
    penLine(c, 'Dear Mr Hawthorne,', 89, 342, 61, 769, 0.81)
    penLine(c, 'Yours sincerely,', 487, 1112, 58, 388, 1.19)
    penLine(c, 'A. R.', 694, 1211, 81, 179, 1.36)
  })
  const stationery = group(parcel, 0, 0.00272, 0)
  stationery.rotation.y = 0.103
  const ink = material('#967a6b', { map: writing, transparent: true, depthWrite: false })
  flat(stationery, ink, 0, 0, 0, 0.229, 0.319).rotation.x = -PI / 2
  box(parcel, paper, 0, 0.005, 0, 0.218, 0.004, 0.126, 0.001)
  for (const s of [-1, 1]) rod(parcel, old, [s * 0.108, 0.007, -0.061], [0, 0.007, 0.023], 0.00065)
  const seal = group(parcel, 0, 0.003, 0.023)
  seal.rotation.x = -PI / 2
  waxSeal(group(seal, 0, 0.132, 0.00283), group(seal, 0, -0.003, 0))
  const { pen } = fountain()
  const patch = pen.userData.contact
  table.add(pen, patch)
  pen.position.set(-0.479, 0.017, 0.177)
  pen.rotation.y = -0.32
  patch.position.set(-0.479, 0.0082, 0.177)
  patch.rotation.y = pen.rotation.y
  shadow(table, 0, -0.791, 0, 2.79, 1.67)
}

function sunbeams(scene) {
  const geometry = new T.BufferGeometry()
  const dots = []
  for (let i = 0; i < 210; i++) {
    const depth = Math.random()
    dots.push(
      1.35 + 1.43 * Math.random() - depth * 2.84,
      1.46 + 1.37 * Math.random() - depth * 1.79,
      -1.8 + depth * 3.54,
    )
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
  const time = { value: 0 }
  const specks = new T.Points(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { time },
      vertexShader: `
      uniform float time;
      varying float opacity;
      void main(){
        float phase = position.x*83.0 + position.y*49.0;
        vec3 p=position+vec3(sin(phase+time*0.36),cos(phase+time*0.43),sin(phase-time*0.21))*0.083;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        opacity = smoothstep(0.15, 0.94, sin(phase+time*0.73))*0.58;
        gl_PointSize=clamp(5.0/-mv.z, 1.25, 3.5);
        gl_Position=projectionMatrix * mv;
      }
    `,
      fragmentShader: `
      varying float opacity;
      void main(){
        float r = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(1.,0.88,0.56,opacity*(1.0-smoothstep(0.1,0.5,r)));
      }
    `,
    }),
  )
  scene.add(specks)
  const light = new T.MeshBasicMaterial({
    map: canvas(192, 128, (c) => {
      const g = c.createLinearGradient(0, 0, 192, 0)
      g.addColorStop(0, '#ffe6aa00')
      g.addColorStop(0.19, '#ffdfa4')
      g.addColorStop(0.67, '#ffdfa49a')
      g.addColorStop(1, '#ffdfa400')
      c.fillStyle = g
      c.fillRect(0, 0, 192, 128)
      c.globalCompositeOperation = 'destination-in'
      const depth = c.createLinearGradient(0, 0, 0, 128)
      depth.addColorStop(0, '#fff0')
      depth.addColorStop(0.12, '#fff')
      depth.addColorStop(1, '#fff0')
      c.fillStyle = depth
      c.fillRect(0, 0, 192, 128)
    }),
    transparent: true,
    opacity: 0.089,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  for (const y of [1.22, 1.71, 2.21, 2.71]) {
    const ray = surface(scene, light, 2, 1, (u, v) => [
      1.23 + 1.75 * u - (1 - v) * 2.92,
      y - (1 - v) * 2.15,
      -1.94 + (1 - v) * 3.88,
    ])
    ray.castShadow = false
  }
  return {
    update(t) {
      time.value = t
    },
    dispose() {
      geometry.dispose()
    },
  }
}

export function parlour(room) {
  const { scene, palette } = room
  const { wood, dark, cross } = palette
  const roomShell = group(scene)
  const paper = damask()
  const longPaper = paper.clone()
  longPaper.map = paper.map.clone()
  longPaper.map.repeat.x = 8.02
  const velvet = material('#6d2220', { side: T.DoubleSide, roughness: 0.92 })
  const floor = tex('wood_floor_worn_diff_2k.jpg')
  floor.repeat.set(2.4, 2.4)
  box(roomShell, material('#ac8969', { map: floor }), 0, -0.05, 0.74, 6.25, 0.1, 5.71)
  box(roomShell, material('#c4af8b'), 0, 3.413, 0.74, 6.25, 0.1, 5.71)
  for (const s of [-1, 1]) {
    const wall = group(roomShell, s * 3.12, 0, 0.74)
    wall.rotation.y = (-s * PI) / 2
    panel(wall, 5.7, palette, longPaper)
    library(group(wall, -s * 0.25, 0, 0.058), palette, s)
    painting(wall, palette, -1.957, 1.953, 0.947, 1.17, 'met436528.jpg')
    box(roomShell, cross, s * 1.193, 3.315, 0.74, 0.143, 0.14, 5.69, 0.017)
    box(roomShell, dark, 0, 3.293, 0.74 + s * 1.081, 6.24, 0.185, 0.174, 0.014)
  }
  const rear = group(roomShell, 0, 0, 3.59)
  rear.rotation.y = PI
  panel(rear, 6.25, palette, longPaper)
  painting(rear, palette, 0, 1.997, 1.42, 1, 'met436535.jpg')
  const end = group(roomShell, 0, 0, -2.104)
  panel(end, 2.08, palette, paper)
  doorway(end, palette)
  const fire = group(scene, -2.08, 0, -2.104)
  panel(fire, 2.08, palette, paper)
  hearth(fire, palette, paper)
  const window = group(scene, 2.08, 0, -2.104)
  panel(window, 2.08, palette, paper, true)
  sash(window, palette, paper, velvet)
  const carpet = material('#e6b6a7', { map: tex('blake-rug.jpg') })
  carpet.map.repeat.set(0.865, 0.974)
  carpet.map.offset.set(0.061, 0.014)
  box(roomShell, carpet, 0, 0.007, 0.912, 3.96, 0.014, 3.526, 0.006)
  const upholstery = leather.clone()
  upholstery.color.set('#91493b')
  for (const s of [-1, 1]) {
    const chair = group(roomShell, s * 1.764, 0.014, 0.12)
    chair.rotation.y = -s * 0.765
    seat(chair, palette, upholstery)
  }
  const stand = group(roomShell, 0.821, 0.013, -0.681)
  box(stand, wood, 0, 0.658, 0, 0.764, 0.049, 0.472, 0.008)
  for (const x of [-0.308, 0.308]) for (const z of [-0.166, 0.166]) post(stand, dark, x, 0, z, 0.645, 0.042)
  shadow(stand, 0, 0.012, 0, 1.08, 0.832)
  const books = group(stand, 0, 0.683, 0)
  atlas(books, palette)
  const table = group(roomShell, 0, 0.812, 1.201)
  desk(table, palette)
  scene.fog = new T.FogExp2(0xaa8e74, 0.069)
  scene.background = new T.Color(0x382a21)
  const sun = new T.DirectionalLight(0xfff3df, 3.97)
  sun.position.set(2.42, 2.888, -2.754)
  sun.target.position.set(-0.184, 0.613, 1.08)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -3.29, right: 3.29, top: 2.89, bottom: -2.89, near: 0.24, far: 9 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.bias = -0.00018
  sun.shadow.normalBias = 0.003
  sun.shadow.radius = 5
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  const ambient = new T.HemisphereLight(0xffe9d4, 0xcaa484, 1.27)
  const fill = new T.PointLight(0xc5ddf2, 3.34, 6)
  fill.position.set(1.881, 2.219, -1.091)
  const warm = new T.PointLight(0xffc892, 1.97, 3.84)
  warm.position.set(-1.921, 1.9, -0.331)
  const bounce = new T.PointLight(0xffd098, 0.94, 2.9)
  bounce.position.set(0.19, 1.79, 1.976)
  scene.add(sun, sun.target, ambient, fill, warm, bounce)
  roomShell.add(window, fire)
  const finishes = new Map()
  roomShell.traverse((mesh) => {
    if (!mesh.material?.isMeshStandardMaterial) return
    if (!finishes.has(mesh.material)) finishes.set(mesh.material, mesh.material.clone())
    mesh.material = finishes.get(mesh.material)
    if (mesh.material.map === leather.map) mesh.material.userData.hide = true
  })
  const layout = createLightAtlas('study')
  layout.prepare(roomShell)
  combine(roomShell)
  void layout.apply(roomShell)
  return { sun, dust: sunbeams(scene), releaseLight: parlourLight(scene, roomShell) }
}
