import * as T from 'three'
import { ball, cylinder, group, lathe, PI, rod, surface, wire, combine } from '../../engine/geometry/kit'
import { decode } from '../../engine/decode'
import shape from './passenger.bin?url&inline'

const { sin, cos, abs } = Math

export function likeness() {
  const bytes = decode(shape).buffer
  const [vertices, count] = new Uint16Array(bytes, 0, 2)
  const geometry = new T.BufferGeometry()
  const index = 4 + vertices * 12,
    normal = index + count * 2
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(bytes, 4, vertices * 3), 3))
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes, index, count), 1))
  geometry.setAttribute('normal', new T.BufferAttribute(new Int8Array(bytes, normal, vertices * 3), 3, true))
  geometry.setAttribute(
    'color',
    new T.BufferAttribute(new Uint8Array(bytes, normal + vertices * 3, vertices * 3), 3, true),
  )
  return geometry
}

export function portrait(root, index, dress, coat, geometry, hair, dark, band, brass) {
  const face = group(root, 0, 1.619, 0.021)
  face.scale.set(
    0.001 * (dress ? 0.904 : 1 + 0.067 * cos(index)),
    0.001 * (dress ? 0.954 : 1),
    0.001 * (dress ? 0.915 : 1),
  )
  const model = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      vertexColors: true,
      color: dress ? '#ffe3d6' : index % 2 ? '#cdafa0' : '#efdacf',
      roughness: 0.78,
      side: T.DoubleSide,
    }),
  )
  model.position.set(0, -147, -2)
  face.add(model)
  const details = group(face)
  const features = dark.clone()
  features.color.set(index === 3 ? '#3e2e20' : '#201815')
  features.side = T.DoubleSide
  for (const s of [-1, 1]) {
    ball(details, features, s * 30, -3, 73, 12.8, 3.2, 2.6, 9).rotation.y = s * 0.21
    ball(details, hair, s * 70, 18, -18, 17, 42, 40, 10)
    if (dress) {
      ball(details, brass, s * 79, -36, 0, 5.1, 9, 5, 7)
      for (let i = 0; i < 4; i++)
        ball(details, hair, s * (65 - 5 * i), 39 - i * 4, 15 - i * 29, 23, 39, 37, 8).rotation.z = -s * 0.43
    } else if (index % 3 !== 1) {
      wire(
        details,
        hair,
        [
          [s * 1, -43, 98],
          [s * 14, -46, 94],
          [s * 24, -47, 87],
          [s * 34, -49 + index, 84],
          [s * 38, -47 + index, 85],
        ],
        index === 0 ? 6.7 : 4.6,
        false,
        9,
        5,
      )
      if (index === 0 || index === 7)
        wire(
          details,
          hair,
          [
            [s * 67, -17, 13],
            [s * 64, -46, 28],
            [s * 48, -77, 45],
            [s * 28, -94, 57],
            [0, -101, 64],
          ],
          16,
          false,
          9,
          6,
        )
    }
  }
  if (dress) {
    const bun = group(details, 0, -12, -105)
    for (let i = 0; i < 6; i++) ball(bun, hair, 26 * sin(i * 1.047), 23 * cos(i * 1.047), -7, 27, 24, 33, 8)
    for (let s of [-1, 1]) rod(bun, brass, [-52 * s, -23, 2], [64 * s, 33, 1], 1.8, 5)
  }
  const hat = group(details, 0, 54, -11)
  hat.rotation.set(0.06 + 0.087 * sin(index), 0, dress ? 0.17 * cos(index * 2.5) : 0.061 * sin(index))
  const wide = dress ? (index === 2 ? 131 : 169) : roundedHat(index) ? 121 : 139
  const felt = (dress && index !== 1 ? coat : dark).clone()
  felt.side = T.DoubleSide
  const rim = (a, v) => [
    (89 + (wide - 89) * v) * sin(a),
    v * v * ((dress ? 11 : 16) * sin(a) ** 4 - 6) + (dress ? 7 * v * sin(a * 2) : 0),
    (104 + (wide - 86) * v) * cos(a),
  ]
  surface(hat, felt, 32, 4, (u, v) => rim(u * PI * 2, v))
  wire(
    hat,
    band,
    Array.from({ length: 24 }, (_, i) => rim((i * PI) / 12, 1)),
    2.1,
    true,
    32,
    5,
  )
  const profile =
    roundedHat(index) || dress
      ? [
          [88, 0],
          [90, 55],
          [83, 74],
          [64, 89],
          [34, 98],
          [0, 98],
        ]
      : [
          [89, 0],
          [87, 55],
          [92, 107],
          [95, 128],
          [90, 133],
          [0, 133],
        ]
  lathe(hat, felt, 0, 0, 0, profile, 27).scale.z = 1.172
  cylinder(hat, dress ? band : coat, 0, 23, 0, 91, 31, 92, 24).scale.z = 1.174
  if (dress) {
    for (let j = 0; j < 2; j++) {
      const feather = group(hat, 88 + j * 10, 25, 21)
      feather.rotation.z = -0.35 - j * 0.71
      const h = (j ? 80 : 129) * (index === 1 ? 1 : 0.72)
      surface(feather, j ? features : felt, 6, 28, (u, v) => [
        (u - 0.5) * 37 * sin(v * PI) ** 0.66 * (1 + 0.16 * sin(v * 98)) + 22 * v * v,
        v * h,
        11 * cos(v * 4) - 6 * abs(u - 0.5),
      ])
      wire(
        feather,
        brass,
        [
          [0, 0, 11],
          [6, h * 0.5, -4],
          [21, h, -7],
        ],
        1,
        false,
        8,
        4,
      )
    }
    for (let i = 0; i < 9; i++)
      ball(hat, band, 99 + 13 * sin(i * 0.698), 28 + 15 * cos(i * 0.698), 35, 11, 12, 13, 7)
    ball(hat, brass, 109, 27, 45, 8, 9, 7, 7)
  }
  combine(details)
  const tilt = dress ? -0.062 : 0.062
  return (t) => {
    face.rotation.set(
      tilt + 0.032 * sin(t * 1.86 + index) + 0.041 * cos(index * 4),
      0.23 * cos(index * 5) + 0.118 * sin(t * 0.81 + index) + 0.063 * cos(t * 1.46 + index * 3),
      0.04 * sin(index + t * 0.74),
    )
  }
}
function roundedHat(index) {
  return index === 3 || index === 4 || index === 6
}
export function tailoring(torso, coat, band, brass, dress) {
  cylinder(torso, band, 0, 1.461, 0.008, 0.093, 0.088, 0.12, 14)
  const line = dress ? 0.131 : 0.157
  for (const s of [-1, 1]) {
    wire(
      torso,
      band,
      [
        [s * 0.074, 1.482, 0.078],
        [s * 0.135, 1.401, 0.119],
        [s * 0.104, 1.375, 0.138],
        [s * 0.022, 1.24, line],
      ],
      0.026,
      false,
      7,
      6,
    )
    wire(
      torso,
      coat,
      [
        [s * 0.09, 1.461, 0.083],
        [s * 0.12, 1.39, 0.134],
        [s * 0.012, 1.245, line + 0.014],
      ],
      0.012,
      false,
      5,
      5,
    )
    ball(torso, coat, s * 0.179, 1.347, 0, 0.071, 0.077, 0.081, 9)
    for (let j = 0; j < 4; j++) {
      ball(
        torso,
        brass,
        s * (dress ? 0.022 : 0.052),
        1.307 - j * 0.075,
        line - 0.009 * j,
        0.008,
        0.008,
        0.006,
        6,
      )
    }
  }
  if (dress) {
    ball(torso, brass, 0, 1.431, 0.128, 0.016, 0.021, 0.011, 8)
    cylinder(torso, band, 0, 1.076, 0, 0.143, 0.051, 0.146, 18).scale.z = 0.844
    surface(torso, coat, 42, 4, (u, v) => {
      const a = PI * 2 * u,
        r = 0.318 - 0.183 * v + 0.021 * (1 - v) * Math.cos(a * 14 + v * 2)
      return [Math.sin(a) * r, 0.059 + v + Math.sin(a * 5) * 0.011, Math.cos(a) * r * 0.94]
    })
  } else {
    wire(
      torso,
      band,
      [
        [0, 0.51, 0.17],
        [0, 0.876, 0.156],
        [0, 1.06, 0.136],
        [0, 1.238, 0.164],
      ],
      0.007,
      false,
      10,
      5,
    )
  }
}

export function parasol(arm, dark, brass) {
  const p = group(arm, 0.071, -0.568, 0.089)
  p.rotation.y = 0.3
  wire(
    p,
    brass,
    [
      [0, -0.046, 0],
      [0, 0.014, 0.025],
      [0, 0.024, 0.078],
      [0, 0.008, 0.101],
      [0, -0.044, 0.123],
    ],
    0.01,
    false,
    10,
    6,
  )
  rod(p, dark, [0, 0.016, 0.112], [0, -0.745, 0.151], 0.009, 7)
  lathe(
    p,
    dark,
    0,
    -0.046,
    0.111,
    [
      [0.006, -0.641],
      [0.013, -0.583],
      [0.047, -0.259],
      [0.071, -0.066],
      [0.069, -0.003],
      [0.002, 0],
    ],
    9,
  ).rotation.x = -0.061
  cylinder(p, brass, 0, -0.247, 0.127, 0.056, 0.031, 0.052, 10)
}
