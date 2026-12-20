import { ball, cylinder, group, lathe, PI, rod, surface, wire } from '../../engine/geometry/kit'

export function portrait(torso, index, dress, coat, skin, hair, dark, band, brass) {
  const face = group(torso, 0, 1.594, 0.017)
  face.rotation.set(0.064 + 0.073 * Math.sin(index), 0.214 * Math.cos(index * 5), 0.052 * Math.sin(index))
  face.scale.set(0.001, 0.001, 0.001)
  const shape = [
    [-103, 12, 11, 47],
    [-94, 34, 29, 32],
    [-76, 54, 58, 13],
    [-42, 66, 73, 6],
    [-17, 72, 91, -7],
    [0, 73, 91, -10],
    [19, 75, 98, -10],
    [46, 77, 101, -12],
    [88, 55, 76, -16],
    [114, 1, 1, -20],
  ]
  surface(face, skin, 20, shape.length - 1, (u, v) => {
    const [y, w, d, z] = shape[Math.round(v * (shape.length - 1))]
    const a = u * 2 * PI
    return [Math.sin(a) * w, y, Math.cos(a) * d + z]
  })
  ball(face, hair, 0, 29, -46, 83, 103, 76, 12)
  ball(face, skin, 0, -20, 83, 12, 26, 14, 9).rotation.x = -0.38
  ball(face, skin, 0, -35, 95, 14, 9, 11, 9)
  ball(face, band, 0, -57, 78, 19, 3.2, 3, 9)
  if (!dress && index % 2 === 0) {
    ball(face, hair, 0, -50, 82, 32, 8, 9, 10)
    ball(face, hair, 0, -84, 51, 43, 33, 32, 9)
  }
  if (dress) ball(face, hair, 0, -22, -114, 54, 46, 53, 12)
  for (const s of [-1, 1]) {
    ball(face, skin, 73 * s, -12, -3, 11, 24, 14, 8)
    ball(face, hair, 69 * s, 18, -3, 13, 44, 26, 11)
    ball(face, hair, 31 * s, 14, 81, 19, 4, 5, 8).rotation.y = s * 0.41
    ball(face, dark, 31 * s, -1, 77, 12, 4.2, 5, 8).rotation.y = s * 0.41
    if (dress) {
      ball(face, hair, s * 54, 39, 26, 28, 51, 54, 11)
      ball(face, brass, 77 * s, -36, 4, 6, 9, 6, 7)
    }
  }
  const hat = group(face, 0, 55, -7)
  hat.rotation.z = dress ? 0.172 : 0.069 * Math.sin(index)
  const rim = dress ? 159 : 128
  const top = dress ? 73 : index % 3 === 0 ? 158 : 104
  lathe(
    hat,
    dark,
    0,
    0,
    0,
    [
      [2, -3],
      [rim, -3],
      [rim + 5, 3],
      [rim, 7],
      [89, 6],
      [92, top * 0.7],
      [88, top - 7],
      [84, top],
      [1, top],
    ],
    19,
  ).scale.z = 1.158
  cylinder(hat, dress ? band : coat, 0, 23, 0, 93, 31, 91, 17).scale.z = 1.16
  if (dress) {
    for (let i = 0; i < 3; i++) {
      const stem = ball(hat, i === 0 ? band : coat, 113 + i * 12, 81 - i * 27, 9, 21, 89 - i * 19, 14, 9)
      stem.rotation.z = -0.42 - 0.15 * i
    }
    for (let i = 0; i < 5; i++)
      ball(hat, band, 97 + 16 * Math.sin(i * 1.26), 29 + 19 * Math.cos(i * 1.26), 37, 18, 21, 21, 8)
  }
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
      ball(torso, brass, s * (dress ? 0.022 : 0.052), 1.307 - j * 0.075, line - 0.009 * j, 0.008, 0.008, 0.006, 6)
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
