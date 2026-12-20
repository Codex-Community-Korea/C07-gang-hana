import * as T from 'three'
import {
  wood as walnut,
  cross,
  dark,
  ball,
  box,
  canvas,
  combine,
  cylinder,
  flat,
  group,
  lathe,
  mesh,
  PI,
  ring,
  rod,
  shadow,
  surface,
  wire,
} from '../../engine/geometry/kit'

import { finish, patina } from './finishes'
const glow = (color, map = null, power = 1) =>
  new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), map })
const arch = (u) => [1.6 - 6.1 * Math.cos(PI * u), 5 + 4.8 * Math.sin(PI * u)]
const span = 6

export function hall(scene, withTrain = true) {
  const iron = patina('#23393a', 0.86, 0.5),
    steel = patina('#405553', 0.78, 0.44),
    brass = patina('#ebae56', 0.72, 0.83, 0.005),
    stone = patina('#5c564e', 1.54, 0, 0.052),
    limestone = patina('#948877', 1.45, 0, 0.033),
    wood = finish(dark, '#95755e', 0.64),
    lamps = glow('#ffdb91', null, 4),
    oak = finish(cross, '#d5b180', 0.6)
  const halo = new T.SpriteMaterial({
    map: canvas(128, 128, (c) => {
      const light = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      light.addColorStop(0, '#fff3cdff')
      light.addColorStop(0.12, '#ffbf69a0')
      light.addColorStop(0.35, '#ffb2692c')
      light.addColorStop(1, '#ff913900')
      c.fillStyle = light
      c.fillRect(0, 0, 128, 128)
    }),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.68,
  })
  function lamp(parent, x, y, z) {
    const p = group(parent, x, y, z)
    cylinder(p, iron, 0, 0.27, 0, 0.06, 0.105, 0.22, 8)
    cylinder(p, brass, 0, 0.212, 0, 0.22, 0.022, 0.22, 8)
    cylinder(p, lamps, 0, 0.013, 0, 0.141, 0.38, 0.093, 8)
    cylinder(p, iron, 0, -0.204, 0, 0.133, 0.062, 0.051, 8)
    ball(p, brass, 0, -0.26, 0, 0.04, 0.066, 0.04, 10)
    for (let i = 0; i < 4; i++) {
      const spoke = group(p)
      spoke.rotation.y = (i * PI) / 2 + PI / 4
      rod(spoke, iron, [0, 0.218, 0.151], [0, -0.19, 0.1], 0.012)
    }
    const splendor = new T.Sprite(halo)
    splendor.position.set(0, 0, 0.04)
    splendor.scale.setScalar(2.1)
    p.add(splendor)
  }
  const roofLight = glow(
    '#d8ecff',
    canvas(512, 512, (c) => {
      const g = c.createLinearGradient(0, 0, 512, 0)
      g.addColorStop(0, '#8b9ba6')
      g.addColorStop(0.4, '#eaf4ff')
      g.addColorStop(0.8, '#c1cbd0')
      g.addColorStop(1, '#617081')
      c.fillStyle = g
      c.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 24; i++)
        for (let j = 0; j < 5; j++) {
          c.fillStyle = 'rgba(38,54,63,' + Math.random() * 0.27 + ')'
          c.fillRect((i * 512) / 24, (j * 512) / 5, 512 / 24, 512 / 5)
        }
    }),
    2,
  )
  roofLight.side = T.DoubleSide
  const bay = group(scene)
  surface(bay, roofLight, 48, 1, (u, v) => [...arch(u), v * span]).castShadow = false
  for (let i = 0; i <= 24; i++) {
    const [x, y] = arch(i / 24)
    box(bay, iron, x, y - 0.045, span / 2, 0.047, 0.09, span)
    if (i === 24) break
    const [x1, y1] = arch((i + 1) / 24)
    for (let j = 1; j < 5; j++) {
      const z = (j * span) / 5
      rod(bay, steel, [x, y - 0.05, z], [x1, y1 - 0.05, z], 0.022, 5).castShadow = false
    }
    for (const h of [0.05, 0.56]) {
      rod(bay, iron, [x, y - h, 0], [x1, y1 - h, 0], 0.061, 6)
      rod(bay, iron, [x, y - h, 0], [x1, y1 - 0.61 + h, 0], 0.019, 6)
    }
    rod(bay, steel, [x, y, 0], [x, y - 0.58, 0], 0.034, 6)
  }
  for (const x of [-4.36, 7.59]) {
    box(bay, iron, x, 2.35, 0, 0.24, 4.7, 0.27)
    box(bay, iron, x, 4.76, 3, 0.31, 0.48, 6)
  }
  for (const x of [-4.36, 2.55]) {
    const column = group(bay, x, 0, 0)
    lathe(
      column,
      iron,
      0,
      0,
      0,
      [
        [0.215, 0],
        [0.215, 0.13],
        [0.175, 0.18],
        [0.155, 0.7],
        [0.18, 0.78],
        [0.1, 0.89],
        [0.083, 3.97],
        [0.134, 4.04],
        [0.112, 4.29],
        [0.244, 4.47],
        [0.244, 4.57],
      ],
      16,
    )
    for (const h of [0.17, 0.7, 0.76, 4.05, 4.28, 4.47])
      cylinder(column, brass, 0, h, 0, h < 1 ? 0.183 : h < 4.4 ? 0.14 : 0.25, 0.023, 0.18, 12)
    for (const s of [-1, 1]) {
      wire(
        column,
        iron,
        [
          [0, 3.2, 0],
          [0, 3.85, s * 0.3],
          [0, 4.26, s * 0.94],
          [0, 4.45, s * 1.73],
        ],
        0.046,
        false,
        12,
      )
      ring(column, steel, 0, 4.11, 0.341 * s, 0.26, 0.023, 14).rotation.y = PI / 2
      ring(column, steel, 0, 4.24, 0.793 * s, 0.125, 0.019, 12).rotation.y = PI / 2
    }
    box(column, iron, 0, 4.57, 3, 0.129, 0.25, 6)
    box(column, brass, 0, 4.48, 3, 0.15, 0.027, 6)
    rod(column, iron, [0, 4.45, 3], [0, 3.58, 3], 0.021)
    lamp(column, 0, 3.29, 3)
    shadow(column, 0, 0.005, 0, 1.7, 1.62)
  }
  box(bay, iron, -0.91, 4.61, 0, 7.03, 0.156, 0.165)
  for (let i = 0; i < 12; i++) rod(bay, steel, [-4.36 + i * 0.576, 4.68, 0], [-3.784 + i * 0.576, 5.12, 0], 0.027, 6)
  box(bay, iron, -0.91, 5.12, 0, 7.03, 0.091, 0.124)
  rod(bay, iron, [2.55, 4.72, 0], [4.4, 9.21, 0], 0.063)
  rod(bay, iron, [2.55, 4.72, 0], [2.55, 9.71, 0], 0.044)
  rod(bay, iron, [-4.38, 4.69, 0], [-1.84, 8.4, 0], 0.063)
  const window = glow(
    '#ffca87',
    canvas(256, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256)
      for (const [p, s] of [
        [0, '#8f6241'],
        [0.35, '#fff2d5'],
        [0.8, '#a17b5d'],
        [1, '#58453b'],
      ])
        g.addColorStop(p, s)
      c.fillStyle = g
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 400; i++) {
        c.fillStyle = 'rgba(38,37,26,' + Math.random() * 0.19 + ')'
        c.fillRect(Math.random() * 256, 0, Math.random() * 2.5, 256)
      }
    }),
    2.5,
  )
  const wall = group(bay, -4.49, 0, 3)
  wall.rotation.y = PI / 2
  box(wall, stone, 0, 2.26, -0.134, 6, 4.52, 0.26)
  for (const h of [0.18, 0.9, 3.32, 3.94, 4.28]) box(wall, limestone, 0, h, 0.04, 6, 0.14, 0.23)
  for (const x of [-2.53, -1.65, 0, 1.65, 2.53]) {
    box(wall, wood, x, 1.86, 0.05, 0.21, 2.8, 0.26)
    box(wall, oak, x, 1.92, 0.19, 0.083, 2.68, 0.042)
  }
  for (const x of [-1.64, 0, 1.64]) {
    box(wall, wood, x, 0.639, 0.19, 1.62, 0.97, 0.12)
    box(wall, oak, x, 0.64, 0.257, 1.43, 0.75, 0.043)
    box(wall, wood, x, 0.64, 0.285, 1.28, 0.59, 0.023)
    flat(wall, window, x, 2.15, 0.114, 1.53, 2.17)
    for (const s of [-1, 1]) box(wall, wood, x + s * 0.25, 2.14, 0.154, 0.04, 2.28, 0.096)
  }
  for (const h of [1.1, 1.26, 2.41, 3.14]) box(wall, wood, 0, h, 0.177, 4.97, 0.078, 0.145)
  box(wall, oak, 0, 1.1, 0.29, 5.1, 0.093, 0.51)
  const bench = group(wall, 0, 0, 0.89)
  for (let i = 0; i < 5; i++) {
    box(bench, oak, 0, 0.46, i * 0.11 - 0.22, 2.34, 0.067, 0.093)
    box(bench, oak, 0, 0.605 + i * 0.101, -0.281 - i * 0.012, 2.34, 0.083, 0.069)
  }
  for (const x of [-1.07, 1.07]) {
    for (const d of [-1, 1]) rod(bench, iron, [x, 0, 0.252 * d], [x, 0.48, 0.185 * d], 0.032)
    rod(bench, iron, [x, 0.36, -0.224], [x, 1.07, -0.384], 0.045)
    wire(
      bench,
      iron,
      [
        [x, 0.45, 0.16],
        [x, 0.693, 0.18],
        [x, 0.719, -0.049],
        [x, 0.71, -0.332],
      ],
      0.032,
    )
  }
  shadow(bench, 0, 0.005, 0, 3.9, 1.77, 0.91)
  box(bay, limestone, 3.34, 0.014, 3, 0.32, 0.03, 6)
  box(bay, stone, 3.33, -0.377, 3, 0.33, 0.74, 6)
  box(bay, iron, 6, -0.74, 3, 5, 0.18, 6)
  if (withTrain) carriage(bay, wood, oak, window, brass, iron, steel)
  combine(bay)
  bay.position.z = 1
  for (let i = -6; i <= 3; i++) {
    if (!i) continue
    const other = bay.clone()
    other.position.z = 1 + i * span
    if (i < -2 || i > 1)
      other.traverse((o) => {
        o.castShadow = false
      })
    scene.add(other)
  }
  const sign = group(scene, -0.88, 3.51, -1.35)
  for (const x of [-1.32, 1.32]) box(sign, iron, x, 1, -0.65, 0.071, 0.081, 6)
  for (const x of [-1.32, 1.32]) rod(sign, iron, [x, 0.31, 0], [x, 1, 0], 0.022)
  box(sign, iron, 0, 0, 0, 3.61, 0.76, 0.13, 0.05)
  const face = glow(
    '#ffffff',
    canvas(1536, 320, (c) => {
      c.fillStyle = '#1e3434'
      c.fillRect(0, 0, 1536, 320)
      c.strokeStyle = '#e7c182'
      for (const d of [9, 22]) {
        c.lineWidth = d === 9 ? 9 : 3
        c.strokeRect(d, d, 1536 - 2 * d, 320 - 2 * d)
      }
      c.fillStyle = '#f5dfb2'
      c.textAlign = 'center'
      c.font = 'bold 154px Georgia'
      c.letterSpacing = '13px'
      c.fillText('MORROWFEN', 772, 209, 1350)
    }),
  )
  for (const s of [1, -1]) flat(sign, face, 0, 0, s * 0.067, 3.56, 0.72).rotation.y = s === 1 ? 0 : PI
  const clock = group(scene, -3.24, 3.16, -3.57)
  rod(clock, iron, [0, 0.38, 0], [0, 1.44, 0], 0.045)
  rod(clock, iron, [0, 1.44, 0], [-1.13, 1.44, 0], 0.046)
  rod(clock, iron, [0, 1.21, 0], [-1.13, 0.79, 0], 0.035)
  cylinder(clock, iron, 0, 0, 0, 0.634, 0.31, 0.634, 48).rotation.x = PI / 2
  ring(clock, brass, 0, 0, 0.162, 0.591, 0.047)
  const dial = glow(
    '#fff3d3',
    canvas(512, 512, (c) => {
      c.fillStyle = '#fffbea'
      c.fillRect(0, 0, 512, 512)
      c.translate(256, 256)
      c.fillStyle = '#1d211d'
      c.textAlign = 'center'
      c.font = 'bold 54px Georgia'
      for (let i = 0; i < 60; i++) {
        c.fillRect(-2, -247, 4, i % 5 ? 11 : 24)
        if (!(i % 5))
          c.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5], 0, -167)
        c.rotate(PI / 30)
      }
      c.rotate(0.94)
      c.fillRect(-6, -211, 12, 238)
      c.rotate(-1.85)
      c.fillRect(-9, -139, 18, 172)
    }),
    1.38,
  )
  for (const s of [1, -1]) {
    const disk = mesh(clock, new T.CircleGeometry(0.569, 48), dial, 0, 0, s * 0.16)
    disk.rotation.y = s === 1 ? 0 : PI
  }
  combine(sign)
  combine(clock)
}
function carriage(bay, wood, oak, window, brass, iron, steel) {
  const car = group(bay, 3.74, 0, 3)
  car.rotation.y = -PI / 2
  const claret = finish(walnut, '#d3644e', 0.39),
    cream = patina('#c6b58d', 0.87, 0.13, 0.006)
  box(car, iron, 0, 1.23, -1.35, 6, 2.96, 2.65)
  box(car, claret, 0, 0.61, 0, 6, 1.25, 0.12)
  for (const h of [0.1, 0.23, 1.04, 1.17, 2.61, 2.7]) box(car, brass, 0, h, 0.065, 6, 0.019, 0.023)
  for (const h of [0.02, 1.095, 2.59]) box(car, wood, 0, h, 0.04, 6, 0.054, 0.085)
  box(car, cream, 0, 1.865, 0, 6, 1.43, 0.077)
  box(car, steel, 0, 2.78, -1.347, 6, 0.148, 2.945)
  cylinder(car, iron, 0, 2.757, -1.345, 1.395, 6, 1.395, 24).rotation.z = PI / 2
  car.children.at(-1).scale.x = 0.306
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.2
    box(car, wood, x, 1.894, 0.045, 1.05, 1.2, 0.036)
    box(car, oak, x, 1.894, 0.072, 0.956, 1.136, 0.028)
    flat(car, window, x, 1.897, 0.091, 0.91, 1.08)
    for (const s of [-1, 1]) {
      box(car, wood, x + 0.548 * s, 1.321, 0.061, 0.041, 2.56, 0.034)
      box(car, brass, x + 0.442 * s, 0.64, 0.07, 0.013, 0.72, 0.019)
      box(car, brass, x, 0.64 + 0.36 * s, 0.07, 0.88, 0.013, 0.019)
    }
    box(car, wood, x, 2.176, 0.113, 1.02, 0.06, 0.055)
    if (i % 3 === 0) {
      rod(car, brass, [x + 0.345, 0.83, 0.103], [x + 0.345, 1.013, 0.103], 0.022)
      box(car, steel, x, -0.038, 0.174, 1.038, 0.061, 0.342)
    }
  }
}
