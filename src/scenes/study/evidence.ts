import * as T from 'three'
import {
  group,
  box,
  ball,
  ring,
  rod,
  wire,
  combine,
  shadow,
  old,
  wood,
  burl,
  bright,
  black,
  cross,
  PI,
  V,
  canvas,
  flat,
  surface,
  cylinder,
  lathe,
  wear,
} from '../../engine/geometry/kit'
import { dressDagger } from './dagger'

export function evidence(study: T.Scene) {
  const pivot = new V(3.452, 0, -0.27),
    span = 1.121,
    r = 0.905,
    start = 0.344,
    stop = PI / 2
  const door = group(study, ...pivot.toArray()),
    glasses = group(study),
    knife = group(study)
  door.name = 'Study door'
  glasses.name = 'Round spectacles'
  knife.name = 'Dagger'
  const oak = wood.clone(),
    veneer = burl.clone(),
    carved = cross.clone(),
    bronze = old.clone(),
    gold = bright.clone()
  const blood = new T.MeshStandardMaterial({ color: '#561713', roughness: 0.35 })
  for (const z of [0.066, span - 0.066]) box(door, oak, 0, 1.187, z, 0.05, 2.354, 0.132, 0.004)
  for (const [y, h] of [
    [0.131, 0.242],
    [0.887, 0.153],
    [1.935, 0.132],
    [2.284, 0.16],
  ])
    box(door, carved, 0, y, span / 2, 0.05, h, span - 0.252, 0.004)
  box(door, oak, 0, 1.19, span / 2, 0.043, 2.26, 0.032, 0.003)
  for (const [y, h] of [
    [0.531, 0.568],
    [1.417, 0.916],
    [2.103, 0.212],
  ]) {
    for (const s of [-1, 1]) {
      const z = span / 2 + s * 0.217
      box(door, veneer, 0, y, z, 0.036, h, 0.431, 0.006)
      for (const face of [-1, 1]) {
        for (const d of [-1, 1]) {
          box(door, carved, face * 0.021, y, z + d * 0.193, 0.02, h - 0.032, 0.031, 0.004)
          box(door, carved, face * 0.021, y + d * (h / 2 - 0.028), z, 0.02, 0.031, 0.356, 0.004)
          box(door, bronze, face * 0.019, y, z + d * 0.164, 0.005, h - 0.121, 0.004, 0.001)
          box(door, bronze, face * 0.019, y + d * (h / 2 - 0.06), z, 0.005, 0.004, 0.331, 0.001)
        }
      }
    }
  }
  const brass = bronze.clone()
  brass.color.set('#c39953')
  brass.roughness = 0.397
  brass.metalness = 0.749
  brass.bumpMap = wear
  brass.bumpScale = 0.00048
  combine(door)
  const plate = group(door)
  const handle = group(door)
  for (const s of [-1, 1]) {
    box(plate, brass, s * 0.027, 0.097, span / 2, 0.004, 0.176, span - 0.038, 0.002)
    for (const z of [0.038, 0.335, 0.665, span - 0.038])
      for (const y of [0.021, 0.169]) ball(plate, gold, s * 0.029, y, z, 0.002, 0.004, 0.004, 10)
    box(handle, bronze, s * 0.028, 1.036, 1.049, 0.012, 0.243, 0.077, 0.006)
    const mount = group(handle, s * 0.034, 1.085, 1.05)
    mount.rotation.z = (-s * PI) / 2
    lathe(
      mount,
      brass,
      0,
      0,
      0,
      [
        [0, 0],
        [0.033, 0],
        [0.033, 0.005],
        [0.03, 0.008],
        [0.024, 0.009],
        [0.022, 0.014],
        [0.016, 0.017],
        [0.012, 0.022],
        [0.011, 0.037],
        [0.015, 0.045],
        [0.021, 0.046],
        [0.023, 0.051],
        [0.012, 0.06],
      ],
      52,
    )
    lathe(
      mount,
      gold,
      0,
      0,
      0,
      [
        [0.012, 0.048],
        [0.023, 0.051],
        [0.031, 0.055],
        [0.035, 0.062],
        [0.036, 0.073],
        [0.033, 0.082],
        [0.026, 0.089],
        [0.019, 0.092],
        [0.005, 0.094],
        [0, 0.094],
      ],
      64,
    )
    for (const [y, r] of [
      [0.006, 0.032],
      [0.017, 0.016],
      [0.042, 0.015],
      [0.063, 0.035],
      [0.069, 0.036],
      [0.091, 0.025],
    ])
      ring(mount, bronze, 0, y, 0, r, 0.0017).rotation.x = PI / 2
    for (const x of [-0.06, 0.202]) {
      const dark = black.clone()
      cylinder(mount, brass, s * x, 0.001, 0, 0.004, 0.003)
      box(mount, dark, s * x, 0.0027, 0, 0.006, 0.00043, 0.00083).rotation.y = x * 6
    }
    const lock = group(handle, s * 0.034, 0.984, 1.05)
    lock.rotation.y = (s * PI) / 2
    ring(lock, gold, 0, 0, 0, 0.023, 0.002)
    ball(lock, brass, 0, 0, 0, 0.022, 0.022, 0.002)
    ball(lock, black.clone(), 0, 0.005, 0.002, 0.0063, 0.0063, 0.001)
    box(lock, black.clone(), 0, -0.006, 0.002, 0.006, 0.015, 0.0012)
    for (const y of [0.017, 0.178]) box(plate, gold, s * 0.029, y, span / 2, 0.0007, 0.0012, span - 0.055)
  }
  for (const y of [0.263, 1.201, 2.11]) rod(door, bronze, [0, y, 0], [0, y + 0.148, 0], 0.012)
  for (let k = 0; k < 4; k++) {
    const y = 0.038 + k * 0.00074
    const edge = r - 0.047 + k * 0.003
    for (const lip of [0, 1]) {
      const x = -0.02912 - lip * 0.00008
      const h = y + lip * 0.00039
      wire(plate, lip ? gold : black, [
        [x, h - 0.0012, edge],
        [x, h, r - 0.036],
        [x, h + 0.0009, r - 0.031],
        [x, h + 0.0014, r - 0.029 + k * 0.00085],
      ], lip ? 0.00014 : 0.00033)
    }
  }
  const rims = group(glasses)
  rims.scale.setScalar(0.001)
  rims.rotation.z = -0.606
  const rolled = gold.clone()
  rolled.color.set('#deb776')
  rolled.roughness = 0.299
  rolled.metalness = 0.82
  rolled.bumpMap = wear
  rolled.bumpScale = 0.000063
  const celluloid = new T.MeshPhysicalMaterial({
    color: '#65321c',
    roughness: 0.34,
    clearcoat: 0.56,
    map: wear,
  })
  const polish = canvas(256, 128, (c) => {
    const edge = c.createLinearGradient(0, 0, 0, 128)
    edge.addColorStop(0, '#fff')
    edge.addColorStop(0.03, '#dedede')
    edge.addColorStop(0.1, '#888')
    edge.addColorStop(1, '#777')
    c.fillStyle = edge
    c.fillRect(0, 0, 256, 128)
    for (let i = 0; i < 16; i++) {
      c.strokeStyle = '#ffffff3d'
      c.lineWidth = 0.5
      c.beginPath()
      c.arc(128, 137, 31 + i * 6, 3.4 + i * 0.13, 3.62 + i * 0.13)
      c.stroke()
    }
  })
  polish.colorSpace = T.NoColorSpace
  polish.wrapT = T.ClampToEdgeWrapping
  const glass = new T.MeshPhysicalMaterial({
    color: '#9eaead',
    roughness: 0.08,
    clearcoat: 0.93,
    transparent: true,
    alphaMap: polish,
    opacity: 0.296,
    depthWrite: false,
  })
  const pearl = new T.MeshPhysicalMaterial({ color: '#cbb790', roughness: 0.48, clearcoat: 0.32 })
  const slot = black.clone()
  for (const s of [-1, 1]) {
    const rim = group(rims, 0, 24, s * 31)
    const hoop = ring(rim, rolled, 0, 0, 0, 23, 0.945, 112)
    hoop.rotation.y = PI / 2
    hoop.scale.z = 1.32
    ring(rim, bronze, -0.93, 0, 0, 22.82, 0.28, 96).rotation.y = PI / 2
    ring(rim, gold, 1.06, 0, 0, 22.82, 0.237, 96).rotation.y = PI / 2
    for (const face of [-1, 1]) {
      const lens = surface(rim, glass, 78, 14, (u, v) => {
        const a = u * 2 * PI * face
        return [
          1.6 * (1 - v * v) + face * (0.63 + 0.14 * v * v),
          22.4 * v * Math.sin(a),
          22.4 * v * Math.cos(a),
        ]
      })
      lens.castShadow = false
    }
    wire(
      rims,
      rolled,
      [
        [0, 26, 8.1 * s],
        [-2, 26, s * 8.3],
        [-5.3, 22.4, s * 10.1],
        [-6, 20.7, 10 * s],
      ],
      0.67,
      false,
      19,
      9,
    )
    const nose = ball(rims, pearl, -6.6, 19, 9.7 * s, 3.15, 5.85, 0.94, 28)
    nose.rotation.x = -s * 0.34
    nose.rotation.z = -0.52
    ball(rims, gold, -6.4, 20.2, 10.76 * s, 1.36, 1.6, 0.71, 18)
    box(rims, bronze, -1.05, 29.1, 55.1 * s, 3.38, 3.81, 4.98, 0.86)
    const screw = group(rims, 0.62, 29.1, 55.4 * s)
    screw.rotation.y = PI / 2
    ring(screw, rolled, 0, 0, 0, 1.41, 0.19, 21)
    cylinder(screw, gold, 0, 0, 0.09, 1.06, 0.32, 1.06, 18).rotation.x = PI / 2
    box(screw, slot, 0, 0, 0.26, 1.76, 0.23, 0.032).rotation.z = s * 0.58
    for (const y of [27.65, 30.57]) {
      box(rims, rolled, -3.39, y, 56 * s, 5.9, 1.07, 3.07, 0.45)
      cylinder(rims, rolled, -6, y, s * 56, 1.65, 1.19, 1.65, 24)
    }
    cylinder(rims, bronze, -6, 29.1, s * 56, 1.66, 1.74, 1.66, 24)
    cylinder(rims, rolled, -6, 31.27, s * 56, 1.24, 0.42, 1.24, 24)
    box(rims, slot, -6, 31.499, s * 56, 1.83, 0.064, 0.29).rotation.y = 0.47
    const outer = s === -1,
      x = outer ? -13 : -8,
      y = outer ? 23 : 31.5
    wire(
      rims,
      rolled,
      [
        [-6, 29.1, 56 * s],
        [x, 29.1, 50 * s],
        [x, y, 29 * s],
        [x, y, -32 * s],
        [x - 0.45, y - 0.22, -43 * s],
      ],
      0.912,
      false,
      62,
      12,
    )
    const hook = [
      [x, y, -37 * s],
      [x - 0.7, y - 1, -46 * s],
      [x - 1.6, y - 5, -53 * s],
      [x - 1.8, y - 13, -57 * s],
      [x - 1.4, y - 18, -56.1 * s],
    ]
    wire(rims, celluloid, hook, 1.45, false, 38, 14)
    ball(rims, celluloid, ...(hook[4] as [number, number, number]), 1.45)
    ring(rims, gold, x, y, -37 * s, 1.42, 0.26, 24)
  }
  const cotton = new T.MeshStandardMaterial({ color: '#f7e5bd', roughness: 0.97 })
  const binding = Array.from({ length: 169 }, (_, k) => {
    const t = k / 168,
      a = t * 22 * PI
    return [
      -13.23 + 1.43 * Math.sin(a),
      28.89 - 2.78 * t + 1.49 * Math.cos(a),
      -48.87 + 8.62 * t + 0.39 * Math.cos(a),
    ]
  })
  wire(rims, cotton, binding, 0.495, false, 188, 8)
  wire(
    rims,
    cotton,
    [
      [-13.9, 28, -48],
      [-14.6, 27, -44],
      [-14.9, 25.5, -43.3],
      [-14.2, 25.3, -45.3],
      [-15.4, 23, -46.8],
      [-15.1, 22.5, -48],
    ],
    0.455,
  )
  ball(rims, cotton, -14.2, 26.8, -44.2, 0.83, 1.09, 1.08)
  const engraving = canvas(1024, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    for (const [t, col] of [
      [0, '#89603c'],
      [0.21, '#e9c588'],
      [0.8, '#ce9c5f'],
      [1, '#986e4a'],
    ] as const)
      g.addColorStop(t, col)
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 128)
    c.textAlign = 'center'
    c.font = 'bold 97px Georgia'
    c.fillStyle = '#ffe8ae'
    c.fillText('·  M A R T I N  ·', 515, 103)
    c.fillStyle = '#29180f'
    c.fillText('·  M A R T I N  ·', 512, 97)
  })
  box(rims, rolled, -13, 23, 0, 2.23, 4.64, 38, 1.05, 4)
  flat(
    rims,
    new T.MeshStandardMaterial({ map: engraving, roughness: 0.42, metalness: 0.48 }),
    -14.13,
    23,
    0,
    34,
    3.88,
  ).rotation.y = -PI / 2
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) ring(rims, bronze, -13, 23, s * (19.38 + j * 1.28), 0.97, 0.259, 24)
    const scroll = group(rims, -11.84, 23, 0)
    scroll.rotation.y = PI / 2
    wire(
      scroll,
      bronze,
      [
        [0, 0, 0],
        [s * 3, 0.93, 0],
        [s * 6.4, -0.15, 0],
        [s * 10, -0.94, 0],
        [s * 12.7, 0.12, 0],
        [s * 14.8, 0.97, 0],
        [s * 16.9, 0, 0],
      ],
      0.18,
      false,
      32,
      5,
    )
    for (const i of [0, 1, 2]) {
      const leaf = ball(scroll, gold, s * (4.7 + i * 4.7), (i % 2 ? 1 : -1) * 0.65, 0, 1.34, 0.39, 0.2, 10)
      leaf.rotation.z = s * (i % 2 ? 1 : -1) * 0.35
    }
    ball(scroll, bronze, s * 16.9, 0, 0, 0.48, 0.48, 0.26, 12)
    const joint = group(rims, 0.43, 30.7, s * 8.47)
    joint.rotation.set(-0.57 * s, 0, -0.47)
    cylinder(joint, bronze, 0, 0, 0, 1.54, 2.25, 1.59, 24)
    for (const y of [-1.07, 1.07]) ring(joint, gold, 0, y, 0, 1.58, 0.25, 24).rotation.x = PI / 2
  }
  wire(
    rims,
    rolled,
    [
      [0, 30, -8.91],
      [1.8, 33.55, -6.6],
      [2.5, 35.1, 0],
      [1.8, 33.55, 6.6],
      [0, 30, 8.91],
    ],
    1.19,
    false,
    42,
    15,
  )
  wire(
    rims,
    blood,
    Array.from({ length: 33 }, (_, i) => {
      const a = -0.39 + (0.69 * i) / 32
      return [-0.37, 24 - 23.1 * Math.cos(a), -31 + 23.1 * Math.sin(a)]
    }),
    1.027,
    false,
    37,
    11,
  )
  for (let j = 0; j < 11; j++) {
    const a = 0.29 * Math.sin(j * 1.24)
    if (j % 2 === 0) {
      const r = 21.9 - (j % 3) * 0.59
      ball(
        rims,
        blood,
        1.6 * (1 - (r / 22.4) ** 2) + 0.75,
        24 - r * Math.cos(a),
        -31 + r * Math.sin(a),
        0.09,
        0.15 + 0.18 * Math.sin(j) ** 2,
        0.26,
        9,
      )
    }
    ball(
      rims,
      blood,
      -1.14,
      24 - 22.9 * Math.cos(a),
      -31 + 22.9 * Math.sin(a),
      0.24,
      0.27 + 0.41 * Math.cos(j) ** 2,
      0.56,
      12,
    )
  }
  rims.updateMatrixWorld(true)
  const bounds = new T.Box3()
  rims.traverse((o: any) => {
    if (o.isMesh && !o.material.transparent) bounds.expandByObject(o, true)
  })
  rims.position.y = -bounds.min.y
  const offset = -0.029 - bounds.max.x
  const traceOrigin = new V()
  let low = Infinity
  rims.traverse((o: any) => {
    if (o.material !== blood) return
    const pos = o.geometry.attributes.position,
      at = new V()
    for (let i = 0; i < pos.count; i++) {
      at.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld)
      if (at.y < low) {
        traceOrigin.copy(at)
        low = at.y
      }
    }
  })
  shadow(glasses, 0.006, 0.00031, 0, 0.054, 0.165, 0.85)
  for (const s of [-1, 1]) shadow(glasses, 0.0006, 0.00033, 0.031 * s, 0.014, 0.036, 0.94)
  const point = (a: number, t = r + traceOrigin.z, dx = offset + traceOrigin.x) =>
    new V(pivot.x + dx * Math.cos(a) - t * Math.sin(a), 0.00048, pivot.z + dx * Math.sin(a) + t * Math.cos(a))
  const stains = group(study)
  const smear = canvas(4096, 192, (c) => {
    let seed = 971
    const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
    const dab = (x: number, y: number, w: number, h: number, alpha: number) => {
      c.globalAlpha = alpha
      c.beginPath()
      c.ellipse(x, y, w, h, rand() * 0.18 - 0.09, 0, 2 * PI)
      c.fill()
    }
    for (const [x, y, radius] of [[86, 90, 21], [274, 99, 9], [3810, 95, 13], [3988, 90, 15]]) {
      c.fillStyle = '#511109'
      for (let i = 0; i < 200; i++) {
        const angle = rand() * 2 * PI
        const size = Math.sqrt(rand()) * radius
        dab(x + Math.sin(angle) * size * 1.42, y + Math.cos(angle) * size,
          2 + rand() * 7, 1 + rand() * 4, 0.2 + rand() * 0.49)
      }
      for (let i = 0; i < 13; i++) {
        const scale = 1 + rand() ** 2 * 6
        dab(x + (rand() - 0.5) * 127, y + (rand() - 0.5) * 129, scale, scale, 0.87)
      }
    }
    for (const [a, b, width] of [
      [0, 0.08, 16], [0.075, 0.145, 7], [0.152, 0.166, 4],
      [0.28, 0.29, 3], [0.861, 0.893, 4], [0.903, 1, 12],
    ]) {
      for (let i = 0; i < 29; i++) {
        const side = (rand() - 0.5) * width * 2
        const length = 0.21 + rand() * 0.79
        const offset = rand() * (1 - length)
        c.fillStyle = i % 3 ? '#671c10' : '#39120c'
        for (let x = 0; x < (b - a) * 4096 * length; x += 1 + rand() * 3) {
          const f = x / ((b - a) * 4096) + offset
          if (rand() < 0.16 + f * 0.35) continue
          dab(80 + (a + (b - a) * f) * 3936, 96 + side * (1 - f * 0.48) + rand() * 2,
            1 + rand() * 7, 0.4 + rand() * 1.9, 0.08 + rand() * 0.38)
        }
      }
    }
    for (const x of [83, 214, 3759, 4014]) {
      c.fillStyle = '#4c0c08'
      for (let i = 0; i < 67; i++) {
        const size = 0.6 + rand() ** 5 * 6
        dab(x + (rand() - 0.5) * 48, 96 + (rand() - 0.5) * 37, size, size, 0.42)
      }
      for (let i = 0; i < 28; i++) {
        const size = rand() ** 3 * 4
        dab(x + (rand() - 0.5) * 120, 96 + (rand() - 0.5) * 144, size, size * 0.95, 0.69)
      }
    }
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 900; i++) {
      c.globalAlpha = 0.15 + rand() * 0.75
      c.fillRect((rand() < 0.5 ? 0 : 3456) + rand() * 640, 56 + rand() * 79, 2 + rand() * 9, 1.4 + rand() * 2)
    }
    for (let i = 0; i < 420; i++) {
      c.globalAlpha = rand() * 0.42
      c.fillRect(rand() * 4096, 0, 0.7 + rand() * 1.2, 192)
    }
  })
  const trail = surface(stains, new T.MeshStandardMaterial({
    map: smear, transparent: true, depthWrite: false, roughness: 0.91, color: '#c4af95',
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }), 96, 1, (u, v) => point(
    T.MathUtils.lerp(start, stop, (u * 4096 - 80) / 3936), r + traceOrigin.z + (v - 0.5) * 0.054,
  ).toArray())
  trail.userData.trace = true
  trail.castShadow = false
  const transfer = canvas(512, 512, (c) => {
    let state = 788
    const rand = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let j = 0; j < 1100; j++) {
      const a = 6.283 * rand(),
        r = rand() ** 1.95,
        x = 251 + 180 * r * Math.cos(a),
        y = 245 + 105 * r * Math.sin(a) + 24 * Math.sin(x * 0.04)
      c.fillStyle = 'rgba(51,4,1,' + (0.13 + rand() * 0.39) + ')'
      c.beginPath()
      c.ellipse(x, y, 2 + 9 * rand(), 2 + 5 * rand(), a, 0, 6.284)
      c.fill()
    }
  })
  const mark = flat(
    study,
    new T.MeshBasicMaterial({
      color: '#702d22',
      map: transfer,
      transparent: true,
      opacity: 0.77,
      depthWrite: false,
      blending: T.NormalBlending,
    }),
    0.441,
    0.0165,
    0.563,
    0.32,
    0.245,
  )
  mark.rotation.x = -PI / 2
  dressDagger(knife)
  for (const q of [plate, handle, glasses, knife, stains]) combine(q)
  knife.visible = false
  function poseDoor(t: number) {
    door.rotation.y = -stop * T.MathUtils.clamp(t, 0, 1)
  }
  function poseGlasses(t: number) {
    const a = T.MathUtils.lerp(start, stop, T.MathUtils.clamp(t, 0, 1))
    glasses.rotation.y = -a
    glasses.position.copy(point(a, r, offset))
    glasses.position.y = 0
  }
  poseDoor(1)
  poseGlasses(1)
  function check() {
    const q = new T.Box3()
    const local = (p: T.Group) => {
      const g = p.clone()
      g.position.set(0, 0, 0)
      g.rotation.set(0, 0, 0)
      const bounds = new T.Box3()
      g.updateMatrixWorld(true)
      g.traverse((o: any) => {
        if (o.isMesh && !o.material.transparent) bounds.expandByObject(o, true)
      })
      return bounds
    }
    const angle = door.rotation.y
    const swept = local(door)
    const rim = local(glasses)
    const gap = -0.029 - (offset + rim.max.x)
    let wood = Infinity,
      feet = Infinity
    for (let i = 0; i <= 180; i++) {
      const t = i / 180,
        a = start + (stop - start) * t
      poseDoor(a / stop)
      poseGlasses(t)
      wood = Math.min(wood, q.setFromObject(glasses, true).min.x - 2.18)
      feet = Math.min(feet, q.setFromObject(door, true).min.x - 1.93)
    }
    door.rotation.y = angle
    door.updateMatrixWorld()
    poseGlasses(1)
    const entry = point(start)
    const traceGap = low - bounds.min.y
    const pass =
      traceGap < 0.00025 &&
      wood > 0 &&
      feet > 0 &&
      Math.abs(gap) < 0.0004 &&
      swept.min.y < rim.max.y &&
      swept.min.y > 0 &&
      Math.abs(rim.min.y) < 0.0003
    return {
      pass,
      units: 'm',
      samples: 181,
      wood,
      feet,
      plateHeight: swept.min.y,
      rimHeight: rim.max.y,
      floorGap: rim.min.y,
      traceGap,
      plateGap: gap,
      start: entry.toArray(),
      end: point(stop).toArray(),
      bladeVisible: knife.visible,
    }
  }
  return {
    door,
    plate,
    handle,
    glasses,
    knife,
    poseDoor,
    poseGlasses,
    check,
    stains,
    trace: (t: number) => point(T.MathUtils.lerp(start, stop, t)),
    sweep: (v: number) => point(stop * v, r + traceOrigin.z, -0.029),
    firstContact: start / stop,
  }
}
