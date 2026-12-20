import * as T from 'three'
import {
  group,
  mesh,
  cylinder,
  ball,
  ring,
  wire,
  lathe,
  canvas,
  leather,
  bright,
  old,
  wear,
  PI,
  tau,
} from '../../engine/geometry/kit'

function bladeFinish() {
  return canvas(256, 1024, (c) => {
    let seed = 467
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const steel = c.createLinearGradient(0, 0, 256, 0)
    for (const [x, color] of [
      [0, '#fffcf5'],
      [0.077, '#e3ded1'],
      [0.08, '#9e9c97'],
      [0.48, '#e5e4dc'],
      [0.52, '#e5e4dc'],
      [0.92, '#9e9c97'],
      [0.923, '#e3ded1'],
      [1, '#fffcf5'],
    ] as const)
      steel.addColorStop(x, color)
    c.fillStyle = steel
    c.fillRect(0, 0, 256, 1024)
    for (let i = 0; i < 2500; i++) {
      c.fillStyle = i % 2 ? '#40342d1a' : '#ffffff2b'
      c.fillRect(random() * 256, random() * 1024, 0.5, 6 + random() * 91)
    }
    for (const side of [-1, 1]) {
      c.save()
      c.translate(128, 0)
      c.scale(side, 1)
      c.strokeStyle = '#4c3829'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(79, 21)
      c.lineTo(79, 131)
      c.quadraticCurveTo(79, 173, 12, 206)
      c.bezierCurveTo(12, 130, 60, 167, 60, 112)
      c.bezierCurveTo(60, 74, 12, 88, 36, 115)
      c.stroke()
      c.restore()
    }
    for (let i = 0; i < 910; i++) {
      const t = random()
      const r = random() ** 2
      const x = 128 + 32 * Math.sin(6 * t) + (random() - 0.5) * (16 + 126 * r)
      c.fillStyle = i % 5 ? '#50130fb8' : '#73261093'
      c.beginPath()
      c.ellipse(x, 511 + t * 267, 1 + 7 * (1 - r), 1 + random() * 15, 0.27 * Math.cos(6 * t), 0, tau)
      c.fill()
    }
  })
}

function forgeBlade(parent: T.Group) {
  const steel = new T.MeshStandardMaterial({
    map: bladeFinish(),
    metalness: 0.76,
    roughness: 0.29,
    bumpMap: wear,
    bumpScale: 0.000043,
  })
  const stations = [
    [0, 0.016, 0.004],
    [0.02, 0.016, 0.004],
    [0.026, 0.0148, 0.0039],
    [0.112, 0.0101, 0.0029],
    [0.159, 0.0054, 0.0019],
    [0.188, 0, 0],
  ]
  const profile = [
    [-1, 0],
    [-0.84, 0.36],
    [-0.04, 1],
    [0.04, 1],
    [0.84, 0.36],
    [1, 0],
  ]
  const positions: number[] = [],
    uv: number[] = []
  for (const side of [-1, 1]) {
    function vertex(i: number, j: number) {
      const [y, width, depth] = stations[i],
        [x, z] = profile[j]
      positions.push(side * x * width, -y, side * z * depth)
      uv.push((x + 1) / 2, 1 - y / 0.188)
    }
    for (let i = 1; i < stations.length; i++)
      for (let j = 1; j < profile.length; j++) {
        vertex(i - 1, j - 1)
        vertex(i, j - 1)
        vertex(i - 1, j)
        if (i < stations.length - 1) {
          vertex(i, j - 1)
          vertex(i, j)
          vertex(i - 1, j)
        }
      }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  mesh(parent, geometry, steel)
}

export function dressDagger(knife: T.Group) {
  forgeBlade(knife)
  const brass = old.clone(),
    gilding = bright.clone(),
    grip = leather.clone()
  grip.color.set('#633733')
  grip.roughness = 0.55
  brass.bumpMap = wear
  brass.bumpScale = 0.00011
  const enamel = new T.MeshPhysicalMaterial({ color: '#4d100e', roughness: 0.26, clearcoat: 0.91 })
  const handle = group(knife)
  handle.scale.setScalar(0.001)
  const radius = (t: number) => 10.4 + 2.2 * Math.sin(PI * t) + 0.8 * t
  lathe(
    handle,
    grip,
    0,
    0,
    0,
    Array.from({ length: 19 }, (_, i) => [radius(i / 18), 13 + (86 * i) / 18]),
  )
  for (const phase of [0, PI]) {
    const twist = Array.from({ length: 181 }, (_, i) => {
      const t = i / 180,
        a = phase + 10 * PI * t,
        r = radius(t)
      return [r * Math.sin(a), 13 + 86 * t, r * Math.cos(a)]
    })
    wire(handle, gilding, twist, 0.48, false, 180, 6)
  }
  lathe(handle, brass, 0, 0, 0, [
    [14, 3],
    [15, 7],
    [14.4, 9],
    [11.6, 12],
    [11.6, 15],
    [10, 16],
  ])
  lathe(handle, brass, 0, 0, 0, [
    [11, 96],
    [12.7, 97],
    [12.7, 101],
    [10.8, 104],
    [11.8, 107],
    [15.4, 111],
    [16, 115],
    [15.4, 119],
    [12, 124],
    [7, 127],
    [6.7, 130],
    [0, 131],
  ])
  for (const [r, y] of [
    [14.6, 8],
    [11.6, 14],
    [12.5, 98],
    [12.5, 101],
    [11.7, 107],
    [15.9, 115],
    [6.7, 129],
  ])
    ring(handle, gilding, 0, y, 0, r, 0.69, 36).rotation.x = PI / 2
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12
    wire(
      handle,
      gilding,
      [
        [15.8, 115],
        [15.3, 119],
        [11.9, 124],
        [7, 127],
      ].map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r]),
      0.43,
      false,
      12,
      5,
    )
  }
  ball(handle, brass, 0, 0, 0, 25, 9, 11)
  for (const side of [-1, 1]) {
    wire(
      handle,
      brass,
      [
        [side * 12, 1, 0],
        [side * 29, 3, 0],
        [side * 41, 0, 0],
        [side * 48, -6, 0],
      ],
      5.5,
      false,
      22,
      16,
    )
    ball(handle, brass, side * 48, -6, 0, 7.4, 7.4, 7.4)
    for (const face of [-1, 1]) {
      wire(
        handle,
        gilding,
        [
          [side * 7, -1, face * 10.5],
          [side * 17, 3, face * 7.5],
          [side * 30, 3, face * 5.45],
          [side * 40, 0, face * 5.45],
          [side * 48, -6, face * 7.4],
        ],
        0.72,
        false,
        25,
        7,
      )
      ball(handle, gilding, side * 48, -6, face * 7, 2.4, 2.4, 1.1, 12)
    }
    cylinder(handle, brass, 0, 0, side * 10.5, 7.7, 2, 7.7).rotation.x = PI / 2
    ring(handle, gilding, 0, 0, side * 11.5, 6.7, 0.86)
    ball(handle, enamel, 0, 0, side * 11, 6.25, 6.25, 3)
  }
}
