import * as T from 'three'
import { ball, box, combine, group, PI, surface, wire } from '../../engine/geometry/kit'

const { sin, cos, exp, abs, sqrt } = Math
const tint = (color, shine = 0x141111) => new T.MeshPhongMaterial({ color, specular: shine, shininess: 18 })
const g = (d, w) => exp((-d * d) / (w * w))
const { smoothstep, lerp } = T.MathUtils

function features(x, y) {
  const eye = g(x - 32, 20) * g(y, 13),
    cheek = g(x - 44, 21) * g(y + 22, 19)
  const furrow = g(x - 16 + 0.58 * (y + 38), 3) * g(y + 52, 20)
  const bridge = g(x, 10) * g(y + 13, 26),
    tip = g(x, 11) * g(y + 32, 8)
  const socket = 7 * g(x - 31, 24) * g(y - 14 - 0.13 * (x - 30), 7) - 11 * eye
  const nose = bridge * 16 + tip * 19 + g(x - 12, 7) * g(y + 35, 6) * 11
  const mouth = 4 * g(x, 26) * g(y + 48, 13) - 2.2 * g(x, 23) * g(y + 67, 4) + 6 * g(x, 23) * g(y + 86, 16)
  const crease = 0.86 * g(x - 33, 16) * g(y + 10 + 0.0031 * (x - 30) ** 2, 1.41)
  return { z: socket + nose + mouth + 7.4 * cheek - 2.6 * furrow - crease, eye, cheek, furrow, bridge, crease }
}
function complexion(parent) {
  const skin = tint('#e2ad8c', 0x23140f)
  skin.vertexColors = true
  const profile = [
    [-106, 2, 1, 64],
    [-101, 24, 23, 51],
    [-91, 42, 43, 37],
    [-80, 56, 57, 25],
    [-65, 63, 68, 15],
    [-42, 66, 79, 6],
    [-21, 72, 90, -5],
    [-10, 75, 94, -9],
    [0, 75, 97, -11],
    [19, 74, 99, -11],
    [43, 78, 103, -16],
    [72, 77, 95, -16],
    [111, 42, 55, -7],
  ]
  const colors = []
  const mesh = surface(parent, skin, 134, 104, (u, v) => {
    const y = lerp(-106, 108, v)
    const i = profile.findIndex((row) => row[0] > y)
    const a = profile[i - 1],
      b = profile[i],
      d = (y - a[0]) / (b[0] - a[0])
    const angle = (u - 0.5) * PI * 2
    const w = lerp(a[1], b[1], d),
      depth = lerp(a[2], b[2], d)
    const x = w * sin(angle),
      front = smoothstep(cos(angle), 0.02, 0.63)
    const f = features(abs(x), y)
    const z = lerp(a[3], b[3], d) + depth * cos(angle) + front * f.z
    const flush = front * (0.29 * f.cheek + 0.4 * g(x, 18) * g(y + 35, 14))
    const shadow =
      1 -
      front *
        (0.53 * f.eye +
          0.19 * f.crease +
          0.2 * f.furrow +
          0.52 * g(x, 21) * g(y + 39, 4) +
          0.3 * g(x, 17) * g(y + 69, 5))
    const beard = (1 - smoothstep(y, -73, -33)) * (1 - g(x, 23) * g(y + 59, 13))
    const brim = (0.99 - 0.48 * smoothstep(y, 3, 51)) * (0.65 + 0.35 * smoothstep(x, -58, 22))
    const tone = shadow * brim * (0.96 + 0.095 * Math.random() - 0.25 * beard)
    colors.push(tone * (1 - 0.15 * beard), tone * (1 - flush * 0.73), tone * (1 - flush * 0.52))
    return [x, y, z]
  })
  mesh.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
}
function bowler(parent, wool, band, gold) {
  const hat = group(parent, 0, 58, -11)
  hat.rotation.set(0.068, 0.055, -0.036)
  const crown = [
    [0, 86, 102],
    [12, 87, 104],
    [56, 84, 98],
    [74, 80, 95],
    [88, 73, 87],
    [99, 59, 70],
    [104, 43, 47],
    [106, 26, 28],
    [106, 0, 0],
  ]
  surface(hat, wool, 56, crown.length - 1, (u, v) => {
    const [y, w, d] = crown[Math.round(v * (crown.length - 1))]
    return [w * sin(2 * PI * u), y, d * cos(2 * PI * u)]
  })
  surface(hat, band, 56, 1, (u, v) => [88 * sin(2 * PI * u), 5 + 28 * v, (106 - v) * cos(2 * PI * u)])
  const trim = (a, r) => [(86 + 48 * r) * sin(a), r * r * (22 * sin(a) ** 4 - 6), (103 + 41 * r) * cos(a)]
  const brim = surface(hat, wool, 64, 6, (u, v) => trim(u * 2 * PI, v))
  brim.material = wool.clone()
  brim.material.side = T.DoubleSide
  wire(
    hat,
    band,
    Array.from({ length: 30 }, (_, i) => trim((i * PI) / 15, 1)),
    2.2,
    true,
    64,
    6,
  )
  const badge = group(hat, 74, 19, 57)
  badge.rotation.y = 1.06
  box(badge, gold, 0, 0, 0, 26, 17, 4, 2)
  box(badge, band, 0, 0, 2, 19, 10, 3, 1)
  ball(badge, gold, 0, 0, 4, 4, 6, 2, 9)
}

export function portrait(parent, wool, band, gold) {
  const head = group(parent, 0, 1.637, 0.037)
  head.scale.setScalar(0.001)
  const skin = tint('#be8568'),
    hair = tint('#402d25'),
    light = tint('#665245'),
    grey = tint('#998676'),
    dark = tint('#281813'),
    lip = tint('#955549')
  const eye = tint('#c6b7a5', 0x342720),
    iris = tint('#47483e', 0x555049),
    pupil = tint('#160f0c')
  const highlight = new T.MeshBasicMaterial({ color: '#e3dac5' })
  const eyes = []
  ball(head, skin, 0, -105, -19, 51, 74, 56)
  complexion(head)
  bowler(head, wool, band, gold)
  for (const s of [-1, 1]) {
    const ear = group(head, s * 74, -8, -1)
    ear.rotation.y = s * 0.73
    ball(ear, skin, 0, 0, 0, 13, 31, 11, 14)
    ball(ear, lip, 0, 1, 6, 9, 21, 6, 12)
    wire(
      ear,
      skin,
      [
        [s * -3, -14, 10],
        [s * 5, 3, 11],
        [s * 1, 14, 11],
        [-s * 6, 15, 8],
      ],
      2.2,
      false,
      9,
    )
    ball(head, hair, s * 69, 26, 14, 9, 39, 26, 15).rotation.x = 0.18
    for (let i = 0; i < 11; i++) {
      const f = i / 10
      wire(
        head,
        i % 3 === 1 ? grey : light,
        [
          [s * 69, 52, 23 + f * 25],
          [s * 74, 29, 19 + f * 21],
          [s * 73, 12, 12 + f * 21],
          [s * (72 - 5 * f), -18 + f * 12, 20 + f * 14],
        ],
        0.53,
        false,
        8,
        4,
      )
    }
    for (let i = 0; i < 14; i++) {
      const j = i / 14
      wire(
        head,
        [hair, light, hair, dark][i % 4],
        [
          [s * (11 + j * 5), 14 + 7 * j, 92 - j * 3],
          [s * 29, 17 + j * 8, 87 - j * 3],
          [s * 45, 16 + j * 6, 75],
          [s * (56 + j * 2), 12 + 3 * j, 59],
        ],
        0.84,
        false,
        11,
        5,
      )
    }
    const e = group(head, s * 32, 0, 70.6)
    e.rotation.y = s * 0.44
    const lid = (x, h) => [s * x, h * sqrt(Math.max(0, 1 - (x / 16) ** 2)) - 0.064 * x, 5.3 - 0.018 * x * x]
    wire(
      e,
      skin,
      [-16, -12, -6, 0, 6, 12, 16].map((x) => lid(x, -4.4)),
      1.95,
      false,
      14,
    )
    wire(
      e,
      dark,
      [-16, -12, -6, 0, 6, 12, 16].map((x) => lid(x, 4.35)),
      1.45,
      false,
      14,
    )
    wire(
      e,
      skin,
      [-16, -12, -6, 0, 6, 12, 16].map((x) => lid(x, 6.22)),
      1.58,
      false,
      14,
    )
    eyes.push(e)
    ball(head, dark, s * 9, -37, 98, 4.2, 1.9, 1.2, 12).rotation.z = s * 0.31
    for (let i = 0; i < 16; i++) {
      const j = i / 15
      wire(
        head,
        i % 5 === 0 ? light : i % 7 === 1 ? dark : hair,
        [
          [s * (1.6 + 5 * j), -41 - j * 13, 97 - j * 4],
          [s * (6 + 15 * j), -57 + j * 13, 97 - j * 6],
          [s * (19 + 12 * j), -58 + j * 8, 87 - j * 6],
          [s * (34 + 5 * j), -60 + j * 6, 72 - j * 4],
          [s * (38 + 4 * j), -60 + j * 8, 65 + j * 2],
        ],
        2.44 - j * 1.19,
        false,
        11,
        5,
      )
    }
  }
  wire(
    head,
    dark,
    [
      [-26, -59, 80],
      [-12, -58, 86],
      [0, -59, 87],
      [12, -58, 86],
      [26, -59, 80],
    ],
    1.45,
  )
  combine(head, [skin, hair, light, grey, dark, lip])
  const mouth = ball(head, lip, 0, -62, 84, 19, 3.2, 4)
  for (const e of eyes) {
    ball(e, eye, 0, 0, 0.1, 16.8, 5.3, 5.7)
    const gaze = group(e, -Math.sign(e.rotation.y) * 2.02, 0, 5.54)
    gaze.rotation.y = -e.rotation.y
    ball(gaze, iris, 0, 0, 0, 5.7, 5.25, 1.41, 14)
    ball(gaze, pupil, 0, 0, 1.24, 2.81, 3, 0.81, 12)
    ball(gaze, highlight, 1.58, 1.7, 2.11, 0.98, 0.83, 0.37, 8)
    ball(e, skin, 0, 8.27, 3.71, 14, 3.68, 2.94, 14)
  }
  return (t, turn, speaking) => {
    head.rotation.y = turn + 0.017 * sin(t * 1.4)
    head.rotation.x = 0.012 + 0.015 * sin(t * 1.1) + 0.17 * sin(PI * smoothstep(speaking, 0.48, 1.36))
    const blink = 1 - 0.965 * g(((t + 0.65) % 3.89) - 1.94, 0.068)
    for (const e of eyes) e.scale.y = blink
    const talking = (speaking > 0.52 && speaking < 1.88) ||
      (speaking > 2.04 && speaking < 3.55) || (speaking > 3.79 && speaking < 7.01)
    mouth.position.y = -62 - (talking ? 1.98 * (1 + sin(speaking * 22)) * abs(cos(speaking * 8)) : 0)
  }
}
