import * as T from 'three'
import {
  wood as walnut,
  cross,
  dark,
  wear,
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

import { casement, marquetry } from '../train/fittings'
import { office } from './office'
import { glazing } from './glazing'
import { finish, patina } from './finishes'
const glow = (color, map = null, power = 1) =>
  new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), map })
const arch = (u) => [1.6 - 6.1 * Math.cos(PI * u), 5 + 4.8 * Math.sin(PI * u)]
const span = 6

export function hall(scene, withTrain = true) {
  const works = buildHall(scene, withTrain)
  while (!works.next().done) {}
}

export function* buildHall(scene, withTrain = true) {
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
    canvas(1536, 768, (c) => {
      c.scale(3, 1.5)
      const g = c.createLinearGradient(0, 0, 512, 0)
      g.addColorStop(0, '#8b9ba6')
      g.addColorStop(0.32, '#adbfcc')
      g.addColorStop(0.62, '#f1f4eb')
      g.addColorStop(0.78, '#a8b7c1')
      g.addColorStop(1, '#617081')
      c.fillStyle = g
      c.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 24; i++)
        for (let j = 0; j < 5; j++) {
          c.save()
          c.translate((i * 512) / 24, (j * 512) / 5)
          c.fillStyle = 'rgba(36,53,62,' + Math.random() ** 2 * 0.42 + ')'
          c.fillRect(0, 0, 512 / 24, 512 / 5)
          const soot = c.createLinearGradient(0, 0, 512 / 24, 0)
          soot.addColorStop(0, '#1d262992')
          soot.addColorStop(0.14, '#37404638')
          soot.addColorStop(0.63, '#383f4211')
          soot.addColorStop(1, '#29363671')
          c.fillStyle = soot
          c.fillRect(0, 0, 512 / 24, 512 / 5)
          for (let k = 0; k < 39; k++) {
            c.fillStyle = 'rgba(36,43,38,' + Math.random() * 0.14 + ')'
            c.fillRect(
              i < 12 ? 0 : 512 / 24,
              Math.random() * 102,
              Math.random() ** 2 * 12 * (i < 12 ? 1 : -1),
              Math.random() * 2,
            )
          }
          c.strokeStyle = '#263037a8'
          c.lineWidth = 1.04
          c.strokeRect(0.52, 0.52, 512 / 24 - 1, 512 / 5 - 1)
          c.restore()
        }
      c.globalAlpha = 0.2
      c.drawImage(wear.image, 0, 0, 512, 512)
      c.globalAlpha = 0.115
      c.drawImage(wear.image, 0, 0, 256, 256, 0, 0, 512, 512)
    }),
    2.18,
  )
  roofLight.side = T.DoubleSide
  yield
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
  for (const x of [-4.36, 2.55]) {
    const s = x < 0 ? 1 : -1
    const bracket = group(bay, x, 4.52, 0)
    wire(
      bracket,
      iron,
      [
        [0, -1.231, 0],
        [s * 0.21, -0.71, 0],
        [s * 0.62, -0.32, 0],
        [s * 1.29, 0, 0],
      ],
      0.042,
      false,
      12,
      6,
    )
    for (const [offset, height, radius] of [
      [0.318, -0.312, 0.245],
      [0.74, -0.156, 0.091],
      [0.141, -0.653, 0.073],
    ]) {
      ring(bracket, steel, s * offset, height, 0, radius, 0.024, 16)
      ring(bracket, brass, s * offset, height, 0, radius * 0.58, 0.013, 12)
      if (radius > 0.1)
        for (const t of [-1, 1])
          rod(
            bracket,
            brass,
            [s * offset, height + t * 0.58 * radius, 0],
            [s * offset, height + t * radius, 0],
            0.014,
            6,
          )
    }
    box(bracket, iron, s * 0.118, 0.339, 0, 0.334, 0.524, 0.146)
    for (const h of [0.177, 0.493])
      cylinder(bracket, brass, s * 0.162, h, 0.075, 0.041, 0.033, 0.045, 7).rotation.x = PI / 2
    box(bracket, brass, s * 1.726, 0.008, 0, 3.45, 0.028, 0.182)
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
    for (let i = 0; i < 10; i++) {
      const a = PI * i * 0.2
      rod(
        column,
        iron,
        [0.098 * Math.sin(a), 0.878, 0.098 * Math.cos(a)],
        [0.081 * Math.sin(a), 3.966, 0.081 * Math.cos(a)],
        0.012,
        5,
      )
      rod(
        column,
        steel,
        [0.17 * Math.sin(a), 0.197, 0.17 * Math.cos(a)],
        [0.154 * Math.sin(a), 0.704, 0.154 * Math.cos(a)],
        0.014,
        5,
      )
    }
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
    if (x < 0) {
      for (const s of [-1, 1]) {
        const z = 3 + s * 1.93
        rod(column, iron, [0, 4.34, z], [0.62, 4.34, z], 0.034)
        rod(column, iron, [0, 3.995, z], [0.57, 4.34, z], 0.026)
        rod(column, iron, [0.606, 4.34, z], [0.606, 3.42, z], 0.022)
        lamp(column, 0.606, 3.12, z)
      }
    } else {
      rod(column, iron, [0, 4.45, 3], [0, 3.58, 3], 0.021)
      lamp(column, 0, 3.29, 3)
    }
    shadow(column, 0, 0.005, 0, 1.7, 1.62)
  }
  box(bay, iron, -0.91, 4.61, 0, 7.03, 0.156, 0.165)
  for (let i = 0; i < 12; i++) rod(bay, steel, [-4.36 + i * 0.576, 4.68, 0], [-3.784 + i * 0.576, 5.12, 0], 0.027, 6)
  box(bay, iron, -0.91, 5.12, 0, 7.03, 0.091, 0.124)
  rod(bay, iron, [2.55, 4.72, 0], [4.4, 9.21, 0], 0.063)
  rod(bay, iron, [2.55, 4.72, 0], [2.55, 9.71, 0], 0.044)
  rod(bay, iron, [-4.38, 4.69, 0], [-1.84, 8.4, 0], 0.063)
  yield
  const panes = glazing(false)
  yield
  const wall = group(bay, -4.49, 0, 3)
  wall.rotation.y = PI / 2
  box(wall, stone, 0, 2.26, -0.134, 6, 4.52, 0.26)
  for (const h of [0.18, 0.9, 3.32, 3.94, 4.28]) box(wall, limestone, 0, h, 0.04, 6, 0.14, 0.23)
  for (const x of [-2.53, -1.65, -0.82, 0, 0.82, 1.65, 2.53]) {
    box(wall, wood, x, 1.86, 0.05, 0.21, 2.8, 0.26)
    box(wall, oak, x, 1.92, 0.19, 0.083, 2.68, 0.042)
  }
  for (const x of [-1.64, 0, 1.64]) {
    box(wall, oak, x, 3.245, 0.192, 1.64, 0.12, 0.079)
    box(wall, brass, x, 3.194, 0.23, 1.64, 0.012, 0.03)
    box(wall, wood, x, 0.639, 0.19, 1.62, 0.97, 0.12)
    box(wall, oak, x, 0.64, 0.257, 1.43, 0.75, 0.043)
    box(wall, wood, x, 0.64, 0.285, 1.28, 0.59, 0.023)
    flat(wall, panes[1 + Math.sign(x)], x, 2.15, 0.114, 1.53, 2.17)
    for (const s of [-1, 1]) box(wall, wood, x + s * 0.25, 2.14, 0.154, 0.04, 2.28, 0.096)
  }
  for (const h of [1.1, 1.26, 2.41, 3.14]) box(wall, wood, 0, h, 0.177, 4.97, 0.078, 0.145)
  box(wall, oak, 0, 1.1, 0.29, 5.1, 0.093, 0.51)
  const bench = group(scene, -3.6, 0, 4)
  bench.rotation.y = PI / 2
  for (let i = 0; i < 5; i++) {
    box(bench, oak, 0, 0.46, i * 0.11 - 0.22, 2.34, 0.067, 0.093, 0.011, 1)
    box(bench, oak, 0, 0.605 + i * 0.101, -0.281 - i * 0.012, 2.34, 0.083, 0.069, 0.011, 1)
  }
  for (const x of [-1.07, 1.07]) {
    for (const d of [-1, 1]) {
      cylinder(bench, iron, x, 0.022, 0.252 * d, 0.052, 0.044, 0.085, 12)
      cylinder(bench, brass, x, 0.059, 0.246 * d, 0.045, 0.019, 0.045, 12)
    }
    ring(bench, iron, x, 0.278, 0, 0.159, 0.018, 16).rotation.y = PI / 2
    ring(bench, brass, x, 0.278, 0, 0.089, 0.01, 16).rotation.y = PI / 2
    for (const s of [-1, 1]) rod(bench, brass, [x, 0.278, 0.089 * s], [x, 0.278, 0.208 * s], 0.011, 6)
    for (let i = 0; i < 5; i++) ball(bench, brass, x, 0.605 + i * 0.101, -0.246 - i * 0.012, 0.012, 0.012, 0.007, 8)
    box(bench, wood, x, 0.724, -0.031, 0.093, 0.038, 0.428, 0.017, 1)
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
  yield
  combine(bench)
  for (const z of [-14, -8, 10, 16]) {
    const other = bench.clone()
    other.position.z = z
    scene.add(other)
  }
  box(bay, limestone, 3.34, 0.014, 3, 0.32, 0.03, 6)
  box(bay, stone, 3.33, -0.377, 3, 0.33, 0.74, 6)
  for (let j = 0; j < 6; j++) {
    box(bay, stone, 3.34, 0.03, j, 0.3, 0.002, 0.011)
    box(bay, iron, 3.2, 0.032, j + 0.5, 0.02, 0.003, 0.98)
  }
  box(bay, iron, 6, -0.74, 3, 5, 0.18, 6)
  yield
  if (withTrain) carriage(bay, wood, oak, brass, iron, steel)
  yield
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
  yield
  office(scene, wood, oak, brass, iron)
  if (withTrain) {
    yield
    const detailing = group(scene, 3.74, 0, 4)
    detailing.rotation.y = -PI / 2
    const frame = group(detailing, 0, 0.454, 0.094)
    casement(frame, 0, 1)
    const rail = group(frame, 0, -0.454, -0.044)
    marquetry(rail, 0, 0.64, 0.951, 0.825)
    frame.traverse((o) => {
      if (o.isMesh) o.material = o.material === cross ? oak : o.material.metalness > 0.2 ? brass : wood
    })
    combine(frame)
    for (const piece of [...frame.children]) {
      if (!piece.isMesh) continue
      for (const [from, count] of [
        [-7, 4],
        [-3, 2],
        [-1, 2],
        [1, 3],
      ]) {
        const repeated = new T.InstancedMesh(piece.geometry, piece.material, count)
        repeated.castShadow = repeated.receiveShadow = true
        for (let i = 0; i < count; i++) repeated.setMatrixAt(i, new T.Matrix4().makeTranslation((from + i) * 1.2, 0, 0))
        frame.add(repeated)
      }
      frame.remove(piece)
    }
    const plaque = glow(
      '#eee1b3',
      canvas(420, 186, (c) => {
        c.fillStyle = '#231e18'
        c.fillRect(0, 0, 420, 186)
        c.lineWidth = 6
        c.strokeStyle = '#eac78d'
        c.strokeRect(6, 6, 408, 174)
        c.fillStyle = '#ffedbd'
        c.textAlign = 'center'
        c.font = 'bold 85px Georgia'
        c.fillText('FIRST', 210, 121)
      }),
    )
    for (const x of [-6, 0]) {
      box(detailing, brass, x, 0.684, 0.079, 0.352, 0.161, 0.019, 0.006)
      flat(detailing, plaque, x, 0.684, 0.089, 0.334, 0.149)
    }
  }
  yield
  const sign = group(scene, -0.55, 3.72, -1.35)
  for (const x of [-1.32, 1.32]) box(sign, iron, x, 1, -0.65, 0.071, 0.081, 6)
  for (const x of [-1.32, 1.32]) rod(sign, iron, [x, 0.31, 0], [x, 1, 0], 0.022)
  box(sign, iron, 0, 0, 0, 3.61, 0.76, 0.13, 0.05)
  for (const s of [1, -1]) {
    for (const x of [-1.72, 1.72]) ball(sign, brass, x, 0.303 * s, 0.065, 0.02, 0.02, 0.01, 8)
    box(sign, brass, 0, 0.37 * s, 0, 3.56, 0.024, 0.144, 0.007, 1)
    ring(sign, brass, 1.32 * s, 0.483, 0, 0.07, 0.013, 16)
    ring(sign, iron, 1.32 * s, 0.39, 0, 0.044, 0.019, 14).rotation.y = PI / 2
    for (const h of [0.579, 0.824]) cylinder(sign, brass, s * 1.32, h, 0, 0.037, 0.034, 0.037, 10)
  }
  const enamel = canvas(1536, 320, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 320)
    g.addColorStop(0, '#080e10')
    g.addColorStop(0.27, '#32433a')
    g.addColorStop(1, '#132322')
    c.fillStyle = g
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
    c.globalCompositeOperation = 'overlay'
    c.globalAlpha = 0.6
    c.drawImage(wear.image, 0, 0, 1536, 320)
  })
  const face = new T.MeshStandardMaterial({
    map: enamel,
    roughness: 0.44,
    metalness: 0.18,
    emissiveMap: enamel,
    emissive: 0x937a54,
  })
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
      const patina = c.createRadialGradient(217, 212, 50, 256, 256, 246)
      patina.addColorStop(0, '#fff9da')
      patina.addColorStop(0.77, '#ead4a8')
      patina.addColorStop(1, '#8c744d')
      c.fillStyle = patina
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
      c.font = 'italic 21px Georgia'
      c.fillText('Morrowfen', 0, -78)
      c.font = '18px Georgia'
      c.fillText('V. R.', 0, 88)
      for (const radius of [130, 138, 225]) {
        c.beginPath()
        c.arc(0, 0, radius, 0, PI * 2)
        c.stroke()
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
  for (const s of [-1, 1]) {
    ring(clock, brass, 0, 0, s * 0.164, 0.562, 0.01)
    ring(clock, iron, 0, 0, s * 0.163, 0.632, 0.021)
    cylinder(clock, brass, 0, 0.622 * s, 0, 0.146, 0.079, 0.143, 18)
    ball(clock, iron, 0, 0.694 * s, 0, 0.065, 0.091, 0.064, 12)
  }
  for (const [x, y, r] of [
    [-0.332, 1.222, 0.132],
    [-0.73, 1.154, 0.197],
    [-0.997, 1.078, 0.072],
  ])
    ring(clock, iron, x, y, 0, r, 0.025, 16)
  combine(sign)
  combine(clock)
}
function carriage(bay, wood, oak, brass, iron, steel) {
  const panes = glazing(true)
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
    box(car, wood, x, 1.864, 0.048, 1.054, 1.38, 0.036)
    box(car, oak, x, 1.864, 0.072, 1.007, 1.323, 0.028)
    flat(car, panes[i % 3], x, 1.864, 0.091, 0.881, 1.218)
    for (const s of [-1, 1]) {
      box(car, wood, x + 0.548 * s, 1.321, 0.061, 0.041, 2.56, 0.034)
      box(car, brass, x + 0.442 * s, 0.64, 0.07, 0.013, 0.72, 0.019)
      box(car, brass, x, 0.64 + 0.36 * s, 0.07, 0.88, 0.013, 0.019)
    }
    box(car, wood, x, 2.179, 0.094, 1.02, 0.055, 0.014)
    if (i === 2) {
      rod(car, brass, [x + 0.345, 0.83, 0.103], [x + 0.345, 1.013, 0.103], 0.022)
      box(car, steel, x, -0.038, 0.174, 1.038, 0.061, 0.342)
    }
  }
}
