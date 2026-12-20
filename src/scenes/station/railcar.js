import * as T from 'three'
import {
  wood as walnut,
  cross,
  leather,
  ball,
  box,
  canvas,
  combine,
  cylinder,
  flat,
  group,
  PI,
  ring,
  rod,
  surface,
  wear,
  wire,
} from '../../engine/geometry/kit'
import { casement, marquetry } from '../train/fittings'
import { wool } from '../train/textiles'
import { finish, patina } from './finishes'
import { glazing } from './glazing'

function repeat(parent, unit, positions) {
  combine(unit)
  unit.updateWorldMatrix(true, true)
  const inv = parent.matrixWorld.clone().invert()
  unit.traverse((part) => {
    if (!part.isMesh) return
    const transform = inv.clone().multiply(part.matrixWorld)
    const model = new T.InstancedMesh(part.geometry, part.material, positions.length)
    model.castShadow = part.castShadow
    model.receiveShadow = true
    positions.forEach((x, i) => model.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0, 0).multiply(transform)))
    parent.add(model)
  })
  unit.removeFromParent()
}

function sheet() {
  const moisture = canvas(512, 512, (c) => {
    c.fillStyle = '#7b7b7b'
    c.fillRect(0, 0, 512, 512)
    c.globalAlpha = 0.23
    c.drawImage(wear.image, 0, 0, 512, 512)
    for (let i = 0; i < 3500; i++) {
      const x = Math.random() * 512,
        y = Math.random() * 512,
        r = Math.random() ** 3 * 1.43 + 0.3
      c.fillStyle = i % 2 ? '#ddd' : '#555'
      c.beginPath()
      c.ellipse(x, y, r, r * (i % 19 ? 1.4 : 8), 0, 0, 2 * PI)
      c.fill()
    }
  })
  moisture.colorSpace = T.NoColorSpace
  return new T.MeshStandardMaterial({
    color: '#7e9191',
    roughnessMap: moisture,
    roughness: 0.38,
    metalness: 0.62,
    bumpMap: moisture,
    bumpScale: 0.017,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  })
}

function body(car, { iron, steel, brass, wood, claret, cream }) {
  box(car, iron, 0, 0.032, -1.328, 11.86, 0.232, 2.718, 0.039, 1)
  box(car, wood, 0, 1.38, -2.596, 11.855, 2.68, 0.088)
  box(car, wood, 0, 2.625, -1.3, 11.88, 0.185, 2.652)
  box(car, iron, 0, 2.739, -1.304, 11.94, 0.117, 2.884, 0.036, 1)
  const roof = cylinder(car, steel, 0, 2.758, -1.31, 1.391, 11.886, 1.391, 32)
  roof.rotation.z = PI / 2
  roof.scale.x = 0.27
  for (const x of [-5.91, -4.81, 4.81, 5.91]) box(car, wood, x, 1.34, -1.298, 0.047, 2.66, 2.595)
  for (const [y, w, h, z, m] of [
    [0.16, 9.61, 0.087, 0.042, wood],
    [0.206, 9.61, 0.012, 0.064, brass],
    [1.076, 9.61, 0.108, 0.053, wood],
    [1.117, 9.61, 0.016, 0.083, brass],
    [1.188, 9.61, 0.13, 0.02, cream],
    [2.501, 9.61, 0.115, 0.02, cream],
    [2.565, 11.876, 0.112, 0.041, wood],
    [2.623, 11.888, 0.025, 0.073, brass],
    [2.664, 11.895, 0.051, 0.082, iron],
    [2.684, 11.9, 0.009, 0.109, brass],
  ]) {
    box(car, m, 0, y, z, w, h, 0.066)
  }
  box(car, claret, 0, 0.601, -0.036, 9.65, 1.114, 0.115)
  for (let i = 0; i <= 8; i++) {
    const x = -4.8 + i * 1.2
    box(car, cream, x, 1.848, -0.018, 0.308, 1.397, 0.145)
    box(car, wood, x, 0.614, 0.034, 0.09, 0.836, 0.04)
    box(car, claret, x, 1.34, 0.058, 0.072, 2.55, 0.041)
    for (const s of [-1, 1]) box(car, brass, x + s * 0.028, 1.35, 0.081, 0.006, 2.487, 0.009)
  }
}

function panel(car, { wood, brass, oak, glass, claret }) {
  const unit = group(car)
  const frame = group(unit, 0, 0.446, 0.058)
  casement(frame, 0, 1.023)
  const inlay = group(unit, 0, 0, 0.058)
  marquetry(inlay, 0, 0.626, 1.042, 0.83)
  unit.traverse((o) => {
    if (o.isMesh) o.material = o.material === cross ? oak : o.material.metalness > 0.2 ? brass : wood
  })
  box(unit, wood, 0, 0.623, 0.021, 1.075, 0.834, 0.053, 0.022, 1)
  box(unit, claret, 0, 0.623, 0.053, 0.988, 0.754, 0.032, 0.013, 1)
  for (const s of [-1, 1]) {
    box(unit, brass, s * 0.498, 0.623, 0.065, 0.012, 0.755, 0.012)
    box(unit, brass, 0, 0.623 + s * 0.38, 0.065, 0.996, 0.011, 0.011)
    box(unit, wood, s * 0.448, 1.852, -0.019, 0.048, 1.34, 0.19)
  }
  flat(unit, glass, 0, 1.855, 0.051, 0.914, 1.314)
  const positions = Array.from({ length: 8 }, (_, i) => (i - 3.5) * 1.2)
  repeat(car, unit, positions)
}

function upholstery(p, mats, s) {
  const { hide, wood, oak, brass } = mats
  const bench = group(p, s * 1.068, 0, -1.29)
  bench.rotation.y = (-s * PI) / 2
  box(bench, wood, 0, 0.558, 0, 2.29, 0.87, 0.117, 0.048, 1)
  box(bench, oak, 0, 1.057, 0.005, 2.21, 1.12, 0.143, 0.042, 1)
  box(bench, hide, 0, 0.607, 0.291, 2.132, 0.163, 0.627, 0.074, 2)
  surface(bench, hide, 78, 34, (u, v) => {
    const a = (u - 0.5) * PI * 18,
      b = (v - 0.5) * PI * 6
    const diamond = (1 - Math.abs(Math.cos((a + b) / 2)) ** 11) * (1 - Math.abs(Math.cos((a - b) / 2)) ** 11)
    const edge = Math.sin(v * PI) ** 0.3 * Math.sin(u * PI) ** 0.18
    return [(u - 0.5) * 2.104, 0.646 + v * 0.895, 0.084 + (0.081 + 0.034 * diamond) * edge + 0.056 * (1 - v)]
  })
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 9; i++)
      if ((i + j) % 2 === 1) {
        ball(bench, hide, (i - 4) * 0.233, 0.795 + j * 0.297, 0.194 + 0.029 * (1 - j), 0.018, 0.018, 0.014, 7)
      }
  for (const side of [-1, 1]) {
    box(bench, wood, side * 1.08, 0.77, 0.315, 0.104, 0.26, 0.589, 0.048, 1)
    box(bench, hide, side * 1.082, 0.925, 0.315, 0.117, 0.09, 0.61, 0.041, 1)
  }
  box(bench, oak, 0, 1.573, 0.026, 2.245, 0.057, 0.184, 0.016, 1)
  box(bench, brass, 0, 1.57, 0.118, 2.214, 0.009, 0.012)
}

function salon(car, mats) {
  const { wood, brass, oak, shade, glow, velvet } = mats
  const unit = group(car)
  const illuminated = canvas(512, 256, (c) => {
    const g = c.createRadialGradient(326, 101, 0, 290, 125, 240)
    g.addColorStop(0, '#ffdba2')
    g.addColorStop(0.26, '#e3a464')
    g.addColorStop(0.69, '#804625')
    g.addColorStop(1, '#31170d')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 256)
    c.globalCompositeOperation = 'overlay'
    c.drawImage(wear.image, 0, 0, 512, 256)
  })
  const lining = finish(walnut, '#8e6147', 0.74)
  lining.emissive.set('#b58451')
  lining.emissiveMap = illuminated
  box(unit, wood, 1.192, 1.335, -1.273, 0.059, 2.46, 2.555)
  box(unit, oak, 0, 1.552, -2.49, 2.292, 1.67, 0.078)
  for (const s of [-1, 1]) {
    upholstery(unit, mats, s)
    const wall = group(unit, s * 1.143, 1.945, -1.293)
    wall.rotation.y = (-s * PI) / 2
    for (const z of [0.076, 0.214, 0.335]) rod(wall, brass, [-1.074, 0.289, z], [1.074, 0.289, z], 0.009, 7)
    for (const x of [-1.047, 0.011, 1.047]) {
      wire(
        wall,
        brass,
        [
          [x, 0.115, 0.018],
          [x, 0.157, 0.133],
          [x, 0.223, 0.284],
          [x, 0.303, 0.359],
          [x, 0.375, 0.357],
        ],
        0.012,
        false,
        10,
        6,
      )
    }
    flat(wall, lining, 0, 0, 0, 2.411, 1.159)
    box(wall, brass, 0, 0.246, 0.014, 2.327, 0.01, 0.009)
    box(wall, brass, 0, -0.298, 0.014, 2.327, 0.01, 0.009)
    for (const x of [-1.1, -0.478, 0.478, 1.1]) {
      box(wall, oak, x, -0.01, 0.021, 0.046, 0.699, 0.035)
      box(wall, brass, x, -0.01, 0.041, 0.008, 0.599, 0.008)
    }
    for (const h of [0.32, -0.315]) box(wall, oak, 0, h, 0.013, 2.33, 0.06, 0.044)
    const x = s * 0.585
    box(wall, mats.claret, -0.431, 0.387, 0.167, 0.636, 0.182, 0.274, 0.033, 1)
    for (const x of [-0.633, -0.266]) box(wall, brass, x, 0.388, 0.169, 0.026, 0.189, 0.278, 0.01, 1)
    box(unit, wood, x, 1.547, -2.43, 1.07, 1.424, 0.07)
    box(unit, brass, x, 1.549, -2.391, 0.973, 1.306, 0.012)
    flat(unit, shade, x, 1.549, -2.383, 0.938, 1.275)
    for (const t of [-1, 1]) box(unit, oak, x + t * 0.162, 1.55, -2.367, 0.022, 1.302, 0.04)
    box(unit, oak, x, 1.94, -2.36, 0.99, 0.046, 0.058)
    const drape = group(unit, x + s * 0.436, 1.134, -0.127)
    surface(drape, velvet, 28, 16, (u, v) => {
      const gather = Math.exp(-((v - 0.38) ** 2) * 39)
      const pleat = 2 * PI * (u * 4.35 + 0.07 * Math.sin(v * 5 + u * 6))
      const depth = 0.026 * Math.sin(pleat) + 0.009 * Math.cos(2 * pleat)
      return [
        -s * (u - 0.29) * (0.259 + 0.074 * v - 0.16 * gather),
        v * 1.405,
        0.016 * Math.sin(v * PI) + (1 - 0.4 * gather) * depth,
      ]
    })
    box(drape, brass, -s * 0.026, 0.539, 0.015, 0.135, 0.041, 0.053, 0.015, 1)
    wire(
      drape,
      brass,
      [
        [-s * 0.031, 0.543, 0.039],
        [-s * 0.055, 0.508, 0.041],
        [-s * 0.063, 0.444, 0.019],
      ],
      0.004,
      false,
      8,
      6,
    )
    cylinder(drape, brass, -s * 0.063, 0.419, 0.019, 0.006, 0.071, 0.019, 8)
    rod(unit, brass, [s * 0.58, 2.438, -0.121], [s * 1.097, 2.438, -0.121], 0.012)
  }
  const lamp = group(unit, 0.268, 1.978, -0.698)
  const board = group(unit, 0, 0.983, -0.524)
  box(board, oak, 0, 0, 0, 0.918, 0.065, 0.67, 0.031, 1)
  box(board, brass, 0, -0.014, 0, 0.922, 0.012, 0.672, 0.005, 1)
  cylinder(board, brass, 0, -0.415, 0, 0.054, 0.807, 0.085, 12)
  cylinder(board, brass, 0.108, 0.048, -0.124, 0.096, 0.023, 0.103, 16)
  cylinder(board, brass, 0.108, 0.173, -0.124, 0.014, 0.247, 0.038, 10)
  cylinder(board, mats.hide, 0.108, 0.365, -0.124, 0.123, 0.142, 0.168, 22)
  cylinder(board, glow, 0.108, 0.296, -0.124, 0.161, 0.012, 0.167, 22)
  ball(board, brass, 0.108, 0.441, -0.124, 0.026, 0.026, 0.026, 9)
  box(board, shade, -0.175, 0.043, 0.062, 0.279, 0.017, 0.353, 0.006, 1).rotation.y = 0.27
  cylinder(lamp, brass, 0, 0.39, 0, 0.018, 0.463, 0.018, 10)
  ball(lamp, glow, 0, 0.016, 0, 0.142, 0.161, 0.142, 16)
  cylinder(lamp, brass, 0, 0.141, 0, 0.048, 0.079, 0.158, 20)
  ring(lamp, brass, 0, -0.014, 0, 0.143, 0.009, 20).rotation.x = PI / 2
  ball(lamp, brass, 0, -0.146, 0, 0.039, 0.053, 0.039, 10)
  repeat(car, unit, [-3.6, -1.2, 1.2, 3.6])
}

export function* railcar(scene, mats) {
  yield
  const car = group(scene, 3.74, 0, -0.66)
  car.rotation.y = -PI / 2
  const claret = finish(walnut, '#c15848', 0.38)
  const cream = patina('#d7c398', 0.8, 0.13, 0.005)
  const hide = finish(leather, '#45634e', 0.49)
  const velvet = finish(wool, '#9b362b', 0.77)
  velvet.side = T.DoubleSide
  velvet.emissive.set('#260807')
  hide.emissive.set('#0a1812')
  const light = canvas(256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#3e342c')
    g.addColorStop(0.48, '#dcb887')
    g.addColorStop(1, '#413226')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 256)
    c.globalAlpha = 0.27
    c.drawImage(wear.image, 0, 0, 256, 256)
  })
  const shade = new T.MeshBasicMaterial({ map: light, color: '#edc192' })
  const glow = new T.MeshBasicMaterial({ color: new T.Color('#ffd394').multiplyScalar(4) })
  const materials = { ...mats, cream, claret, hide, velvet, glow, shade, glass: sheet() }
  body(car, materials)
  yield
  salon(car, materials)
  yield
  vestibule(car, materials)
  runningGear(car, materials)
  yield
  combine(car)
  const next = car.clone()
  next.position.z -= 12
  next.traverse((o) => {
    o.castShadow = false
  })
  scene.add(next)
  yield
  panel(car, materials)
  yield
  const frame = group(next)
  box(frame, mats.wood, 0, 0.617, 0.041, 1.016, 0.789, 0.049, 0.017, 1)
  box(frame, claret, 0, 0.617, 0.066, 0.963, 0.753, 0.024, 0.008, 1)
  for (const s of [-1, 1]) {
    box(frame, mats.oak, 0.481 * s, 1.856, 0.021, 0.097, 1.392, 0.129, 0.017, 1)
    box(frame, mats.oak, 0, 1.856 + s * 0.648, 0.021, 0.902, 0.097, 0.129, 0.017, 1)
    box(frame, mats.brass, s * 0.444, 1.867, 0.093, 0.014, 1.226, 0.018)
    box(frame, mats.brass, 0, 1.868 + s * 0.593, 0.093, 0.893, 0.015, 0.018)
    box(frame, mats.brass, s * 0.468, 0.621, 0.082, 0.011, 0.699, 0.009)
    box(frame, mats.brass, 0, 0.621 + s * 0.349, 0.082, 0.936, 0.011, 0.009)
  }
  box(frame, mats.wood, 0, 2.172, 0.033, 0.911, 0.047, 0.083)
  flat(frame, materials.glass, 0, 1.862, 0.029, 0.9, 1.285)
  repeat(
    next,
    frame,
    Array.from({ length: 8 }, (_, i) => (i - 3.5) * 1.2),
  )
  const end = next.clone()
  end.position.z = car.position.z + 12
  scene.add(end)
  yield
  coaches(scene, materials)
}

function vestibule(car, { wood, oak, steel, iron, brass, glass, claret }) {
  const unit = group(car)
  const frosting = canvas(512, 640, (c) => {
    c.fillStyle = '#192020'
    c.fillRect(0, 0, 512, 640)
    c.fillStyle = '#6f6253'
    c.fillRect(12, 12, 488, 616)
    const light = c.createRadialGradient(196, 131, 2, 222, 191, 433)
    light.addColorStop(0, '#ffdda1')
    light.addColorStop(0.35, '#b48a56')
    light.addColorStop(1, '#32291f')
    c.fillStyle = light
    c.fillRect(22, 22, 468, 596)
    for (let i = 0; i < 290; i++) {
      c.fillStyle = 'rgba(53,47,34,' + Math.random() * 0.3 + ')'
      c.fillRect(22 + Math.random() * 469, 22, 2, 596)
    }
    c.strokeStyle = '#fff1b7'
    c.lineWidth = 4
    c.strokeRect(42, 42, 428, 556)
    c.translate(256, 312)
    c.textAlign = 'center'
    c.fillStyle = '#ffe39b'
    c.font = 'italic bold 86px Georgia'
    c.fillText('V R', 0, 28)
    for (const r of [116, 126]) {
      c.beginPath()
      c.ellipse(0, 0, r, r * 1.19, 0, 0, 2 * PI)
      c.stroke()
    }
    for (const s of [1, -1])
      for (let j = 0; j < 4; j++) {
        c.beginPath()
        c.moveTo(s * 129, 28 - j * 15)
        c.quadraticCurveTo(s * 170, 31 - 15 * j, s * (175 + 8 * j), -16 - j * 15)
        c.stroke()
      }
  })
  const sign = canvas(640, 128, (c) => {
    c.fillStyle = '#211814'
    c.fillRect(0, 0, 640, 128)
    c.lineWidth = 4
    c.strokeStyle = '#d4b26f'
    c.strokeRect(9, 9, 622, 110)
    c.font = 'bold 51px Georgia'
    c.fillStyle = '#ffe7a7'
    c.textAlign = 'center'
    c.letterSpacing = '6px'
    c.fillText('FIRST CLASS', 323, 82)
  })
  box(unit, iron, 0, 1.334, -0.058, 1.096, 2.641, 0.096, 0.01, 1)
  box(unit, wood, 0, 1.32, 0.012, 0.938, 2.48, 0.081, 0.012, 1)
  box(unit, claret, 0, 1.311, 0.051, 0.864, 2.446, 0.044, 0.008, 1)
  for (const s of [-1, 1]) {
    box(unit, brass, s * 0.403, 1.306, 0.074, 0.01, 2.376, 0.008)
    box(unit, oak, s * 0.501, 1.3, 0.047, 0.068, 2.523, 0.111, 0.011, 1)
    box(unit, brass, s * 0.51, 1.294, 0.102, 0.009, 2.48, 0.009)
    wire(
      unit,
      brass,
      [
        [s * 0.493, 0.527, 0.104],
        [s * 0.487, 0.588, 0.174],
        [s * 0.487, 1.254, 0.178],
        [s * 0.493, 1.321, 0.104],
      ],
      0.018,
      false,
      16,
      9,
    )
    for (const y of [0.533, 1.314])
      cylinder(unit, brass, s * 0.49, y, 0.11, 0.033, 0.019, 0.035, 14).rotation.x = PI / 2
  }
  box(unit, wood, 0, 0.501, 0.076, 0.722, 0.678, 0.073, 0.021, 1)
  box(unit, brass, 0, 0.501, 0.111, 0.625, 0.56, 0.014, 0.006, 1)
  box(unit, claret, 0, 0.501, 0.121, 0.61, 0.542, 0.019, 0.008, 1)
  box(unit, oak, 0, 1.689, 0.081, 0.766, 1.101, 0.078, 0.028, 2)
  box(unit, brass, 0, 1.689, 0.112, 0.706, 1.038, 0.036, 0.016, 1)
  flat(unit, new T.MeshBasicMaterial({ map: frosting }), 0, 1.689, 0.131, 0.682, 1.014)
  flat(unit, glass, 0, 1.689, 0.135, 0.682, 1.014)
  box(unit, brass, 0, 2.354, 0.082, 0.578, 0.124, 0.033, 0.012, 1)
  flat(
    unit,
    new T.MeshStandardMaterial({ map: sign, roughness: 0.48, emissive: 0x835b35, emissiveMap: sign }),
    0,
    2.354,
    0.1,
    0.547,
    0.107,
  )
  box(unit, brass, 0.316, 0.964, 0.082, 0.089, 0.215, 0.024, 0.011, 1)
  cylinder(unit, iron, 0.316, 0.929, 0.1, 0.011, 0.019, 0.01, 10).rotation.x = PI / 2
  wire(
    unit,
    brass,
    [
      [0.316, 1.022, 0.091],
      [0.316, 1.022, 0.173],
      [0.279, 1.022, 0.19],
      [0.166, 1.022, 0.193],
    ],
    0.019,
    false,
    14,
    10,
  )
  ball(unit, brass, 0.166, 1.022, 0.193, 0.025, 0.021, 0.022, 12)
  for (const y of [0.351, 1.385, 2.196]) cylinder(unit, brass, -0.452, y, 0.088, 0.016, 0.133, 0.016, 12)
  box(unit, steel, 0, 0.031, 0.183, 0.981, 0.054, 0.327, 0.014, 1)
  for (let i = 0; i < 5; i++) box(unit, brass, 0, 0.058, 0.142 + i * 0.044, 0.956, 0.006, 0.013)
  repeat(car, unit, [-5.357, 5.357])
}

function runningGear(car, { iron, steel, brass }) {
  const bogie = group(car)
  for (const s of [-1, 1]) {
    const axle = group(bogie, 0.682 * s, -0.378, -0.401)
    cylinder(axle, iron, 0, 0, 0, 0.284, 0.114, 0.284, 24).rotation.x = PI / 2
    ring(axle, steel, 0, 0, 0.046, 0.266, 0.024, 24)
    cylinder(axle, steel, 0, 0, 0.094, 0.083, 0.151, 0.092, 16).rotation.x = PI / 2
    box(axle, iron, 0, 0.093, 0.179, 0.207, 0.294, 0.119, 0.017, 1)
    for (const d of [-1, 1]) ball(axle, brass, 0.061 * d, 0.026, 0.244, 0.017, 0.017, 0.012, 7)
  }
  box(bogie, steel, 0, -0.217, -0.186, 2.03, 0.104, 0.075)
  for (let i = 0; i < 3; i++) box(bogie, iron, 0, -0.274 - i * 0.025, -0.16, 1.21 - i * 0.16, 0.02, 0.077)
  repeat(car, bogie, [-3.838, 3.838])
  for (const z of [-0.4, -2.208]) {
    box(car, steel, 0, -0.632, z, 12, 0.062, 0.069)
    box(car, iron, 0, -0.592, z, 12, 0.026, 0.098)
  }
  for (const s of [-1, 1]) {
    box(car, iron, 5.983 * s, 1.325, -1.287, 0.146, 2.506, 1.29)
    for (let j = 0; j < 4; j++) box(car, steel, s * (5.933 + j * 0.034), 1.324, -1.287, 0.012, 2.548, 1.361)
    rod(car, iron, [s * 5.862, 0.082, -0.06], [s * 5.862, 2.66, -0.06], 0.026)
  }
}

function coaches(scene, mats) {
  const { wood, oak, brass } = mats
  const coach = group(scene, 3.74, 0, -24.66)
  coach.rotation.y = -PI / 2
  const glass = glazing(true)
  body(coach, mats)
  for (let i = 1; i < 9; i++) {
    const x = (i - 4.5) * 1.2
    box(coach, wood, x, 1.855, 0.028, 1.026, 1.41, 0.066)
    box(coach, oak, x, 1.855, 0.065, 0.959, 1.312, 0.03)
    flat(coach, glass[i % 3], x, 1.856, 0.09, 0.879, 1.199)
    box(coach, wood, x, 2.165, 0.093, 0.922, 0.042, 0.052)
    for (const s of [-1, 1]) {
      box(coach, brass, x + 0.46 * s, 0.617, 0.043, 0.011, 0.682, 0.02)
      box(coach, brass, x, 0.617 + 0.34 * s, 0.043, 0.928, 0.011, 0.02)
    }
  }
  combine(coach)
  for (const x of [-5.352, 5.352]) box(coach, wood, x, 1.357, 0, 1.045, 2.6, 0.116)
  for (const z of [-36.66, 23.34]) {
    const copy = coach.clone()
    copy.position.z = z
    copy.traverse((o) => {
      o.castShadow = false
    })
    scene.add(copy)
  }
}
