import { finish, patina } from './finishes'
import { wool as tweed } from '../train/textiles'
import { strap, wear, ring, cylinder } from '../../engine/geometry/kit'
import { portrait } from './portrait'
import * as T from 'three'
import { ball, box, canvas, combine, flat, group, PI, shadow, surface, wire } from '../../engine/geometry/kit'
import { waxSeal } from '../train/seal'

const cloth = (color, specular = 0x141111, shininess = 13) => new T.MeshPhongMaterial({ color, specular, shininess })
const { sin, cos } = Math

function garment(parent, material, profile, folds = 0) {
  const n = profile.length - 1
  return surface(parent, material, 64, n * 3, (u, v) => {
    const i = Math.min(n - 1, Math.floor(n * v)),
      a = profile[i],
      b = profile[i + 1]
    const sample = (k) => T.MathUtils.lerp(a[k] || 0, b[k] || 0, v * n - i)
    const y = sample(0),
      w = sample(1),
      d = sample(2),
      z = sample(3)
    const angle = u * 2 * PI
    const waist = Math.exp(-Math.pow((y - 1.08) * 10, 2))
    const vertical =
      (sin(14 * angle + y * 1.7) * 0.63 + 0.23 * cos(19 * angle - y * 4) + 0.29 * sin(27 * angle)) * (1 - 0.57 * v)
    const crease = folds * (vertical + waist * (0.51 * cos(3 * angle + y * 53) + 0.36 * sin(angle * 4 - y * 92)))
    return [(w + crease) * sin(angle), y, z + (d + crease) * cos(angle)]
  })
}

function sleeve(parent, s, wool, band, shirt, gold) {
  const extra = s === 1 ? 0.007 : -0.004
  const profile = [
    [0.159, 1.437, 0.005, 0.001, 0],
    [0.178, 1.424, 0.008, 0.049, 0.1],
    [0.194, 1.399, 0.008, 0.067, 0.15],
    [0.204, 1.344, 0.008, 0.076, 0.2],
    [0.214, 1.297, 0.011, 0.073, 0.23],
    [0.221, 1.212, 0.029, 0.067, 0.24],
    [0.227, 1.151, 0.041, 0.067, 0.31],
    [0.233, 1.097, 0.055, 0.064, 0.57],
    [0.237, 1.071, 0.084, 0.068, 1.2],
    [0.238, 1.079, 0.124, 0.071, 1.94],
    [0.236, 1.102, 0.168, 0.066, 2.07],
    [0.234, 1.127, 0.211, 0.059, 2.07],
    [0.236, 1.154, 0.255, 0.052, 2.07],
  ]
  surface(parent, wool, 36, 48, (u, v) => {
    const a = u * 2 * PI,
      i = Math.min(11, Math.floor(v * 12))
    const [x, y, z, r, t] = profile[i].map((d, k) => T.MathUtils.lerp(d, profile[i + 1][k], v * 12 - i))
    const pinch = Math.exp(-((v - 0.58) ** 2) / 0.063)
    const radius =
      r *
      (1 +
        0.042 * cos(5 * a + v * 3) +
        (0.024 + 0.083 * pinch) * cos(58 * v + 3 * sin(a + 0.3)) +
        0.016 * sin(11 * a - 14 * v))
    return [x * s + radius * cos(a), y + extra * v + radius * sin(a) * sin(t), z + radius * sin(a) * cos(t)]
  })
  const cuff = group(parent, 0.236 * s, 1.151 + extra, 0.251)
  cuff.rotation.x = 1.052
  cylinder(cuff, band, 0, 0, 0, 0.054, 0.066, 0.063, 32)
  for (const y of [-0.026, 0.023]) ring(cuff, gold, 0, y, 0, 0.057 - y * 0.127, 0.0012, 30).rotation.x = PI / 2
  cylinder(cuff, shirt, 0, 0.035, 0, 0.039, 0.016, 0.043, 26)
  for (const y of [-0.015, 0.005]) ball(cuff, gold, 0.052 * s, y, 0.021, 0.006, 0.006, 0.006, 10)
}

function finger(parent, hand, path, width) {
  const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)))
  const n = 36
  const frames = curve.computeFrenetFrames(n, false)
  const centers = curve.getSpacedPoints(n)
  const length = curve.getLength()
  surface(parent, hand, 14, n, (u, v) => {
    const j = Math.round(n * v)
    const a = u * 2 * PI
    const joint = Math.exp(-((v - 0.65) ** 2) * 210)
    const tip = Math.max(0, 1 - ((1 - v) * length) / (width * 0.84))
    const cap = Math.sqrt(1 - tip * tip)
    const r = width * (1.11 - v * 0.18 + joint * 0.12 - 0.085 * Math.exp(-((v - 0.75) ** 2) * 1500)) * cap
    return centers[j].clone()
      .addScaledVector(frames.normals[j], r * cos(a))
      .addScaledVector(frames.binormals[j], r * sin(a) * 0.91)
      .toArray()
  })
}

function grip(board, side, hand) {
  const palm = group(board)
  palm.scale.setScalar(0.001)
  const left = side < 0
  ball(palm, hand, side * 232, -83, -49, 37, 38, 44, 24).rotation.x = 0.57
  if (left) {
    ball(palm, hand, -207, -65, -33, 47, 34, 26, 24).rotation.z = 0.38
    finger(palm, hand, [[-217, -70, -25], [-194, -51, -25], [-171, -26, -20], [-154, -15, -16]], 12)
    for (let i = 0; i < 4; i++) {
      const x = -172 - i * 20
      const y = [-39, -34, -43, -55][i]
      finger(palm, hand, [
        [x - 9, -67, -37], [x - 5, -79, -17], [x - 3, -81, 6],
        [x, -72, 19], [x + 3, y - 13, 19], [x + 8 - i, y, 13.8],
      ], [10, 10.1, 9.5, 8.4][i])
    }
  } else {
    ball(palm, hand, 236, -47, -35, 36, 53, 26, 24).rotation.z = -0.36
    finger(palm, hand, [[224, -57, -38], [210, -35, -21], [194, -8, -19], [181, 11, -15]], 12)
    for (let i = 0; i < 4; i++) {
      const y = [-1, -20, -39, -56][i]
      const x = [206, 197, 202, 213][i]
      const z = i < 2 ? 15 : 21
      finger(palm, hand, [
        [240, y - 23, -37], [252, y - 10, -18], [254, y - 4, 7],
        [241, y, z + 6], [x + 16, y + 4 - i * 1.3, z + 4], [x, y + 5 - i * 2.2, z - 1],
      ], [10, 10.5, 9.6, 8.4][i])
    }
  }
}

function paperGrain(c) {
  c.save()
  c.globalCompositeOperation = 'overlay'
  c.drawImage(wear.image, 0, 0, c.canvas.width, c.canvas.height)
  c.restore()
}
function papers(parent, hand, seam) {
  const board = group(parent, 0, 1.27, 0.338)
  board.rotation.set(-0.088, -0.062, 0.031)
  box(board, seam, 0, 0, 0, 0.478, 0.14, 0.01, 0.004)
  for (const s of [-1, 1]) grip(board, s, hand)
  combine(board)
  const lettering = canvas(1536, 384, (c) => {
    const paper = c.createRadialGradient(841, 133, 24, 720, 208, 825)
    paper.addColorStop(0, '#ffefd2')
    paper.addColorStop(0.74, '#f3dfbc')
    paper.addColorStop(1, '#af875e')
    c.fillStyle = paper
    c.fillRect(0, 0, 1536, 384)
    c.strokeStyle = '#8b6838'
    for (const a of [11, 24]) {
      c.lineWidth = a === 11 ? 8 : 3
      c.strokeRect(a, a, 1536 - 2 * a, 384 - 2 * a)
    }
    c.fillStyle = '#261b14'
    c.font = 'bold 144px Georgia'
    c.textAlign = 'center'
    c.fillText('E. HAWTHORNE', 768, 224, 1220)
    c.fillStyle = '#976331'
    c.fillRect(430, 288, 676, 3)
    for (const x of [404, 1132]) {
      c.beginPath()
      c.arc(x, 289, 6, 0, 2 * PI)
      c.fill()
    }
    paperGrain(c)
  })
  flat(board, new T.MeshPhongMaterial({ map: lettering }), 0, 0, 0.006, 0.474, 0.136)
  const letter = group(board, 0.141, -0.089, 0.011)
  letter.rotation.z = 0.078
  letter.scale.setScalar(0.829)
  const paper = cloth('#dcb984')
  box(letter, paper, 0, 0, 0, 0.212, 0.124, 0.005, 0.002)
  const lines = canvas(640, 360, (c) => {
    const side = c.createLinearGradient(0, 0, 640, 360)
    side.addColorStop(0, '#eadab7')
    side.addColorStop(0.49, '#a78257')
    side.addColorStop(1, '#e4cfa9')
    c.fillStyle = side
    c.fillRect(0, 0, 640, 360)
    const fold = c.createLinearGradient(0, 0, 0, 360)
    fold.addColorStop(0, '#ffe7ba')
    fold.addColorStop(0.52, '#e2c699')
    fold.addColorStop(1, '#f2dcb9')
    c.fillStyle = fold
    c.strokeStyle = '#876942'
    c.lineWidth = 3
    c.shadowColor = '#49280789'
    c.shadowBlur = 12
    c.shadowOffsetY = 6
    for (const d of [1, -1]) {
      const y = d === 1 ? 360 : 0
      c.beginPath()
      c.moveTo(-8, y)
      c.lineTo(320, y - d * 196)
      c.lineTo(648, y)
      c.fill()
      c.stroke()
    }
    c.shadowColor = 'transparent'
    paperGrain(c)
  })
  flat(letter, new T.MeshPhongMaterial({ map: lines }), 0, 0, 0.0026, 0.209, 0.123)
  const seal = group(letter, 0, 0, 0.0028)
  seal.scale.setScalar(1.3)
  waxSeal(group(seal, 0, 0.135, 0.00283), seal)
  seal.traverse((o) => {
    if (o.isMesh) {
      o.material.onBeforeCompile = T.Material.prototype.onBeforeCompile
      o.material.customProgramCacheKey = T.Material.prototype.customProgramCacheKey
    }
  })
}

export function* coachman(scene) {
  const body = group(scene, -0.5, 0, -3.8)
  const wool = finish(tweed, '#455464'),
    band = finish(tweed, '#202636'),
    gold = patina('#dfa556', 0.61, 0.73, 0.002),
    boot = finish(strap, '#34241c', 0.39),
    scarf = finish(tweed, '#74222a'),
    shirt = finish(tweed, '#ebdfc3'),
    hand = finish(strap, '#714834', 0.69),
    piping = finish(strap, '#785231', 0.47)
  for (const material of [wool, band, scarf]) {
    material.map.repeat.set(6, 7)
    material.bumpMap.repeat.set(6, 7)
  }
  shadow(body, 0, 0.007, 0.03, 1.42, 1.02, 0.9)
  const chest = group(body)
  const arms = group(body)
  garment(
    chest,
    wool,
    [
      [0.488, 0, 0],
      [0.493, 0.231, 0.178],
      [0.51, 0.231, 0.179],
      [0.75, 0.217, 0.163],
      [0.955, 0.182, 0.135],
      [1.027, 0.165, 0.129],
      [1.096, 0.166, 0.133],
      [1.122, 0.168, 0.128],
      [1.146, 0.172, 0.134],
      [1.222, 0.192, 0.145],
      [1.304, 0.192, 0.151],
      [1.368, 0.202, 0.141],
      [1.408, 0.203, 0.123],
      [1.432, 0.181, 0.109],
      [1.449, 0.146, 0.103],
      [1.472, 0.091, 0.078],
      [1.486, 0.069, 0.061],
      [1.49, 0, 0],
    ],
    0.01,
  )
  for (const s of [-1, 1]) {
    yield
    const leg = group(body, s * 0.103, 0, s * 0.044)
    leg.rotation.y = s * 0.185
    garment(
      leg,
      band,
      [
        [0.043, 0.059, 0.065],
        [0.083, 0.062, 0.085],
        [0.153, 0.076, 0.091],
        [0.166, 0.066, 0.085],
        [0.19, 0.073, 0.078],
        [0.264, 0.074, 0.084],
        [0.422, 0.086, 0.085],
        [0.499, 0.081, 0.09],
        [0.523, 0.086, 0.088],
        [0.612, 0.082, 0.083, -s * 0.017],
        [0.82, 0.073, 0.076, -s * 0.044],
      ],
      0.005,
    )
    ball(leg, boot, 0, 0.069, 0.048, 0.067, 0.067, 0.142)
    box(leg, band, 0, 0.019, 0.05, 0.132, 0.037, 0.277, 0.032)
    shadow(leg, 0, 0.009, 0.045, 0.36, 0.65)
    sleeve(arms, s, wool, band, shirt, gold)
  }
  yield
  const roll = finish(tweed, '#2f3b49', 0.68)
  const lining = finish(tweed, '#ad4541', 0.51)
  const facing = finish(tweed, '#526071', 0.74)
  for (const m of [roll, lining, facing, shirt]) {
    m.side = T.DoubleSide
  }
  surface(chest, roll, 44, 8, (u, v) => {
    const a = (u - 0.5) * PI * 1.34
    return [(0.111 - 0.036 * v) * sin(a), 1.449 + 0.058 * v - 0.014 * cos(a), -(0.114 - 0.033 * v) * cos(a)]
  })
  garment(
    chest,
    shirt,
    [
      [1.403, 0.081, 0.071, 0.016],
      [1.453, 0.083, 0.084, 0.013],
      [1.49, 0.072, 0.069, 0.012],
      [1.504, 0.062, 0.063, 0.008],
      [1.508, 0.048, 0.048, 0.008],
    ],
    0.0013,
  )
  garment(
    chest,
    scarf,
    [
      [1.264, 0.006, 0.008, 0.149],
      [1.324, 0.04, 0.028, 0.139],
      [1.385, 0.056, 0.034, 0.128],
      [1.411, 0.059, 0.031, 0.116],
      [1.435, 0.044, 0.033, 0.102],
      [1.463, 0.03, 0.018, 0.09],
      [1.48, 0.014, 0.011, 0.092],
    ],
    0.003,
  )
  surface(chest, lining, 32, 20, (u, v) => {
    const w = 0.014 + 0.038 * sin(PI * v)
    const x = (2 * u - 1) * w
    const z = 0.163 - 0.066 * v * v + 0.009 * sin(PI * v) + 0.004 * cos(6 * PI * u - v * 3)
    return [x + 0.009 * (1 - v), 1.302 + 0.161 * v, z - 0.012 * (2 * u - 1) ** 2]
  })
  const knot = group(chest, 0, 1.45, 0.123)
  knot.rotation.z = -0.086
  garment(
    knot,
    lining,
    [
      [-0.021, 0.012, 0.011, 0.009],
      [-0.018, 0.018, 0.016, 0.009],
      [0.011, 0.029, 0.017, 0.001],
      [0.016, 0.028, 0.016],
      [0.023, 0.016, 0.012, -0.003],
      [0.024, 0.001, 0.001],
    ],
    0.002,
  )
  wire(
    knot,
    scarf,
    [
      [-0.023, 0.011, 0.011],
      [-0.009, 0.008, 0.018],
      [0.019, -0.005, 0.016],
    ],
    0.002,
  )
  ball(chest, gold, 0, 1.396, 0.169, 0.012, 0.014, 0.003, 16)
  ball(chest, band, 0, 1.396, 0.172, 0.008, 0.01, 0.003, 12)
  const front = (x, y) =>
    (0.157 - 0.516 * Math.max(0, y - 1.353) - 0.095 * Math.max(0, 1.32 - y)) *
    Math.sqrt(Math.max(0.01, 1 - (x / 0.215) ** 2))
  for (const s of [-1, 1]) {
    const wing = (u, v) => {
      const x = 0.007 + 0.02 * (1 - v) + (0.048 + 0.009 * v) * u
      const y = 1.42 + 0.066 * v + 0.042 * u - 0.029 * u * v + 0.006 * sin(PI * u)
      const z = 0.142 - 0.039 * v - 0.026 * u - 0.039 * u * u + 0.012 * sin(PI * v)
      return [x * s, y, z]
    }
    const collar = shirt.clone()
    collar.vertexColors = true
    const colors = []
    const wingTip = surface(chest, collar, 18, 12, (u, v) => {
      const tone = 0.84 - 0.25 * u - 0.25 * v + 0.16 * sin(v * PI)
      colors.push(tone, tone, tone)
      return wing(u, v)
    })
    wingTip.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    wire(
      chest,
      shirt,
      Array.from({ length: 16 }, (_, i) => wing(0, i / 15)),
      0.00145,
      false,
      16,
      5,
    )
    const section = [
      [1.202, 0.003, 0.011, 0.156, 0.154],
      [1.264, 0.014, 0.061, 0.166, 0.155],
      [1.329, 0.032, 0.112, 0.172, 0.145],
      [1.387, 0.042, 0.153, 0.154, 0.11],
      [1.396, 0.045, 0.119, 0.148, 0.116],
      [1.411, 0.049, 0.145, 0.139, 0.101],
      [1.463, 0.057, 0.102, 0.099, 0.068],
      [1.501, 0.061, 0.077, 0.053, 0.023],
      [1.508, 0.064, 0.076, -0.011, -0.023],
      [1.499, 0.022, 0.043, -0.069, -0.084],
      [1.492, -0.003, 0, -0.077, -0.094],
    ]
    const point = (u, v) => {
      const i = Math.min(9, Math.floor(v * 10))
      const [y, x0, x1, z0, z1] = section[i].map((a, j) => T.MathUtils.lerp(a, section[i + 1][j], v * 10 - i))
      return [
        s * T.MathUtils.lerp(x0, x1, u),
        y - 0.004 * sin(u * PI),
        T.MathUtils.lerp(z0, z1, u) + 0.012 * sin(u * PI),
      ]
    }
    surface(chest, roll, 18, 40, point)
    for (const [width, m, r] of [
      [1, band, 0.0038],
      [0.96, facing, 0.0014],
      [0.033, band, 0.0022],
    ]) {
      const edge = Array.from({ length: 41 }, (_, i) => point(width, i / 40))
      wire(chest, m, edge, r, false, 54, 6)
    }
    for (const [y, x, z] of [
      [0.717, 0.059, 0.165],
      [0.831, 0.063, 0.153],
      [0.942, 0.069, 0.133],
      [1.05, 0.07, 0.124],
      [1.159, 0.076, 0.131],
      [1.269, 0.092, 0.141],
      [1.361, 0.12, 0.124],
    ]) {
      const button = group(chest, s * x, y, z)
      button.rotation.y = s * x * 3.6
      ball(button, band, 0, 0, -0.005, 0.015, 0.015, 0.007, 14)
      ball(button, gold, 0, 0, 0, 0.0115, 0.0115, 0.005, 16)
      ring(button, piping, 0, 0, 0.004, 0.007, 0.0011, 14)
      ball(button, gold, 0, 0, 0.005, 0.003, 0.004, 0.0017, 9)
    }
    const pocket = (u, v) => [
      s * (0.095 + u * 0.086),
      0.895 - 0.046 * u + 0.037 * v,
      0.136 - 0.055 * u * u + 0.005 * sin(v * PI),
    ]
    surface(chest, roll, 16, 6, pocket)
    wire(
      chest,
      band,
      [0, 0.25, 0.5, 0.75, 1].map((u) => pocket(u, 0.94)),
      0.003,
    )
    const seam = [
      [s * 0.181, 1.421, 0.032],
      [s * 0.168, 1.379, 0.091],
      [s * 0.151, 1.332, 0.109],
      [s * 0.156, 1.255, 0.098],
      [s * 0.137, 1.188, 0.095],
    ]
    wire(chest, band, seam, 0.0019)
    wire(
      chest,
      facing,
      seam.map(([x, y, z]) => [x + s * 0.002, y, z - 0.002]),
      0.0015,
    )
  }
  wire(
    chest,
    band,
    [
      [0.04, 0.495, 0.18],
      [0.047, 0.75, 0.162],
      [0.049, 0.95, 0.133],
      [0.043, 1.11, 0.132],
      [0, 1.213, 0.145],
    ],
    0.0026,
  )
  const chain = Array.from({ length: 15 }, (_, i) => {
    const u = i / 14,
      x = 0.164 - 0.044 * u,
      y = 1.391 - 0.047 * sin(PI * u) - 0.03 * u
    return [x, y, front(x, y) + 0.011]
  })
  for (const [x, y, z] of [chain[0], chain[14]]) {
    ball(chest, gold, x, y, z - 0.007, 0.008, 0.008, 0.017, 14)
    ball(chest, band, x, y, z + 0.009, 0.0045, 0.0045, 0.002, 10)
  }
  wire(chest, gold, chain, 0.00165, false, 26, 6)
  for (let i = 1; i < 14; i++) ring(chest, gold, ...chain[i], 0.004, 0.0008, 8).rotation.y = i % 2 ? 1.1 : 0.2
  yield
  combine(chest)
  combine(arms)
  yield
  const face = yield* portrait(chest, wool, band, gold)
  yield
  papers(arms, hand, piping)
  return {
    body,
    knees: body.position.clone().setY(0.35),
    brow: body.position.clone().setY(1.63),
    update(t, eye, speaking) {
      const angle = Math.atan2(eye.x - body.position.x, eye.z - body.position.z)
      body.rotation.y = angle * 0.72 + 0.037
      chest.rotation.z = -0.011 + 0.006 * sin(t * 0.87)
      arms.rotation.z = chest.rotation.z
      face(t, angle * 0.28, speaking)
      arms.rotation.x = 0.081 * T.MathUtils.smoothstep(speaking, 0.21, 1.2) + 0.004 * sin(t * 1.705)
      arms.position.z = -1.38 * sin(arms.rotation.x)
      arms.position.y = 1.38 * (1 - cos(arms.rotation.x))
      chest.scale.y = arms.scale.y = 1 + 0.0016 * sin(2.64 * t)
    },
  }
}
