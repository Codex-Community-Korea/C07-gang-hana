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

  const positions = geometry.attributes.position
  for (let i = 0; i < vertices; i++) {
    const k = 1 - T.MathUtils.smoothstep(positions.getY(i), 0, 48)
    positions.setZ(i, positions.getZ(i) * (1 - 0.32 * k))
    positions.setX(i, positions.getX(i) * (1 - 0.13 * k))
  }
  const soft = geometry.clone()
  const { position: p, color: c } = soft.attributes
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const jaw = 1 - T.MathUtils.smoothstep(y, 55, 135)
    p.setXYZ(
      i,
      x * (1 - 0.16 * jaw),
      y + jaw * 6,
      z * (1 - 0.071 * jaw) - T.MathUtils.smoothstep(z, 93, 112) * 5,
    )
    const blush = Math.exp(-((y - 101) ** 2 + (abs(x) - 41) ** 2) / 290)
    const lip = Math.exp(-((y - 85) ** 2 / 21 + (x * x) / 310))
    if (z > 53)
      c.setXYZ(
        i,
        c.getX(i) * 1.18 + 0.16 * blush,
        c.getY(i) * 1.09 * (1 - 0.65 * lip),
        c.getZ(i) * 1.11 * (1 - 0.28 * lip),
      )
  }
  return [geometry, soft]
}

export function packClothes(group, trim) {
  group.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshPhongMaterial) return
    const { r, g, b } = o.material.color
    const colors = new Float32Array(o.geometry.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = r
      colors[i + 1] = g
      colors[i + 2] = b
    }
    o.geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    o.material = trim
  })
  combine(group, [trim])
}

export function portrait(root, index, dress, coat, geometry, hair, dark, band, brass, trim) {
  const face = group(root, 0, 1.619, 0.021)
  face.scale.set(
    0.001 * (dress ? 0.893 : 1 + 0.067 * cos(index)),
    0.001 * (dress ? 0.935 : 1),
    0.001 * (dress ? 0.915 : 1),
  )
  const model = new T.Mesh(
    geometry[+dress],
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
  packClothes(details, trim)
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
function cloth(p, m, rows, n = 22, fold = 0.004) {
  const g = surface(p, m, n, rows.length - 1, (u, v) => {
    const a = u * PI * 2
    const [y, r, d, z = 0, x = 0, lean = 0, flare = 1] = rows[Math.round(v * (rows.length - 1))]
    const drape = fold * (sin(a * 7 + v * 0.72) + cos(a * 11 - v * 1.6) * 0.47) * flare
    return [x + sin(a) * (r + drape), y + cos(a) * lean, z + cos(a) * (d + drape)]
  })
  const normals = g.geometry.attributes.normal
  for (let i = 0; i < normals.count; i += n + 1) {
    const k = i + n
    const x = (normals.getX(i) + normals.getX(k)) * 0.5
    const z = (normals.getZ(i) + normals.getZ(k)) * 0.5
    for (const j of [i, k]) normals.setXYZ(j, x, normals.getY(i), z)
  }
}

export function tailoring(torso, coat, band, brass, dress, index, linen) {
  const facing = band.clone()
  if (index === 2) facing.color.set('#5c483b')
  if (index === 8) facing.color.set('#472831')
  facing.side = T.DoubleSide
  const collar = group(torso, 0, 1.47, 0)
  cylinder(collar, linen, 0, 0.016, 0.009, 0.068, 0.079, 0.081, 22)
  const length = index === 3 ? 0.63 : index === 7 ? 0.7 : 0.518
  const hem = dress ? 0.067 : length
  const profile = dress
    ? [
        [hem, 0.326, 0.344, -0.05, 0, 0.013, 4],
        [0.096, 0.323, 0.336, -0.048, 0, 0.013, 4],
        [0.157, 0.302, 0.322, -0.046, 0, 0.014, 3.6],
        [0.43, 0.246, 0.278, -0.04, 0, 0.01, 2.2],
        [0.8, 0.193, 0.222, -0.044, 0, 0, 1.25],
        [0.93, 0.17, 0.171, -0.014],
        [1.073, 0.13, 0.113],
        [1.135, 0.138, 0.12],
        [1.245, 0.163, 0.148, 0.005],
        [1.327, 0.176, 0.142, 0.01],
        [1.392, 0.186, 0.113],
        [1.43, 0.153, 0.086],
        [1.476, 0.078, 0.079],
      ]
    : [
        [hem, 0.224, 0.169, -0.019, 0, 0.008, 2.4],
        [hem + 0.035, 0.218, 0.164, -0.018, 0, 0.008, 2],
        [0.809, 0.197, 0.158, -0.009],
        [0.979, 0.18, 0.139],
        [1.056, 0.173, 0.133],
        [1.103, 0.179, 0.14],
        [1.248, 0.198, 0.151, 0.002],
        [1.358, 0.224, 0.15],
        [1.401, 0.219, 0.127],
        [1.435, 0.186, 0.099],
        [1.48, 0.085, 0.079],
      ]
  cloth(torso, coat, profile, dress ? 56 : 32, dress ? 0.0054 : 0.0033)
  if (dress) {
    cloth(
      torso,
      band,
      profile.slice(0, 2).map(([y, w, d, ...rest]) => [y + 0.018, w + 0.005, d + 0.005, ...rest]),
      56,
      0.0054,
    )
    cloth(
      torso,
      band,
      [
        [1.048, 0.143, 0.124],
        [1.08, 0.141, 0.121],
        [1.103, 0.144, 0.127],
      ],
      28,
      0.002,
    )
    const cape = group(torso, 0, 1.448, 0)
    const edge = (a, v) => [
      (0.081 + 0.248 * v ** 0.73) * sin(a),
      0.054 - (index === 2 ? 0.305 : 0.243) * v ** 2.37 - 0.034 * v * cos(a) + 0.006 * cos(12 * a) * v,
      (0.084 + 0.121 * v) * cos(a) + 0.01 * sin(9 * a) * v,
    ]
    surface(cape, facing, 42, 8, (u, v) => edge(2 * PI * u, 1 - v))
    for (const v of [0.93, 1])
      wire(
        cape,
        v === 1 ? coat : brass,
        Array.from({ length: 42 }, (_, i) => edge((i * PI) / 21, v)),
        v === 1 ? 0.005 : 0.0018,
        true,
        52,
        5,
      )
    for (let i = 0; i < 3; i++)
      ball(cape, brass, 0, 0.002 - 0.054 * i, 0.153 + i * 0.024, 0.009, 0.009, 0.005, 8)
    ball(cape, brass, 0, 0.048, 0.092, 0.019, 0.022, 0.008, 10)
    ball(cape, coat, 0, 0.048, 0.1, 0.013, 0.015, 0.005, 9)
  } else {
    for (const s of [-1, 1]) {
      const lapel = [
        [0.015, 1.184, 0.161, 0.005],
        [0.053, 1.284, 0.155, 0.033],
        [0.109, 1.378, 0.129, 0.041],
        [0.091, 1.39, 0.133, 0.022],
        [0.106, 1.4, 0.117, 0.04],
        [0.079, 1.474, 0.079, 0.019],
      ]
      surface(torso, facing, 4, 5, (u, v) => {
        const [x, y, z, r] = lapel[Math.round(v * 5)]
        const dx = (2 * u - 1) * r
        return [s * (x + dx), y + dx * 0.38, z - dx * 0.41 + 0.007 * sin(u * PI)]
      })
      wire(
        torso,
        coat,
        lapel.map(([x, y, z, r]) => [s * (x + r), y + r * 0.38, z - r * 0.41]),
        0.0028,
        false,
        14,
        5,
      )
      wire(
        torso,
        facing,
        [
          [s * 0.088, 1.005, 0.129],
          [s * 0.132, 0.975, 0.111],
          [s * 0.171, 0.954, 0.065],
        ],
        0.008,
        false,
        7,
        5,
      )
      for (let k = 0; k < 4; k++)
        ball(torso, brass, s * 0.046, 1.229 - k * 0.074, [0.151, 0.143, 0.136, 0.14][k], 0.008, 0.008, 0.005, 8)
    }
    surface(torso, linen, 8, 8, (u, v) => [
      (u - 0.5) * v * 0.147,
      1.212 + 0.258 * v,
      0.157 - 0.074 * v ** 4 - 0.025 * (2 * u - 1) ** 2 * v,
    ])
    ball(torso, facing, 0, 1.395, 0.141, 0.035, 0.039, 0.016, 10)
    ball(torso, facing, 0, 1.317, 0.161, 0.029, 0.079, 0.01, 8)
    ball(torso, brass, 0, 1.388, 0.156, 0.008, 0.008, 0.004, 8)
    wire(
      torso,
      facing,
      [
        [0, hem, 0.155],
        [0, 0.82, 0.155],
        [0, 1.064, 0.139],
        [0, 1.208, 0.156],
      ],
      0.004,
      false,
      12,
      5,
    )
    wire(
      torso,
      facing,
      [
        [0, hem, -0.194],
        [0, 0.845, -0.17],
        [0, 1.081, -0.14],
        [0, 1.396, -0.138],
      ],
      0.003,
      false,
      14,
      4,
    )
  }
}

export function sleeve(arm, s, coat, dark, brass, pose, linen) {
  const bend = pose ? 1 : 0
  const hand = [pose ? s * -0.083 : s * 0.067, pose ? -0.168 : -0.581, pose ? 0.316 : 0.092]
  const wrist = pose ? [s * -0.034, -0.191, 0.275] : [s * 0.067, -0.532, 0.073]
  const elbow = pose ? [s * 0.082, -0.28, 0.111] : [s * 0.051, -0.308, -0.025]
  const along = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
  const row = ([x, y, z], r, lean = 0) => [y, r, r * Math.sqrt(1 - lean * lean), z, x, r * lean]
  cloth(
    arm,
    coat,
    [
      row(wrist, 0.053, bend * 0.92),
      row(along(wrist, elbow, 0.12), 0.054, bend * 0.92),
      row(along(wrist, elbow, 0.58), 0.061, bend * 0.84),
      row(along(wrist, elbow, 0.84), 0.063, bend * 0.76),
      row(elbow, 0.068, bend * 0.63),
      row(along(elbow, [0, 0.04, 0], 0.14), 0.065, bend * 0.32),
      row(along(elbow, [0, 0.04, 0], 0.2), 0.071),
      row(along(elbow, [0, 0.04, 0], 0.55), 0.073),
      [0, 0.081, 0.087, 0, s * 0.01],
      [0.031, 0.074, 0.076],
      [0.051, 0.064, 0.067, 0, -s * 0.014],
      [0.076, 0.042, 0.051, 0, -s * 0.034],
      [0.085, 0.014, 0.028, 0, -s * 0.055],
    ],
    16,
    0.0028,
  )
  rod(arm, dark, wrist, along(wrist, elbow, 0.17), 0.057, 12)
  rod(arm, linen, wrist, along(wrist, hand, 0.19), 0.044, 12)
  rod(arm, dark, wrist, hand, 0.033, 10)
  const palm = group(arm, ...hand)
  if (pose) palm.rotation.z = -s * 1.62
  ball(palm, dark, 0, 0, 0, 0.031, 0.057, 0.043, 10)
  ball(palm, dark, -s * 0.022, 0.004, 0.037, 0.014, 0.033, 0.017, 7)
  for (let i = 0; i < 4; i++) ball(palm, dark, -s * 0.004, -0.047, 0.028 - i * 0.018, 0.017, 0.027, 0.012, 7)
  if (pose === 1) {
    cylinder(palm, brass, -s * 0.028, 0, 0.035, 0.032, 0.009, 0.032, 16).rotation.z = PI / 2
    wire(arm, brass, [hand, [s * -0.084, -0.252, 0.244], [s * -0.117, -0.297, 0.137]], 0.0026, false, 12, 5)
  } else if (pose === 2) {
    const slip = group(palm, 0, -0.011, 0.062)
    slip.rotation.x = 0.35
    cylinder(slip, linen, 0, 0, 0.041, 0.023, 0.237, 0.02, 10).rotation.x = PI / 2
    cylinder(slip, brass, 0, 0, 0.012, 0.024, 0.022, 0.024, 10).rotation.x = PI / 2
  }
}

export function trousers(leg, dark) {
  cloth(
    leg,
    dark,
    [
      [-0.728, 0.061, 0.073],
      [-0.68, 0.065, 0.078],
      [-0.654, 0.069, 0.08],
      [-0.546, 0.059, 0.069],
      [-0.391, 0.065, 0.078, 0.018],
      [-0.366, 0.071, 0.074, 0.012],
      [-0.317, 0.069, 0.079, 0.009],
      [-0.111, 0.079, 0.097],
      [0, 0.083, 0.1],
    ],
    12,
    0.002,
  )
  ball(leg, dark, 0, -0.77, 0.061, 0.059, 0.042, 0.129, 12)
  ball(leg, dark, 0, -0.735, 0.009, 0.056, 0.072, 0.076, 10)
  ball(leg, dark, 0, -0.799, 0.065, 0.062, 0.019, 0.132, 10)
}
export function reticule(arm, leather, brass) {
  const bag = group(arm, 0.139, -0.735, 0.107)
  wire(bag, brass, [[0, 0, -0.09], [-0.069, 0.154, -0.034], [-0.069, 0.154, 0.017], [0, 0, 0.09]], 0.004)
  cloth(bag, leather, [
    [-0.178, 0.003, 0.01], [-0.165, 0.043, 0.097], [-0.128, 0.059, 0.126],
    [-0.048, 0.047, 0.111], [0, 0.018, 0.095],
  ], 24, 0.003)
  rod(bag, brass, [0, 0, -0.103], [0, 0, 0.103], 0.012)
  ball(bag, brass, 0, 0.016, 0, 0.011, 0.013, 0.012, 8)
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
