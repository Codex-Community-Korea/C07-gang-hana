import * as T from 'three'
import {
  ball,
  box,
  canvas,
  combine,
  cylinder,
  flat,
  group,
  lathe,
  PI,
  rod,
  shadow,
  surface,
  wire,
} from '../../engine/geometry/kit'
import { waxSeal } from '../train/seal'

const cloth = (color, specular = 0x141111, shininess = 13) => new T.MeshPhongMaterial({ color, specular, shininess })
const { sin, cos } = Math

function garment(parent, material, profile, folds = 0) {
  return surface(parent, material, 52, profile.length - 1, (u, v) => {
    const [y, w, d, z = 0] = profile[Math.round(v * (profile.length - 1))]
    const angle = u * 2 * PI
    const crease = folds * (sin(14 * angle + y) * 0.72 + 0.28 * cos(21 * angle)) * (1 - 0.65 * v)
    return [(w + crease) * sin(angle), y, z + (d + crease) * cos(angle)]
  })
}

function head(parent, wool, band, gold) {
  const head = group(parent, 0, 1.633, 0.019)
  const skin = cloth('#b97053', 0x20100c),
    hair = cloth('#473428'),
    shadow = cloth('#602d25'),
    white = cloth('#c8b39d'),
    dark = cloth('#261b19')
  cylinder(head, skin, 0, -0.108, -0.013, 0.058, 0.112, 0.067)
  garment(head, skin, [
    [-0.114, 0.01, 0.014, 0.057],
    [-0.108, 0.035, 0.036, 0.046],
    [-0.096, 0.051, 0.061, 0.023],
    [-0.075, 0.067, 0.074, 0.01],
    [-0.045, 0.076, 0.09, 0],
    [-0.011, 0.081, 0.094, -0.003],
    [0.009, 0.081, 0.094, -0.008],
    [0.045, 0.079, 0.105, -0.009],
    [0.088, 0.077, 0.093, -0.012],
    [0.115, 0.055, 0.063, -0.016],
    [0.126, 0.01, 0.01, -0.021],
  ])
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.081, -0.012, 0, 0.013, 0.031, 0.017)
    ball(head, hair, s * 0.073, 0.029, 0.013, 0.012, 0.056, 0.038)
    ball(head, shadow, s * 0.03, 0.003, 0.079, 0.024, 0.012, 0.006)
    ball(head, white, s * 0.03, 0.002, 0.083, 0.014, 0.005, 0.003)
    ball(head, dark, s * 0.03, 0.002, 0.086, 0.0048, 0.0048, 0.0016)
    ball(head, white, s * 0.031, 0.004, 0.088, 0.001, 0.001, 0.001, 7)
    wire(
      head,
      hair,
      [
        [0.011 * s, 0.017, 0.095],
        [0.028 * s, 0.022, 0.089],
        [0.051 * s, 0.021, 0.075],
        [0.063 * s, 0.017, 0.059],
      ],
      0.0046,
    )
    wire(
      head,
      hair,
      [
        [0, -0.044, 0.099],
        [0.019 * s, -0.046, 0.098],
        [0.034 * s, -0.052, 0.087],
        [0.043 * s, -0.063, 0.071],
      ],
      0.0082,
    )
    ball(head, shadow, s * 0.008, -0.035, 0.104, 0.005, 0.0025, 0.004)
    ball(head, skin, 0.011 * s, -0.028, 0.097, 0.009, 0.008, 0.011)
  }
  ball(head, skin, 0, -0.008, 0.097, 0.011, 0.032, 0.014).rotation.x = -0.363
  ball(head, skin, 0, -0.026, 0.111, 0.012, 0.011, 0.012)
  wire(
    head,
    shadow,
    [
      [-0.028, -0.065, 0.081],
      [0, -0.06, 0.09],
      [0.028, -0.065, 0.081],
    ],
    0.0028,
  )
  const hat = group(head, 0, 0.077, -0.009)
  hat.rotation.x = 0.081
  garment(hat, wool, [
    [0, 0.08, 0.099],
    [0.01, 0.093, 0.106],
    [0.063, 0.089, 0.105],
    [0.092, 0.078, 0.087],
    [0.108, 0.058, 0.055],
    [0.114, 0.028, 0.023],
    [0.114, 0, 0],
  ])
  ball(hat, wool, 0, 0, 0, 0.136, 0.007, 0.148)
  cylinder(hat, band, 0, 0.022, 0, 0.094, 0.032, 0.095, 48).scale.z = 1.15
  box(hat, gold, 0.091, 0.025, 0.026, 0.009, 0.017, 0.033, 0.004)
  combine(head)
  return head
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
  })
  flat(board, new T.MeshPhongMaterial({ map: lettering }), 0, 0, 0.006, 0.588, 0.149)
  const letter = group(board, 0.196, -0.123, 0.019)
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

export function coachman(scene) {
  const body = group(scene, -0.5, 0, -3.8)
  const wool = cloth('#303943'),
    band = cloth('#191b20', 0x393c41),
    gold = cloth('#b89456', 0xf5cb8e, 40),
    boot = cloth('#20191b', 0x4f4240, 35),
    scarf = cloth('#72251a'),
    hand = cloth('#553628'),
    piping = cloth('#766146')
  shadow(body, 0, 0.007, 0.03, 1.42, 1.02, 0.9)
  const chest = group(body)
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
    0.008,
  )
  for (const s of [-1, 1]) {
    const leg = group(body, s * 0.115, 0, s * 0.06)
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
        [0.612, 0.082, 0.083],
        [0.82, 0.096, 0.113],
      ],
      0.005,
    )
    ball(leg, boot, 0, 0.069, 0.048, 0.067, 0.067, 0.142)
    box(leg, band, 0, 0.019, 0.05, 0.132, 0.037, 0.277, 0.032)
    shadow(leg, 0, 0.009, 0.045, 0.36, 0.65)
    const shoulder = [0.193 * s, 1.365, 0],
      elbow = [0.273 * s, 1.042, 0.075],
      wrist = [0.263 * s, 1.17, 0.287]
    const sphere = (p, r, m = wool) => ball(chest, m, ...p, r, r, r, 14)
    sphere(shoulder, 0.079)
    sphere(elbow, 0.072)
    rod(chest, wool, shoulder, elbow, 0.075, 18)
    rod(chest, wool, elbow, wrist, 0.069, 18)
    rod(chest, band, [0.263 * s, 1.123, 0.212], wrist, 0.074, 20)
    rod(chest, piping, [0.263 * s, 1.144, 0.241], [0.263 * s, 1.147, 0.247], 0.074, 20)
    sphere(wrist, 0.052, hand)
    sphere([0.286 * s - 0.02, 1.199, 0.31], 0.038, hand)
    for (let i = 0; i < 4; i++) {
      const x = s * (0.285 - i * 0.018) - 0.02
      wire(
        chest,
        hand,
        [
          [x, 1.199, 0.306],
          [x, 1.153, 0.34],
          [x, 1.159, 0.38],
          [x - s * 0.006, 1.2 - i * 0.004, 0.384],
        ],
        0.0105,
        false,
        12,
      )
    }
    for (const y of [0.715, 0.844, 0.973, 1.102, 1.231, 1.36]) {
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
      [1.524, 0.091, 0.083, 0.015],
      [1.531, 0.055, 0.069, 0.009],
    ],
    0.002,
  )
  garment(
    chest,
    wool,
    [
      [1.266, 0.279, 0.178],
      [1.284, 0.283, 0.177],
      [1.407, 0.256, 0.145],
      [1.455, 0.186, 0.111],
      [1.497, 0.116, 0.115],
      [1.54, 0.124, 0.119],
      [1.54, 0.098, 0.104],
    ],
    0.005,
  )
  combine(chest)
  const face = head(chest, wool, band, gold)
  papers(chest, wool)
  return {
    body,
    knees: body.position.clone().setY(0.35),
    brow: body.position.clone().setY(1.63),
    update(t, eye, speaking) {
      const angle = Math.atan2(eye.x - body.position.x, eye.z - body.position.z)
      body.rotation.y = angle * 0.72
      face.rotation.y = angle * 0.28 + 0.017 * sin(t * 1.4)
      face.rotation.x = 0.048 + 0.016 * sin(t * 1.1) + 0.17 * sin(PI * T.MathUtils.smoothstep(speaking, 0.48, 1.36))
      chest.scale.y = 1 + 0.0016 * sin(2.64 * t)
    },
  }
}
