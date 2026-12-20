import * as T from 'three'
import {
  group,
  room,
  paint,
  canvas,
  mesh,
  surface,
  box,
  ball,
  ring,
  lathe,
  cylinder,
  wire,
  rod,
  PI,
  tau,
  sin,
  cos,
  rand,
  old,
  gold,
  bright,
  bone,
  tan,
  strap,
  black,
  combine,
  flat,
} from '../../engine/geometry/kit'
export function baggage() {
  const bag = group(room, -0.359, 0.489, -1.234)
  bag.rotation.y = 0.414
  const fixed = group(bag),
    lid = group(bag, 0, 0.236, -0.111)
  const thread = paint('#bc915e'),
    piping = paint('#713819', 0.5)
  const edge = (p, points, r = 0.003) => wire(p, piping, points, r)
  const stitch = (p, points) => {
    const path = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a))),
      n = Math.ceil(path.getLength() / 0.007)
    for (let i = 0; i < n; i++)
      rod(p, thread, path.getPoint(i / n).toArray(), path.getPoint((i + 0.57) / n).toArray(), 0.00055, 4)
  }
  const leather = tan.clone()
  leather.onBeforeCompile = tan.onBeforeCompile
  leather.customProgramCacheKey = tan.customProgramCacheKey
  leather.side = T.DoubleSide
  leather.color.set('#a45530')
  leather.roughness = 0.458
  for (let s of [-1, 1]) {
    const side = (u: number, v: number) => {
      const x = (u - 0.5) * 0.555,
        y = 0.012 + v * 0.231,
        wr =
          (0.008 * cos(21 * u + v * 8) + 0.003 * sin(u * 38 + 3 * v) + 0.0035 * cos(20 * v + 6 * u)) *
          sin(v * PI)
      return [
        x,
        y,
        s *
          (0.105 +
            0.014 * sin(PI * v) +
            wr * 0.74 -
            0.004 * Math.exp(-((Math.abs(x) - 0.172) ** 2) / 0.00081) -
            0.012 * Math.pow(Math.abs(u * 2 - 1), 7) +
            0.003 * sin(32 * v + 21 * u) * Math.pow(Math.abs(u * 2 - 1), 4)),
      ]
    }
    surface(fixed, leather, 104, 56, side)
    const join = Array.from({ length: 48 }, (_, i) => side(i / 47, 0.934))
    stitch(
      fixed,
      join.map(([x, y, z]) => [x, y, z + s * 0.0004]),
    )
    box(fixed, strap, 0, 0.127, s * 0.094, 0.53, 0.217, 0.012, 0.006)
    box(fixed, strap, s * 0.249, 0.128, 0, 0.027, 0.222, 0.181, 0.012)
    const corner = group(fixed, s * 0.232, 0.061, 0)
    for (let k of [-1, 1]) {
      const boot = group(corner, 0, 0, k * 0.081)
      box(boot, strap, 0, -0.018, 0, 0.099, 0.068, 0.071, 0.023, 5)
      ball(boot, old, s * 0.027, -0.011, k * 0.034, 0.0047, 0.0047, 0.0027)
      wire(
        boot,
        piping,
        [
          [s * 0.048, -0.028, k * 0.017],
          [s * 0.031, 0.009, k * 0.031],
          [s * 0.011, 0.015, k * 0.034],
          [-s * 0.028, 0.015, k * 0.034],
          [-s * 0.05, 0.004, k * 0.023],
        ],
        0.002,
      )
    }
    const sideFold = (u, v) => {
      const sag = Math.sin(v * PI),
        compression = Math.pow(v, 3)
      const wav =
        0.011 * cos(v * 6 + sin(u * 4)) - 0.008 * sin(11 * u + 6 * v) * sag + 0.003 * sin(v * 24 - u * 7) * sag
      return [
        s *
          (0.278 +
            (0.008 + wav + 0.003 * sag - 0.016 * Math.pow(Math.cos((u - 0.5) * PI), 4) * compression) *
              Math.sin(PI * u)),
        0.022 + v * 0.225,
        (u - 0.5) * 0.195,
      ]
    }
    surface(fixed, leather, 53, 52, sideFold)
    for (const dir of [-1, 1]) {
      const path = (u: number, v: number) => {
        const x = (0.2775 - 0.009 * u) * s
        const q = x / 0.555 + 0.5,
          z = side(q, v)[2] * s * dir
        return [x, 0.019 + v * 0.227, dir * (0.0975 + 0.005 * sin(u * PI)) * (1 - u) + z * u]
      }
      surface(fixed, leather, 7, 42, path)
      const seam = Array.from({ length: 26 }, (_, i) => path(0.64, i / 25))
      wire(fixed, piping, seam, 0.0036, false, 55, 8)
    }
    const line = Array.from({ length: 33 }, (_, i) => sideFold(i / 32, 0.984))
    wire(fixed, piping, line, 0.0042, false, 50)
    stitch(
      fixed,
      line.map(([x, y, z]) => [x + s * 0.0008, y - 0.009, z]),
    )
    for (let t of [0.032, 0.968]) {
      const pts = Array.from({ length: 21 }, (_, i) => sideFold(t, 0.044 + i * 0.045))
      stitch(
        fixed,
        pts.map(([x, y, z]) => [x + s * 0.00039, y, z]),
      )
    }
    for (let t of [-1, 1]) ball(fixed, old, s * 0.282, 0.199, 0.072 * t, 0.003, 0.005, 0.005, 12)
    for (let q of [0.02, 0.98])
      edge(
        fixed,
        Array.from({ length: 18 }, (_, i) => sideFold(q, i / 17)),
        0.0022,
      )

    for (let z of [-1, 1]) {
      let pts = [
        [s * 0.273, 0.243, z * 0.092],
        [s * 0.277, 0.172, z * 0.106],
        [s * 0.277, 0.042, z * 0.101],
        [s * 0.259, 0.014, z * 0.097],
        [s * 0.19, 0.009, z * 0.102],
        [0, 0.009, z * 0.105],
      ]
      edge(fixed, pts, 0.004)
      stitch(
        fixed,
        pts.map(([x, y, d]) => [x * 0.979, y + 0.009, d + z * 0.007]),
      )
    }
    box(fixed, old, s * 0.261, 0.248, 0, 0.031, 0.014, 0.199, 0.006)
    for (let r of [-1, 1]) ball(fixed, gold, s * 0.261, 0.258, r * 0.072, 0.006, 0.003, 0.006)
  }
  box(fixed, strap, 0, 0.022, 0, 0.556, 0.043, 0.21, 0.019)
  box(fixed, black, 0, 0.044, 0, 0.51, 0.018, 0.181, 0.006)
  const liningPattern = canvas(512, 512, (c) => {
    c.fillStyle = '#b09b7f'
    c.fillRect(0, 0, 512, 512)
    for (let x = 0; x < 512; x += 32) {
      c.fillStyle = '#41392f'
      c.fillRect(x, 0, 1, 512)
      c.fillRect(x + 5, 0, 1, 512)
      c.fillStyle = '#791a16'
      c.fillRect(x + 14, 0, 2, 512)
      c.fillStyle = '#fcecc8'
      c.fillRect(x + 17, 0, 1, 512)
    }
    for (let y = 0; y < 512; y += 2) {
      c.fillStyle = '#2d160e25'
      c.fillRect(0, y, 512, 1)
    }
  })
  const drill = paint('#aa8b68', 0.94, 0, liningPattern, {
    side: T.DoubleSide,
    bumpMap: liningPattern,
    bumpScale: 0.00015,
  })
  const ox = paint('#57311f', 0.69, 0.03, undefined, { side: T.DoubleSide })
  const spine = paint('#263934', 0.54)
  const pages = paint('#c7a977', 0.84)
  const felt = paint('#403029', 0.92)
  const darkMetal = paint('#815529', 0.33, 0.79)
  const loop = (p, x, y, z, r, t = 0.0014) => {
    ring(p, gold, x, y, z, r, t, 24).rotation.x = PI / 2
  }
  box(fixed, drill, 0, 0.059, 0, 0.485, 0.013, 0.177, 0.006)
  for (const d of [-1, 1]) {
    rod(fixed, old, [-0.255, 0.245, d * 0.102], [0.255, 0.245, d * 0.102], 0.0048, 16)
    box(fixed, ox, 0, 0.232, d * 0.096, 0.505, 0.019, 0.017, 0.004)
    const lining = (u, v) => [
      (u - 0.5) * 0.475,
      0.057 + v * 0.17,
      d * (0.085 - 0.004 * sin(PI * v) * (1.2 + sin(53 * u + v * 5))),
    ]
    surface(fixed, drill, 56, 14, lining)
    stitch(fixed, [
      [-0.226, 0.233, d * 0.087],
      [0, 0.233, d * 0.087],
      [0.226, 0.233, d * 0.087],
    ])
    const end = (u, v) => [
      d * (0.234 - 0.006 * cos(u * 13) * sin(PI * v)),
      0.057 + v * 0.163,
      (u - 0.5) * 0.177,
    ]
    surface(fixed, drill, 22, 12, end)
    for (let i of [-1, 1]) {
      const q = group(fixed, d * 0.222, 0.246, 0.012 + i * 0.07)
      box(q, old, 0, -0.007, 0, 0.048, 0.006, 0.013, 0.002)
      ball(q, gold, d * 0.012, -0.003, 0, 0.003, 0.002, 0.003, 8)
    }
    const x = d * 0.123
    const fold = (u, v) => [
      x + d * (0.012 * sin(PI * v) + 0.002 * sin(u * PI * 3)),
      0.065 + v * (0.143 - 0.008 * sin(u * PI)),
      (u - 0.5) * 0.17,
    ]
    surface(fixed, ox, 22, 14, fold)
    const hem = Array.from({ length: 23 }, (_, i) => fold(i / 22, 1))
    wire(fixed, strap, hem, 0.0038)
    stitch(
      fixed,
      hem.map(([x, y, z]) => [x - d * 0.001, y - 0.005, z]),
    )
    for (let j = -2; j <= 2; j++)
      rod(
        j % 2 ? lid : fixed,
        darkMetal,
        [d * 0.172 + j * 0.014 - 0.0066, j % 2 ? 0 : 0.236, j % 2 ? 0 : -0.111],
        [d * 0.172 + j * 0.014 + 0.0066, j % 2 ? 0 : 0.236, j % 2 ? 0 : -0.111],
        0.005,
        16,
      )
  }
  const greenBook = group(fixed, -0.177, 0.141, -0.012)
  greenBook.rotation.y = 0.047
  box(greenBook, pages, 0, 0, 0, 0.064, 0.13, 0.113, 0.006)
  for (let s of [-1, 1]) {
    box(greenBook, spine, s * 0.034, 0, 0.002, 0.006, 0.137, 0.122, 0.002)
    for (let i = -1; i <= 1; i++) box(greenBook, ox, 0.015 * i, 0.0651, 0.001, 0.00035, 0.0004, 0.097)
  }
  box(greenBook, spine, 0, 0, 0.058, 0.074, 0.137, 0.018, 0.009)
  for (let y of [-0.053, -0.047, 0.047, 0.053]) box(greenBook, darkMetal, 0, y, 0.067, 0.067, 0.0014, 0.0013)
  const stamp = canvas(512, 228, (c) => {
    c.fillStyle = '#263934'
    c.fillRect(0, 0, 512, 228)
    c.fillStyle = '#d3b77d'
    c.textAlign = 'center'
    c.font = '36px Georgia'
    c.fillText('FIELD   NOTES', 256, 97)
    c.font = 'italic 33px Georgia'
    c.fillText('Vol.  II', 256, 157)
    c.strokeStyle = '#b39655'
    c.lineWidth = 5
    c.strokeRect(18, 16, 476, 196)
  })
  flat(greenBook, paint('#d5b789', 0.57, 0.23, stamp), 0, 0.019, 0.0672, 0.063, 0.031)
  box(fixed, felt, 0, 0.114, 0, 0.222, 0.098, 0.141, 0.024, 5)
  box(fixed, drill, 0, 0.159, 0, 0.229, 0.033, 0.144, 0.012)
  const packet = group(fixed, 0.001, 0.179, 0.002)
  packet.rotation.y = -0.049
  for (let i = 0; i < 8; i++) {
    const layer = box(
      packet,
      i % 3 ? pages : bone,
      0.001 * sin(7 * i),
      i * 0.00127,
      0.001 * cos(i * 2),
      0.192 + i * 0.0008,
      0.00117,
      0.114 + i * 0.0013,
      0.00042,
      1,
    )
    layer.rotation.y = 0.045 * cos(i * 2.1)
  }
  for (let s of [-1, 1]) {
    const x = 0.073 * s
    wire(
      packet,
      thread,
      [
        [x, -0.004, -0.063],
        [x, 0.009, -0.063],
        [x, 0.0105, -0.039],
        [x, 0.0105, 0.04],
        [x, 0.008, 0.064],
        [x, -0.003, 0.064],
      ],
      0.0009,
      false,
      32,
    )
  }
  const ink = group(fixed, 0.184, 0.065, -0.022)
  const bottle = paint('#122420', 0.17, 0.23)
  box(ink, bottle, 0, 0.046, 0, 0.078, 0.092, 0.079, 0.013, 5)
  lathe(ink, bottle, 0, 0.084, 0, [
    [0.038, 0],
    [0.035, 0.011],
    [0.022, 0.021],
    [0.021, 0.031],
    [0, 0.032],
  ])
  cylinder(ink, darkMetal, 0, 0.123, 0, 0.025, 0.022)
  for (const y of [0.114, 0.131]) loop(ink, 0, y, 0, 0.025)
  loop(ink, 0, 0.134, 0, 0.018, 0.0009)
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32
    rod(ink, old, [0.025 * sin(a), 0.115, 0.025 * cos(a)], [0.025 * sin(a), 0.131, 0.025 * cos(a)], 0.00063, 5)
  }
  box(fixed, strap, 0.176, 0.123, 0.055, 0.087, 0.112, 0.028, 0.012)
  for (const x of [0.159, 0.19]) {
    cylinder(fixed, black, x, 0.182, 0.056, 0.008, 0.068)
    cylinder(fixed, old, x, 0.21, 0.056, 0.0083, 0.003)
    ball(fixed, black, x, 0.216, 0.056, 0.008, 0.006, 0.008, 12)
    box(fixed, gold, x, 0.201, 0.064, 0.0027, 0.026, 0.0015)
  }
  stitch(fixed, [
    [0.138, 0.168, 0.069],
    [0.177, 0.168, 0.069],
    [0.214, 0.168, 0.069],
  ])
  surface(lid, leather, 102, 63, (u, v) => {
    const x = (u - 0.5) * 0.54,
      q = (v - 0.5) * PI,
      k = cos(q),
      press = Math.exp(-((Math.abs(x) - 0.172) ** 2) / 0.00027)
    let seam = 0.0035 * sin(21 * u + v * 8) * k + 0.0019 * sin(u * 41 - v * 5.2) * sin(u * PI)
    let y = 0.013 + 0.081 * Math.pow(Math.max(0, k), 0.55) - 0.008 * press * k + seam
    return [x, y, 0.111 + 0.111 * sin(q) + 0.0016 * cos(x * 37 + v * 13)]
  })
  box(lid, tan, 0, 0.039, 0.111, 0.534, 0.057, 0.196, 0.028, 8)
  for (let s of [-1, 1]) {
    surface(lid, leather, 52, 28, (u, v) => [
      s * (0.27 + 0.007 * Math.sin(u * PI) * sin(v * PI)),
      0.012 + 0.081 * v * Math.pow(Math.sin(u * PI), 0.55),
      0.111 + 0.111 * cos(u * PI),
    ])
  }
  for (let d of [-1, 1]) {
    const end = Array.from({ length: 26 }, (_, j) => {
      let q = PI * (j / 25 - 0.5)
      return [d * 0.269, 0.014 + 0.081 * Math.pow(Math.max(0, cos(q)), 0.55), 0.111 + 0.111 * sin(q)]
    })
    edge(lid, end, 0.0032)
    stitch(
      lid,
      end.map(([x, y, z]) => [x * 0.98, y + 0.001, z]),
    )
    for (let x of [-0.247, 0.247]) {
      ball(lid, old, x, 0.023, 0.111 + d * 0.111, 0.004, 0.004, 0.003)
    }
  }
  box(lid, drill, 0, -0.004, 0.111, 0.48, 0.009, 0.176, 0.004)
  for (let s of [-1, 1]) {
    stitch(lid, [
      [-0.231, -0.009, 0.11 + s * 0.082],
      [0, -0.009, 0.11 + s * 0.082],
      [0.231, -0.009, 0.11 + s * 0.082],
    ])
    stitch(lid, [
      [s * 0.23, -0.009, 0.032],
      [s * 0.23, -0.009, 0.111],
      [s * 0.23, -0.009, 0.19],
    ])
  }
  for (let j = 0; j < 3; j++) {
    const p = group(lid, -0.058 + 0.011 * j, -0.01 - 0.0013 * j, 0.129 - 0.009 * j)
    p.rotation.y = 0.034 - j * 0.042
    box(p, j === 1 ? pages : bone, 0, 0, 0, 0.213, 0.001, 0.094, 0.0004, 1)
    box(p, ox, 0, -0.00062, 0.039, 0.189, 0.0002, 0.00073)
  }
  const pouch = (u, v) => [
    (u - 0.5) * 0.43,
    -0.009 - (0.013 + 0.011 * v) * sin(PI * u) - 0.0014 * cos(u * 33) * v,
    0.033 + v * (0.108 - 0.019 * sin(u * PI) + 0.002 * cos(15 * u)),
  ]
  surface(lid, ox, 56, 15, pouch)
  const trimLine = Array.from({ length: 61 }, (_, j) => pouch(j / 60, 1))
  wire(lid, strap, trimLine, 0.0031, false, 64)
  stitch(
    lid,
    trimLine.map(([x, y, z]) => [x, y - 0.001, z - 0.007]),
  )
  for (let i of [-1, 1]) {
    ball(lid, old, 0.202 * i, -0.014, 0.127, 0.0045, 0.002, 0.0045, 12)
    stitch(lid, [pouch(i < 0 ? 0.023 : 0.977, 0.06), pouch(i < 0 ? 0.023 : 0.977, 0.95)])
  }
  box(lid, strap, 0, -0.024, 0.123, 0.025, 0.026, 0.065, 0.006)
  ball(lid, gold, 0, -0.038, 0.108, 0.007, 0.002, 0.007, 15)
  box(lid, strap, 0, 0.01, 0.111, 0.545, 0.027, 0.214, 0.011)
  box(lid, old, 0, 0.013, 0.218, 0.521, 0.011, 0.008, 0.003)
  for (let s of [-1, 1]) {
    let x = s * 0.172
    let path = [
      [x, 0.034, 0.126],
      [x, 0.121, 0.126],
      [x, 0.219, 0.126],
      [x, 0.242, 0.124],
    ]
    box(fixed, strap, x, 0.139, 0.119, 0.052, 0.215, 0.023, 0.009)
    box(fixed, strap, x, 0.136, -0.119, 0.052, 0.225, 0.023, 0.009)
    box(lid, strap, x, 0.057, 0.11, 0.054, 0.091, 0.237, 0.025, 5)
    box(lid, strap, x, 0.096, 0.11, 0.053, 0.013, 0.16, 0.006)
    for (let d of [-1, 1]) {
      const p = Array.from({ length: 32 }, (_, j) => {
        const a = (PI * j) / 31
        return [x + d * 0.025, 0.015 + 0.083 * Math.sin(a) ** 0.55, 0.111 + 0.114 * Math.cos(a)]
      })
      wire(lid, piping, p, 0.0016, false, 44, 8)
    }
    for (let d of [-1, 1]) {
      stitch(
        fixed,
        path.map(([x, y, z]) => [x + d * 0.019, y, z + 0.005]),
      )
      stitch(lid, [
        [x + 0.019 * d, 0.103, 0.034],
        [x + 0.019 * d, 0.103, 0.189],
        [x + 0.019 * d, 0.084, 0.218],
        [x + 0.019 * d, 0.054, 0.23],
      ])
    }
    box(lid, strap, x, -0.012, 0.24, 0.045, 0.122, 0.01, 0.005)
    for (let i of [-1, 1]) {
      rod(lid, gold, [x + i * 0.027, -0.026, 0.248], [x + i * 0.027, 0.017, 0.248], 0.0035)
      rod(lid, bright, [x - 0.027, -0.005 + i * 0.021, 0.248], [x + 0.027, -0.005 + i * 0.021, 0.248], 0.0035)
    }
    rod(lid, old, [x, 0.015, 0.253], [x, -0.014, 0.253], 0.003)
    ball(lid, gold, x, -0.048, 0.247, 0.005, 0.005, 0.002)
    for (let z of [-0.06, -0.034, 0.025]) ball(lid, black, x, z, 0.2452, 0.0018, 0.002, 0.00059, 10)
    for (let d of [-1, 1])
      stitch(lid, [
        [x + d * 0.016, -0.069, 0.2455],
        [x + d * 0.016, -0.012, 0.2455],
        [x + d * 0.016, 0.04, 0.2455],
      ])
    const a = ring(lid, gold, s * 0.092, 0.114, 0.107, 0.017, 0.004)
    a.scale.x = 0.84
    box(lid, strap, s * 0.092, 0.096, 0.102, 0.042, 0.018, 0.082, 0.009)
    for (let d of [-1, 1]) ball(lid, gold, s * 0.092, 0.105, 0.103 + d * 0.032, 0.004, 0.003, 0.004)
  }
  const handle = [
    [-0.093, 0.125, 0.107],
    [-0.076, 0.166, 0.103],
    [-0.045, 0.178, 0.103],
    [0.043, 0.178, 0.103],
    [0.075, 0.166, 0.103],
    [0.093, 0.125, 0.107],
  ]
  wire(lid, strap, handle, 0.015, false, 54, 12)
  stitch(
    lid,
    handle.map(([x, y, z]) => [x, y + 0.004, z + 0.014]),
  )
  box(fixed, old, 0, 0.208, 0.119, 0.073, 0.061, 0.013, 0.006)
  box(lid, tan, 0, 0.002, 0.237, 0.074, 0.091, 0.013, 0.006)
  box(lid, gold, 0, -0.027, 0.246, 0.049, 0.041, 0.009, 0.004)
  ball(lid, black, 0, -0.023, 0.251, 0.005, 0.005, 0.001)
  box(lid, black, 0, -0.029, 0.251, 0.004, 0.011, 0.002)
  for (let i of [-1, 1]) ball(lid, bright, i * 0.019, -0.026, 0.251, 0.002, 0.002, 0.001)
  for (let s of [-1, 1]) {
    stitch(fixed, [
      [-0.064, 0.112 + s * 0.039, 0.1312],
      [0, 0.112 + s * 0.039, 0.1312],
      [0.064, 0.112 + s * 0.039, 0.1312],
    ])
    stitch(fixed, [
      [s * 0.067, 0.075, 0.1312],
      [s * 0.067, 0.112, 0.1312],
      [s * 0.067, 0.149, 0.1312],
    ])
  }
  box(fixed, strap, 0, 0.112, 0.125, 0.146, 0.087, 0.012, 0.005)
  const tag = canvas(512, 280, (c) => {
    c.fillStyle = '#b98958'
    c.fillRect(0, 0, 512, 280)
    c.strokeStyle = '#744021'
    c.lineWidth = 7
    c.strokeRect(11, 11, 490, 258)
    c.fillStyle = '#25160d'
    c.textAlign = 'center'
    c.font = 'bold 46px Georgia'
    c.fillText('E. HAWTHORNE', 256, 135)
    c.font = 'bold 33px Georgia'
    c.fillText('V E Y R H O L T', 256, 207)
  })
  flat(fixed, paint('#efdec6', 0.81, 0, tag), 0, 0.112, 0.1313, 0.126, 0.069)
  combine(fixed)
  combine(lid)
  return { bag, fixed, lid }
}
