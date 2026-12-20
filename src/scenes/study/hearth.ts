import * as T from 'three'
import {
  group,
  box,
  ball,
  cylinder,
  wire,
  paint,
  canvas,
  PI,
  sin,
  cos,
  tau,
  ring,
  rod,
  lathe,
  wear,
} from '../../engine/geometry/kit'
export function hearth(fire, { oak, post, dark, old, aged, gold, black, coal, wallpaper, frame }) {
  let seed = 981
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (a) => a[Math.floor(rand() * a.length)]
  const glaze = canvas(512, 512, (c) => {
    const g = c.createRadialGradient(233, 216, 40, 256, 256, 321)
    g.addColorStop(0, '#ac5841')
    g.addColorStop(0.7, '#7e3020')
    g.addColorStop(1, '#431911')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    c.lineWidth = 5
    c.strokeStyle = '#b26545'
    c.strokeRect(21, 21, 470, 470)
    c.translate(256, 256)
    for (let i = 0; i < 4; i++) {
      c.rotate(PI / 2)
      c.save()
      c.translate(169, 169)
      c.rotate(PI * 0.25)
      for (const s of [1, -1]) {
        c.scale(1, s)
        c.beginPath()
        c.moveTo(59, 0)
        c.bezierCurveTo(-114, 7, -29, 141, -137, 100)
        c.bezierCurveTo(-177, 83, -115, 54, -132, 81)
        c.stroke()
        c.beginPath()
        c.ellipse(-37, 42, 41, 14, -0.61, 0, tau)
        c.stroke()
      }
      c.restore()
    }
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4)
      c.beginPath()
      c.moveTo(19, 0)
      c.bezierCurveTo(72, -47, 117, -47, 172, 0)
      c.bezierCurveTo(114, 41, 64, 34, 19, 0)
      c.strokeStyle = '#5f211a'
      c.lineWidth = 13
      c.stroke()
      c.strokeStyle = '#ba7657'
      c.lineWidth = 4
      c.stroke()
      c.beginPath()
      c.ellipse(94, 0, 39, 13, 0, 0, tau)
      c.stroke()
    }
    for (let i = 0; i < 20000; i++) {
      c.fillStyle = i % 2 ? '#edab743b' : '#24130e33'
      c.fillRect(512 * rand() - 256, 512 * rand() - 256, 1 + rand() * 3, 1 + rand() * 3)
    }
  })
  const tiles = ['#d6ae98', '#eadbcc', '#e0b79a'].map((c) =>
    paint(c, 0.335, 0.06, glaze, { bumpMap: glaze, bumpScale: 0.017 }),
  )
  const iron = paint('#433f39', 0.52, 0.68, undefined, { bumpMap: wear, bumpScale: 0.0012 })
  const masonry = ['#604439', '#654537', '#573d34', '#4d3833', '#70483b'].map((c) =>
    paint(c, 0.9, 0, undefined, { bumpMap: wear, bumpScale: 0.004 }),
  )
  box(fire, wallpaper(1.77, 2.16), 0, 2.079, 0.006, 1.774, 2.16, 0.226)
  box(fire, iron, 0, 0.54, -0.084, 0.949, 0.95, 0.041)
  for (let j = 0; j < 12; j++) {
    for (let x = -0.39; x < 0.389;) {
      const w = Math.min(0.39 - x, j % 2 && x === -0.39 ? 0.098 : 0.195)
      if (w > 0.005)
        box(
          fire,
          j >= 8 ? iron : pick(masonry),
          x + w * 0.5,
          0.133 + j * 0.077,
          -0.047 + rand() * 0.004,
          w - 0.004,
          0.073,
          0.041,
          0.004,
          1,
        )
      x += w
    }
  }
  for (const s of [-1, 1]) {
    box(fire, coal, 0.627 * s, 0.559, 0.096, 0.48, 0.975, 0.291)
    const cheek = group(fire, s * 0.355, 0, 0.115)
    cheek.rotation.y = -0.21 * s
    for (let j = 0; j < 10; j++)
      for (let h = 0; h < 2; h++)
        box(cheek, pick(masonry), 0, 0.132 + j * 0.077, h * 0.171 - 0.074, 0.065, 0.073, 0.165, 0.003)
  }
  box(fire, iron, 0, 0.774, 0.139, 0.777, 0.134, 0.331, 0.01)
  for (let k = -4; k <= 4; k++)
    for (let j = 0; j < 6; j++) {
      if (Math.abs(k) < 3 && j < 4) continue
      box(fire, pick(tiles), k * 0.151, 0.168 + j * 0.155, 0.264, 0.148, 0.151, 0.048, 0.005, 2)
    }
  box(fire, iron, 0, 0.784, 0.295, 0.779, 0.167, 0.042, 0.006)
  for (const s of [-1, 1]) {
    box(fire, iron, s * 0.368, 0.395, 0.296, 0.051, 0.63, 0.043, 0.007)
    for (let k = 0; k < 15; k++)
      box(fire, iron, s * (0.367 - k * 0.002), 0.547 + k * 0.011, 0.29, 0.038 + 0.004 * k, 0.012, 0.044)
  }
  for (const [w, t, z, m] of [
    [0.385, 0.011, 0.313, iron],
    [0.375, 0.004, 0.325, aged],
    [0.359, 0.012, 0.322, iron],
    [0.349, 0.004, 0.327, old],
  ]) {
    const pts = Array.from({ length: 49 }, (_, i) => [
      w * cos((i * PI) / 48),
      0.51 + 0.222 * sin((i * PI) / 48),
      z,
    ])
    wire(fire, m, pts, t, false, 54, 12)
    for (const s of [-1, 1]) rod(fire, m, [w * s, 0.092, z], [w * s, 0.511, z], t, 16)
  }
  for (let j = -16; j <= 16; j++) {
    const t = j * 0.0179,
      h = 0.735 - 0.116 * (j / 16) ** 2
    rod(fire, iron, [t, h, 0.321], [t * 1.11, 0.85, 0.322], 0.0035)
  }
  for (const s of [-1, 1]) {
    const x = 0.743 * s
    box(fire, dark, x, 0.566, 0.224, 0.198, 1.112, 0.414, 0.016)
    box(fire, oak, x, 0.571, 0.417, 0.143, 0.963, 0.091, 0.013)
    for (let k = -2; k <= 2; k++)
      box(fire, k % 2 === 0 ? post : old, x + k * 0.023, 0.553, 0.465, 0.012, 0.717, 0.014, 0.005, 1)
    for (const [y, w, h] of [
      [0.094, 0.223, 0.188],
      [0.203, 0.235, 0.028],
      [0.929, 0.197, 0.056],
      [1.023, 0.244, 0.144],
    ])
      box(fire, post, x, y, 0.32, w, h, 0.35, 0.012)
    for (const r of [0.058, 0.05]) ring(fire, aged, x, 1.027, 0.498, r, 0.0034)
    for (let k = 0; k < 10; k++) {
      const a = (k * tau) / 10
      ball(fire, old, x + 0.027 * cos(a), 1.027 + 0.027 * sin(a), 0.499, 0.022, 0.008, 0.006, 10).rotation.z = a
    }
    ball(fire, gold, x, 1.027, 0.501, 0.012, 0.012, 0.009)
  }
  box(fire, dark, 0, 1.092, 0.259, 1.614, 0.247, 0.371, 0.012)
  for (const [y, w, h, d] of [
    [1.163, 1.713, 0.066, 0.466],
    [1.206, 1.754, 0.032, 0.5],
    [1.254, 1.807, 0.071, 0.56],
    [1.302, 1.86, 0.035, 0.59],
  ])
    box(fire, y === 1.206 ? aged : post, 0, y, d * 0.5, w, h, d, 0.009)
  frame(fire, old, 0, 1.063, 0.449, 1.169, 0.119, 0.01)
  for (const s of [-1, 1]) {
    const scroll = group(fire, 0, 1.057, 0.451)
    for (const k of [0, 1]) {
      wire(
        scroll,
        k ? aged : post,
        Array.from({ length: 72 }, (_, i) => {
          const t = i / 71
          return [s * (0.018 + 0.51 * t), 0.031 * sin(5 * PI * t + k * PI), 0.001 * cos(t * 6)]
        }),
        k ? 0.0022 : 0.006,
        false,
        80,
      )
    }
  }
  const marble = canvas(1024, 512, (c) => {
    c.fillStyle = '#252322'
    c.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 50; i++) {
      let y = rand() * 810 - 150
      c.strokeStyle = i % 3 ? '#b09a7618' : '#c2b29843'
      c.lineWidth = 0.6 + rand() * 1.8
      c.beginPath()
      c.moveTo(0, y)
      for (let j = 1; j <= 256; j++) {
        y += 0.82 + 1.21 * sin(j * 0.081 + i * 3) + (rand() - 0.5) * 7
        c.lineTo(j * 4, y)
      }
      c.stroke()
    }
  })
  const stone = paint('#f4efe7', 0.32, 0, marble, { bumpMap: wear, bumpScale: 0.0007 })
  box(fire, stone, 0, 0.034, 0.346, 1.806, 0.068, 0.812, 0.013)
  box(fire, stone, 0, 0.078, 0.346, 1.832, 0.032, 0.834, 0.009)
  box(fire, aged, 0, 0.054, 0.75, 1.765, 0.004, 0.004)
  box(fire, iron, 0, 0.119, 0.165, 0.621, 0.05, 0.379, 0.009)
  box(fire, iron, 0, 0.119, 0.361, 0.548, 0.039, 0.021, 0.004)
  wire(
    fire,
    aged,
    [
      [-0.048, 0.119, 0.373],
      [-0.034, 0.119, 0.389],
      [0.034, 0.119, 0.389],
      [0.048, 0.119, 0.373],
    ],
    0.004,
  )
  for (let j = -6; j <= 6; j++) {
    const x = j * 0.045
    wire(
      fire,
      iron,
      [
        [x, 0.175, 0.002],
        [x, 0.174, 0.186],
        [x, 0.195, 0.288],
        [x, 0.311, 0.344],
      ],
      0.008,
    )
  }
  for (const s of [-1, 1]) {
    const x = s * 0.295
    lathe(
      fire,
      iron,
      x,
      0.094,
      0.355,
      [
        [0, 0],
        [0.031, 0],
        [0.031, 0.012],
        [0.019, 0.023],
        [0.01, 0.051],
        [0.014, 0.068],
        [0.015, 0.258],
        [0.024, 0.266],
        [0.017, 0.288],
        [0, 0.288],
      ],
      28,
    )
    ball(fire, aged, x, 0.394, 0.355, 0.027, 0.035, 0.027)
    for (const y of [0.165, 0.351]) ring(fire, aged, x, y, 0.355, 0.019, 0.003).rotation.x = PI / 2
  }
  for (const y of [0.188, 0.253, 0.32]) {
    wire(
      fire,
      iron,
      [
        [-0.297, y, 0.343],
        [0, y, 0.315 + (y - 0.2) * 0.41],
        [0.297, y, 0.343],
      ],
      0.012,
    )
  }
  const ash = paint('#766960', 1),
    char = paint('#231a15', 0.88, 0, undefined, { bumpMap: wear, bumpScale: 0.009 })
  for (let k = 0; k < 79; k++)
    ball(
      fire,
      k % 3 ? char : ash,
      (rand() - 0.5) * 0.499,
      0.183 + rand() * 0.025,
      0.063 + 0.206 * rand(),
      rand() * 0.045 + 0.009,
      0.022,
      0.031,
      7,
    )
  for (let j = 0; j < 3; j++) {
    const log = group(fire, 0.018 * (j - 1), j === 2 ? 0.318 : 0.248, 0.108 + (j % 2) * 0.117)
    log.rotation.y = (j - 1) * 0.216
    const w = 0.417 - j * 0.021
    rod(log, char, [-w * 0.5, 0, 0], [w * 0.5, 0, 0], 0.054, 28)
    for (let k = 0; k < 17; k++) {
      const a = (k * tau) / 17
      wire(
        log,
        k % 6 ? char : ash,
        Array.from({ length: 8 }, (_, i) => [
          w * (i / 7 - 0.5),
          0.054 * cos(a) + rand() * 0.006,
          0.053 * sin(a) + rand() * 0.009,
        ]),
        0.002 + rand() * 0.007,
        false,
        8,
        6,
      )
    }
  }
  const tools = group(fire, 0.682, 0.094, 0.614)
  lathe(tools, iron, 0, 0, 0, [
    [0, 0],
    [0.094, 0],
    [0.096, 0.012],
    [0.082, 0.023],
    [0.046, 0.026],
    [0.017, 0.047],
    [0.009, 0.068],
    [0.009, 0.611],
    [0.017, 0.63],
    [0.008, 0.641],
    [0, 0.65],
  ])
  for (const y of [0.023, 0.073, 0.59])
    ring(tools, aged, 0, y, 0, y === 0.023 ? 0.081 : 0.012, 0.003).rotation.x = PI / 2
  ball(tools, gold, 0, 0.647, 0, 0.016, 0.022, 0.016)
  for (let i = 0; i < 3; i++) {
    const tool = group(tools)
    tool.rotation.y = -1.52 + 1.77 * i
    wire(
      tool,
      aged,
      [
        [0, 0.578, 0],
        [0, 0.569, 0.042],
        [0, 0.573, 0.063],
        [0, 0.588, 0.074],
      ],
      0.004,
    )
    const handle = group(tool, 0, 0.576, 0.051)
    handle.rotation.x = -0.082
    ring(handle, aged, 0, 0, 0, 0.019, 0.0037)
    lathe(
      handle,
      aged,
      0,
      -0.129,
      0,
      [
        [0, 0],
        [0.014, 0.002],
        [0.016, 0.012],
        [0.009, 0.019],
        [0.013, 0.052],
        [0.012, 0.084],
        [0.009, 0.092],
        [0.016, 0.1],
        [0.008, 0.114],
        [0, 0.116],
      ],
      24,
    )
    rod(handle, iron, [0, -0.116, 0], [0, -0.485, 0], 0.005)
    if (i === 0)
      wire(
        handle,
        iron,
        [
          [0, -0.475, 0],
          [0, -0.521, 0],
          [0, -0.503, 0.037],
        ],
        0.005,
      )
    if (i === 1) {
      box(handle, iron, 0, -0.48, 0, 0.073, 0.089, 0.006, 0.003)
      box(handle, iron, 0, -0.523, 0.015, 0.073, 0.005, 0.034, 0.002)
      for (const s of [-1, 1]) box(handle, iron, s * 0.035, -0.493, 0.01, 0.003, 0.062, 0.022)
    }
    if (i === 2)
      for (const s of [-1, 1])
        wire(
          handle,
          iron,
          [
            [0, -0.39, 0],
            [s * 0.023, -0.466, 0],
            [s * 0.007, -0.517, 0],
          ],
          0.004,
        )
  }
  for (const s of [-1, 1]) {
    for (const z of [0.456, 0.69]) {
      lathe(
        fire,
        aged,
        s * 0.49,
        0.094,
        z,
        [
          [0, 0],
          [0.029, 0],
          [0.026, 0.013],
          [0.01, 0.031],
          [0.01, 0.071],
          [0.019, 0.08],
          [0.009, 0.09],
        ],
        28,
      )
      ball(fire, gold, s * 0.49, 0.191, z, 0.017)
    }
    rod(fire, aged, [s * 0.49, 0.165, 0.456], [s * 0.49, 0.165, 0.69], 0.007)
  }
  for (const y of [0.111, 0.165]) rod(fire, aged, [-0.49, y, 0.69], [0.49, y, 0.69], 0.007, 20)
  for (let i = -20; i <= 20; i++) rod(fire, old, [i * 0.023, 0.114, 0.69], [i * 0.023, 0.165, 0.69], 0.002, 8)
}
