import { finish, patina } from './finishes'
import { wool as tweed } from '../train/textiles'
import { strap, wear } from '../../engine/geometry/kit'
import { portrait } from './portrait'
import * as T from 'three'
import { ball, box, canvas, combine, flat, group, rod, PI, shadow, surface, wire } from '../../engine/geometry/kit'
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

function sleeve(p, material, from, to, s) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to),
    dir = b.clone().sub(a)
  const across = new T.Vector3(1, 0, 0)
  const down = new T.Vector3().crossVectors(dir, across).normalize()
  across.crossVectors(down, dir).normalize()
  surface(p, material, 24, 26, (u, v) => {
    const angle = u * 2 * PI
    const crease =
      (0.5 * cos(6 * angle + v * 4) + 0.68 * sin(v * 46 + 0.8 * sin(3 * angle)) + 0.18 * cos(13 * angle)) *
      (0.003 + 0.004 * v)
    const radius = 0.076 + 0.003 * cos(3 * angle) + 0.006 * sin(v * PI) - 0.01 * v + crease
    const point = a.clone().lerp(b, v)
    point.x += s * 0.014 * sin(v * PI)
    return point
      .addScaledVector(across, radius * cos(angle))
      .addScaledVector(down, radius * sin(angle))
      .toArray()
  })
}

function paperGrain(c) {
  c.save()
  c.globalCompositeOperation = 'overlay'
  c.drawImage(wear.image, 0, 0, c.canvas.width, c.canvas.height)
  c.restore()
}
function papers(parent, wool) {
  const board = group(parent, -0.02, 1.242, 0.34)
  board.rotation.x = -0.137
  box(board, wool, 0, 0, 0, 0.598, 0.159, 0.011, 0.007)
  const lettering = canvas(1536, 384, (c) => {
    c.fillStyle = '#f6e1b5'
    c.fillRect(0, 0, 1536, 384)
    c.strokeStyle = '#8b6838'
    for (const a of [11, 24]) {
      c.lineWidth = a === 11 ? 8 : 3
      c.strokeRect(a, a, 1536 - 2 * a, 384 - 2 * a)
    }
    c.fillStyle = '#261b14'
    c.font = 'bold 168px Georgia'
    c.textAlign = 'center'
    c.fillText('E. HAWTHORNE', 768, 252, 1348)
    paperGrain(c)
  })
  flat(board, new T.MeshPhongMaterial({ map: lettering }), 0, 0, 0.006, 0.588, 0.149)
  const letter = group(board, 0.188, -0.111, 0.01)
  letter.rotation.z = -0.17
  const paper = cloth('#dcb984')
  box(letter, paper, 0, 0, 0, 0.212, 0.124, 0.005, 0.002)
  const lines = canvas(640, 360, (c) => {
    c.fillStyle = '#f0d9ae'
    c.fillRect(0, 0, 640, 360)
    c.fillStyle = '#ead0a3'
    c.strokeStyle = '#876942'
    c.lineWidth = 4
    for (const d of [1, -1]) {
      const y = d === 1 ? 360 : 0
      c.beginPath()
      c.moveTo(-8, y)
      c.lineTo(320, y - d * 196)
      c.lineTo(648, y)
      c.fill()
      c.stroke()
    }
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
  const wool = finish(tweed, '#415469'),
    band = finish(tweed, '#25282b'),
    gold = patina('#dfa556', 0.61, 0.73, 0.002),
    boot = finish(strap, '#34241c', 0.39),
    scarf = finish(tweed, '#973934'),
    hand = finish(strap, '#624235', 0.55),
    piping = finish(strap, '#ac8250', 0.41)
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
      [0.493, 0.258, 0.21],
      [0.51, 0.258, 0.211],
      [0.75, 0.217, 0.163],
      [0.955, 0.182, 0.135],
      [1.097, 0.179, 0.134],
      [1.22, 0.201, 0.147],
      [1.338, 0.211, 0.154],
      [1.411, 0.214, 0.117],
      [1.446, 0.18, 0.094],
      [1.486, 0.086, 0.081],
      [1.49, 0, 0],
    ],
    0.014,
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
    const shoulder = [0.193 * s, 1.365, 0],
      elbow = [0.273 * s, 1.042, 0.075],
      wrist = [0.263 * s, 1.17, 0.287]
    const sphere = (p, r, m = wool) => ball(arms, m, ...p, r, r, r, 14)
    sphere(shoulder, 0.079)
    sphere(elbow, 0.072)
    sleeve(arms, wool, shoulder, elbow, s)
    sleeve(arms, wool, elbow, wrist, s)
    rod(arms, band, [0.263 * s, 1.123, 0.212], wrist, 0.074, 20)
    rod(arms, piping, [0.263 * s, 1.144, 0.241], [0.263 * s, 1.147, 0.247], 0.074, 20)
    sphere(wrist, 0.052, hand)
    ball(arms, hand, 0.269 * s - 0.02, 1.189, 0.311, 0.051, 0.056, 0.039, 18)
    wire(
      arms,
      hand,
      [
        [0.28 * s - 0.02, 1.183, 0.29],
        [0.25 * s - 0.02, 1.21, 0.294],
        [0.238 * s - 0.02, 1.231, 0.31],
      ],
      0.014,
      false,
      9,
    )
    ball(arms, hand, 0.238 * s - 0.02, 1.231, 0.313, 0.016, 0.022, 0.014, 12)
    for (let i = 0; i < 4; i++) {
      const x = s * (0.285 - i * 0.019) - 0.02
      const top = 1.197 + [0, 0.008, 0.003, -0.009][i]
      const depth = s > 0 ? 0.37 : 0.358
      ball(arms, hand, x - s * 0.009, top, depth, 0.0104, 0.014, 0.012, 12)
      wire(
        arms,
        hand,
        [
          [x, 1.199, 0.306],
          [x + s * 0.003, 1.152, 0.34],
          [x, 1.16, depth + 0.006],
          [x - s * 0.004, 1.181, depth + 0.006],
          [x - s * 0.009, top, depth],
        ],
        0.0105,
        false,
        12,
      )
    }
    for (const y of [0.715, 0.844, 0.973, 1.102]) {
      ball(
        chest,
        gold,
        s * 0.078,
        y,
        0.144 + 0.052 * Math.max(0, 0.85 - y) - 0.02 * Math.cos((y - 1.03) * 9),
        0.012,
        0.012,
        0.007,
        12,
      )
    }
  }
  garment(
    chest,
    scarf,
    [
      [1.36, 0.051, 0.056, 0.06],
      [1.443, 0.086, 0.095, 0.014],
      [1.479, 0.103, 0.098, 0.011],
      [1.501, 0.095, 0.097, 0.01],
      [1.501, 0.081, 0.081, 0.019],
      [1.536, 0.091, 0.089, 0.011],
    ],
    0.004,
  )
  garment(
    chest,
    wool,
    [
      [1.266, 0.279, 0.178],
      [1.284, 0.283, 0.177],
      [1.407, 0.256, 0.145],
      [1.455, 0.186, 0.111],
      [1.471, 0.116, 0.099],
      [1.484, 0.096, 0.074],
    ],
    0.005,
  )
  yield
  const lapel = band.clone()
  lapel.side = T.DoubleSide
  for (const s of [-1, 1]) {
    const fold = [
      [0.01, 1.248, 0.185],
      [0.126, 1.374, 0.143],
      [0.086, 1.389, 0.144],
      [0.153, 1.422, 0.114],
      [0.102, 1.508, 0.086],
    ]
    surface(chest, lapel, 10, 4, (u, v) => {
      const [x, y, z] = fold[Math.round(v * 4)]
      return [s * (x * u + (1 - u) * v * 0.051), y - 0.013 * (1 - u), z + 0.021 * sin(PI * u) + 0.024 * (1 - u)]
    })
    wire(
      chest,
      piping,
      fold.map(([x, y, z]) => [s * x, y, z + 0.002]),
      0.0026,
    )
    wire(
      chest,
      band,
      [
        [s * 0.178, 1.412, 0.107],
        [s * 0.211, 1.408, 0.092],
        [s * 0.239, 1.39, 0.077],
      ],
      0.012,
    )
    for (const y of [1.311, 1.123])
      ball(chest, gold, s * 0.084, y, 1.365 - y > 0.2 ? 0.131 : 0.165, 0.011, 0.011, 0.005, 10)
  }
  wire(
    chest,
    scarf,
    [
      [-0.09, 1.474, 0.086],
      [0.01, 1.473, 0.118],
      [0.09, 1.495, 0.068],
    ],
    0.022,
  )
  wire(
    chest,
    scarf,
    [
      [-0.071, 1.489, 0.077],
      [-0.007, 1.491, 0.109],
      [0.089, 1.46, 0.087],
    ],
    0.016,
  )
  for (const s of [1, -1]) {
    wire(
      chest,
      scarf,
      [
        [s * 0.006, 1.502, 0.094],
        [s * 0.066, 1.51 + 0.009 * s, 0.063],
        [s * 0.082, 1.525 - 0.011 * s, -0.019],
        [s * 0.046, 1.518, -0.067],
      ],
      0.017,
      false,
      19,
      14,
    )
    wire(
      chest,
      band,
      [
        [s * 0.06, 1.49, 0.094],
        [s * 0.174, 1.437, 0.104],
        [s * 0.241, 1.402, 0.076],
      ],
      0.014,
    )
    for (const d of [-1, 1])
      wire(
        chest,
        piping,
        [
          [s * 0.119, 1.473 + d * 0.01, 0.101],
          [s * 0.173, 1.443 + d * 0.01, 0.115],
          [s * 0.221, 1.416 + d * 0.01, 0.099],
        ],
        0.002,
      )
    ball(chest, gold, s * 0.206, 1.433, 0.098, 0.012, 0.012, 0.008, 12)
    wire(
      chest,
      band,
      [
        [s * 0.107, 0.877, 0.133],
        [s * 0.143, 0.847, 0.11],
        [s * 0.18, 0.829, 0.073],
      ],
      0.008,
    )
    wire(
      chest,
      band,
      [
        [s * 0.004, 0.491, 0.212],
        [s * 0.002, 0.755, 0.164],
        [s * 0.001, 0.955, 0.139],
        [0, 1.233, 0.149],
      ],
      0.003,
    )
  }
  for (const y of [1.268, 1.274]) {
    wire(
      chest,
      band,
      [-0.27, -0.211, -0.115, 0, 0.115, 0.211, 0.27].map((x) => [x, y, 0.178 * Math.sqrt(1 - (x / 0.283) ** 2)]),
      0.004,
    )
  }
  yield
  combine(chest)
  combine(arms)
  yield
  const face = yield* portrait(chest, wool, band, gold)
  yield
  papers(arms, wool)
  return {
    body,
    knees: body.position.clone().setY(0.35),
    brow: body.position.clone().setY(1.63),
    update(t, eye, speaking) {
      const angle = Math.atan2(eye.x - body.position.x, eye.z - body.position.z)
      body.rotation.y = angle * 0.72 + 0.037
      chest.rotation.z = -0.011 + 0.006 * sin(t * 0.87)
      arms.rotation.z = 0.014 + 0.006 * sin(t * 0.85)
      face(t, angle * 0.28, speaking)
      arms.rotation.x = 0.018 * T.MathUtils.smoothstep(speaking, 0.21, 1.2)
      arms.position.y = -0.022 * T.MathUtils.smoothstep(speaking, 0.21, 1.2)
      chest.scale.y = arms.scale.y = 1 + 0.0016 * sin(2.64 * t)
    },
  }
}
