import * as T from 'three'
import {
  group,
  box,
  ball,
  cylinder,
  wire,
  flat,
  paint,
  canvas,
  shadow,
  ring,
  PI,
  sin,
  cos,
  tau,
  tex,
  lathe,
  rod,
  surface,
  old,
  bright,
  black,
  wear,
  trim,
} from '../../engine/geometry/kit'
import { cutEdges } from '../../presentation/bindery'

const awaited: (() => void)[] = []
export function finishLettering() {
  for (const draw of awaited) draw()
  awaited.length = 0
}

export function writingSet(desk, { aged, post, olive, wine }) {
  let seed = 55551
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const fibre = tex('Paper001_2K-JPG_NormalGL.jpg', false)
  const paper = (x, z, w, h, yaw, bank = false) => {
    const t = canvas(1440, 1920, (c) => {
      c.fillStyle = bank ? '#ceccb5' : '#e6d6b6'
      c.fillRect(0, 0, 1440, 1920)
      const edge = c.createRadialGradient(720, 960, 480, 720, 960, 1220)
      edge.addColorStop(0, '#71442100')
      edge.addColorStop(0.86, '#7743251a')
      edge.addColorStop(1, '#78451258')
      c.fillStyle = edge
      c.fillRect(0, 0, 1440, 1920)
      for (let i = 0; i < 50000; i++) {
        c.fillStyle = i % 2 ? '#765d4133' : '#fff4d43c'
        c.fillRect(rnd() * 1440, rnd() * 1920, rnd() * 4 + 0.4, rnd() * 1.2 + 0.23)
      }
      if (bank) {
        c.textAlign = 'center'
        c.fillStyle = '#24332b'
        c.strokeStyle = '#445345'
        for (let r of [34, 43, 59]) {
          c.lineWidth = r === 43 ? 6 : 2
          c.strokeRect(r, r, 1440 - r * 2, 1920 - r * 2)
        }
        c.font = 'bold 89px Georgia'
        c.fillText('VEYRHOLT BANK', 720, 180)
        c.font = '36px Georgia'
        c.fillText('P R I V A T E     A C C O U N T S', 720, 244)
        c.font = 'bold 55px Georgia'
        c.fillText('TRANSFER ADVICE', 720, 372)
        c.font = '47px Georgia'
        c.textAlign = 'left'
        for (let j = 0; j < 7; j++) {
          c.fillRect(106, 464 + 166 * j, 1228, 2)
        }
        const rows = [
          'No. 714                         14 September, 1894',
          'Debited to                    Relief Fund',
          'Amount                          £800',
          'Credited to                    Martin, Secretary',
          'Authority                       Receipt of R. Blake',
          'Recorded in the register of transfers',
        ]
        rows.forEach((s, i) => c.fillText(s, 127, 565 + i * 166, 1150))
        c.save()
        c.translate(1046, 1600)
        c.rotate(-0.19)
        c.lineWidth = 7
        c.strokeStyle = '#772a21a6'
        c.fillStyle = c.strokeStyle
        for (const r of [135, 156]) {
          c.beginPath()
          c.arc(0, 0, r, 0, tau)
          c.stroke()
        }
        c.textAlign = 'center'
        c.font = 'bold 59px Georgia'
        c.fillText('PAID', 0, 5)
        c.font = '37px Georgia'
        c.fillText('14 SEP', 0, 58)
        c.restore()
      } else {
        c.fillStyle = '#745937'
        c.textAlign = 'center'
        c.font = 'bold 48px Georgia'
        c.fillText('B L A K E    H O U S E', 720, 145)
        c.fillRect(464, 169, 512, 2)
        c.beginPath()
        c.arc(720, 248, 45, 0, tau)
        c.strokeStyle = c.fillStyle
        c.lineWidth = 3
        c.stroke()
        c.font = 'italic 64px Georgia'
        c.fillText('B', 718, 269)
        c.textAlign = 'right'
        c.font = 'italic 44px Georgia'
        c.fillText('14 September', 1299, 375)
        c.fillStyle = '#2c2926'
        c.textAlign = 'left'
        c.font = 'italic 57px Georgia'
        c.fillText('To the Chief Constable', 135, 493)
        for (const v of [1 / 3, 2 / 3]) {
          const g = c.createLinearGradient(0, 1920 * v - 9, 0, 1920 * v + 14)
          g.addColorStop(0, '#5c321900')
          g.addColorStop(0.4, '#5c321923')
          g.addColorStop(0.51, '#fffdf588')
          g.addColorStop(1, '#fffdf500')
          c.fillStyle = g
          c.fillRect(0, 1920 * v - 9, 1440, 23)
        }
        awaited.push(() => {
          c.fillStyle = '#24211e'
          c.font = '76px Allura, cursive'
          const rows = [
            'Sir,',
            'I enclose a receipt attributed to my daughter',
            'Rose. She has received no part of the sum',
            'entered against her name. I shall bring the',
            'original bank advice and my accounts to',
            'your office tomorrow morning.',
            'Yours faithfully,',
          ]
          rows.forEach((s, i) => {
            c.save()
            c.translate(i === 6 ? 672 : 135 + 17 * sin(i * 2), 591 + i * 121 + (i === 6 ? 65 : 0))
            c.rotate(0.01 * cos(i * 5))
            c.fillText(s, 0, 0, 1174)
            c.restore()
          })
          c.font = '108px Allura, cursive'
          c.fillText('Edwin Blake', 754, 1583)
          t.needsUpdate = true
        })
      }
    })
    const q = group(desk, x, 0.82134, z)
    q.rotation.y = yaw
    const m = paint('#e9dfcc', 0.97, 0, t, {
      side: T.DoubleSide,
      normalMap: fibre,
      normalScale: new T.Vector2(0.28, 0.28),
    })
    const sheet = (u, v) => {
      const U = u - 0.5,
        V = 0.5 - v
      const edge = (Math.abs(U) * 2) ** 12
      const fold = (r: number) => Math.exp(-Math.abs(r) * 98)
      const crease = 0.00106 * fold(v - 0.333) + 0.00083 * fold(v - 0.667)
      const rise = bank
        ? 0.0023 * u ** 6 * v ** 6
        : 0.0052 * u ** 13 * (1 - v) ** 5 + 0.003 * (1 - u) ** 6 * v ** 7
      return [
        w * U + 0.00013 * sin(v * 43) * edge,
        0.00019 + (bank ? 0 : crease) + rise + 0.00038 * edge * (0.6 + 0.4 * sin(v * 15 + u * 4)),
        V * h + 0.00018 * cos(19 * u),
      ]
    }
    surface(q, m, 58, 96, sheet).name = bank ? 'transfer' : 'letterToPolice'
    for (let i = 0; i < 4; i++) {
      const pts = Array.from({ length: 82 }, (_, j) => (i < 2 ? sheet(i, j / 81) : sheet(j / 81, i - 2)))
      wire(q, paint('#bc9e75', 0.94), pts, 0.00011, false, 87, 4).name = bank ? 'transferEdge' : 'letterEdge'
    }
    const occlusion = shadow(q, 0, -0.00023, 0, w * 1.49, h * 1.44, 0.57)
    occlusion.material.polygonOffset = false
  }
  paper(0.056, -0.168, 0.253, 0.286, 0.104, true)
  paper(0.358, 0.061, 0.24, 0.327, -0.135)
  const ledger = group(desk, -0.073, 0.822, 0.068)
  ledger.rotation.y = 0.132
  const leaves = cutEdges(true)
  box(ledger, wine, 0, 0.003, 0, 0.351, 0.006, 0.386, 0.003)
  box(ledger, leaves, 0, 0.026, 0, 0.335, 0.0398, 0.374, 0.002)
  for (let j = 0; j < 7; j++) {
    const y = 0.0085 + 0.00538 * j
    const signature = box(ledger, leaves, 0.1665, y, 0, 0.004 + rnd() * 0.002, 0.0049, 0.371, 0.0008)
    signature.position.x -= 0.0022 * sin((PI * j) / 6)
    signature.rotation.y = 0.005 * sin(j * 4.2)
  }
  box(ledger, wine, 0, 0.049, 0, 0.351, 0.006, 0.386, 0.003)
  box(ledger, wine, -0.166, 0.026, 0, 0.031, 0.052, 0.389, 0.014, 5)
  for (let i = 0; i < 5; i++) box(ledger, wine, -0.167, 0.026, (i - 2) * 0.079, 0.034, 0.054, 0.009, 0.004)
  const label = canvas(1024, 1024, (c) => {
    c.strokeStyle = '#c49553'
    c.lineWidth = 3
    c.fillStyle = '#dcb875'
    for (let i of [23, 32, 51]) c.strokeRect(i, i, 1024 - i * 2, 1024 - i * 2)
    for (let x of [90, 934])
      for (let y of [90, 934]) {
        c.save()
        c.translate(x, y)
        c.rotate(((x > 500 ? -1 : 1) * PI) / 4)
        for (let i = 0; i < 4; i++) {
          c.rotate(PI / 2)
          c.beginPath()
          c.ellipse(26, 0, 26, 12, 0, 0, tau)
          c.stroke()
        }
        c.restore()
      }
    c.save()
    c.translate(512, 512)
    for (let edge = 0; edge < 4; edge++) {
      c.rotate(PI / 2)
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(-374, -455)
      c.bezierCurveTo(-372, -409, -398, -386, -455, -374)
      c.moveTo(-398, -425)
      c.bezierCurveTo(-306, -310, -275, -472, -343, -423)
      c.moveTo(-425, -398)
      c.bezierCurveTo(-310, -306, -472, -275, -423, -343)
      c.stroke()
      c.beginPath()
      c.moveTo(-362, -446)
      c.lineTo(-55, -446)
      c.quadraticCurveTo(-26, -446, 0, -414)
      c.quadraticCurveTo(26, -446, 55, -446)
      c.lineTo(362, -446)
      c.stroke()
      for (const s of [-1, 1]) {
        c.beginPath()
        c.ellipse(s * 18, -442, 14, 4, -s * 0.42, 0, tau)
        c.fill()
      }
    }
    c.restore()
    c.shadowColor = '#391703'
    c.shadowOffsetY = 2.5
    c.shadowBlur = 2
    c.font = 'bold 71px Georgia'
    c.textAlign = 'center'
    c.fillText('RELIEF FUND', 512, 351)
    c.font = '43px Georgia'
    c.fillText('A C C O U N T S', 512, 433)
    c.fillText('1894', 512, 810)
    c.beginPath()
    c.arc(512, 606, 70, 0, tau)
    c.stroke()
    c.font = 'italic 90px Georgia'
    c.fillText('B', 510, 637)
  })
  flat(
    ledger,
    new T.MeshStandardMaterial({
      transparent: true,
      map: label,
      bumpMap: label,
      bumpScale: 0.00034,
      metalness: 0.57,
      roughness: 0.41,
      depthWrite: false,
    }),
    0.011,
    0.0522,
    0,
    0.308,
    0.378,
  ).rotation.x = -PI / 2
  shadow(ledger, 0, -0.0003, 0, 0.511, 0.54, 0.79)
  const silk = canvas(96, 256, (c) => {
    c.fillStyle = '#792929'
    c.fillRect(0, 0, 96, 256)
    for (let y = 0; y < 256; y += 3) {
      c.fillStyle = '#d4826450'
      c.fillRect(0, y, 96, 1)
      c.fillStyle = '#4e15167d'
      c.fillRect(0, y + 1, 96, 1)
    }
    c.fillStyle = '#cba567'
    for (const x of [6, 12, 82, 88]) c.fillRect(x, 0, 2, 256)
  })
  const ribbon = paint('#ffffff', 0.75, 0, silk, { bumpMap: silk, bumpScale: 0.00009 })
  surface(ledger, ribbon, 3, 26, (u, v) => [
    0.07 + (u - 0.5) * 0.016 - 0.013 * sin(PI * v),
    0.018 - 0.015 * v + 0.0015 * sin(v * 5) + 0.0013 * cos(tau * u),
    0.183 + 0.081 * v - 0.009 * (1 - Math.abs(2 * u - 1)) * v ** 12,
  ]).material.side = T.DoubleSide
  const ink = group(desk, 0.673, 0.8166, 0.206)
  const bottle = paint('#17302b', 0.134, 0.33, undefined, { bumpMap: wear, bumpScale: 0.00031 })
  const collar = paint('#a27642', 0.32, 0.82)
  lathe(
    ink,
    bottle,
    0,
    0,
    0,
    [
      [0, 0],
      [0.045, 0],
      [0.05, 0.004],
      [0.053, 0.01],
      [0.053, 0.057],
      [0.052, 0.062],
      [0.049, 0.067],
      [0.031, 0.076],
      [0.025, 0.082],
      [0.025, 0.089],
      [0.019, 0.089],
      [0.019, 0.066],
    ],
    12,
  ).rotation.y = 0.13
  for (const h of [0.012, 0.056, 0.084])
    ring(ink, collar, 0, h, 0, h === 0.084 ? 0.026 : 0.052, 0.0017).rotation.x = PI / 2
  lathe(
    ink,
    collar,
    0,
    0.08,
    0,
    [
      [0, 0],
      [0.028, 0],
      [0.028, 0.005],
      [0.03, 0.007],
      [0.03, 0.015],
      [0.027, 0.019],
      [0.017, 0.022],
      [0.009, 0.027],
      [0.009, 0.032],
      [0.014, 0.034],
      [0.014, 0.039],
      [0.01, 0.042],
      [0, 0.042],
    ],
    48,
  )
  for (let k = 0; k < 60; k++)
    rod(
      ink,
      old,
      [0.0298 * sin((k * tau) / 60), 0.088, 0.0298 * cos((k * tau) / 60)],
      [0.0298 * sin((k * tau) / 60), 0.095, 0.0298 * cos((k * tau) / 60)],
      0.00055,
      5,
    )
  shadow(ink, 0, 0.0002, 0, 0.152, 0.152, 0.87)
  const tray = group(desk, -0.382, 0.8215, 0.05)
  tray.rotation.y = -0.087
  box(tray, post, 0, 0.006, 0, 0.112, 0.012, 0.309, 0.005)
  for (const s of [-1, 1]) {
    box(tray, post, s * 0.052, 0.014, 0, 0.008, 0.012, 0.308, 0.003)
    box(tray, post, 0, 0.014, s * 0.15, 0.108, 0.012, 0.009, 0.003)
  }
  for (const i of [-1, 1]) {
    const q = group(tray, i * 0.022, 0.02, i * 0.014)
    q.rotation.y = 0.04 * i
    const handle = i < 0 ? black : trim
    lathe(
      q,
      handle,
      0,
      0,
      0,
      [
        [0.0081, -0.115],
        [0.0081, -0.093],
        [0.007, 0.027],
        [0.0082, 0.059],
      ],
      16,
    ).rotation.x = PI / 2
    ball(q, handle, 0, 0, -0.115, 0.0081, 0.0081, 0.009)
    for (let z of [-0.097, -0.093, 0.046, 0.057]) ring(q, bright, 0, 0, z, 0.0082, 0.0009)
    lathe(
      q,
      aged,
      0,
      0,
      0,
      [
        [0.0082, 0.059],
        [0.0085, 0.061],
        [0.0068, 0.077],
        [0.0071, 0.08],
        [i > 0 ? 0 : 0.008, 0.082],
      ],
      14,
    ).rotation.x = PI / 2
    if (i < 0) {
      rod(q, handle, [0, 0, 0.082], [0, 0, 0.112], 0.009, 24)
      ball(q, handle, 0, 0, 0.112, 0.009)
      wire(
        q,
        bright,
        [
          [0, 0.007, 0.111],
          [0, 0.011, 0.108],
          [0, 0.011, 0.059],
        ],
        0.0017,
      )
    } else {
      const emboss = canvas(128, 256, (c) => {
        c.fillStyle = '#f3dfbf'
        c.fillRect(0, 0, 128, 256)
        c.strokeStyle = '#725137'
        c.lineWidth = 3
        for (const s of [-1, 1]) {
          c.beginPath()
          c.moveTo(64, 111)
          c.bezierCurveTo(64 + s * 44, 144, 64 + s * 51, 178, 64 + s * 34, 234)
          c.moveTo(64, 212)
          c.bezierCurveTo(64 + s * 44, 214, 64 + s * 18, 158, 64, 192)
          c.stroke()
        }
      })
      const nib = surface(
        q,
        paint('#ffce85', 0.24, 0.83, emboss, { bumpMap: emboss, bumpScale: 0.000093 }),
        18,
        26,
        (u, v) => [
          (u - 0.5) * (0.012 + 0.006 * sin(1.61 * PI * v)) * (1 - v ** 4),
          0.004 * cos((u - 0.5) * (2.8 - 2.7 * v ** 3)),
          0.08 + 0.031 * v,
        ],
      )
      nib.material.side = T.DoubleSide
      ball(q, black, 0, 0.004, 0.095, 0.0013, 0.00016, 0.0017)
      rod(q, black, [0, 0.0041, 0.096], [0, 0.0041, 0.111], 0.00014)
    }
  }
  const rack = group(desk, -0.384, 0.82113, -0.225)
  rack.rotation.y = 0.136
  box(rack, post, 0, 0.009, 0, 0.267, 0.018, 0.124, 0.006, 3)
  box(rack, aged, 0, 0.014, 0, 0.268, 0.002, 0.125, 0.001)
  for (const [z, h] of [
    [-0.048, 0.113],
    [0.006, 0.078],
    [0.051, 0.048],
  ]) {
    for (const s of [-1, 1]) {
      const x = 0.112 * s
      rod(rack, aged, [x, 0.017, z], [x, h, z], 0.0036, 18)
      ball(rack, bright, x, h, z, 0.006)
      for (let k = 0; k < 3; k++) ring(rack, old, x, 0.026 + k * 0.005, z, 0.0035, 0.0013).rotation.x = PI / 2
    }
    wire(
      rack,
      aged,
      [
        [-0.113, h, z],
        [-0.083, h + 0.007, z],
        [0, h - 0.013, z],
        [0.083, h + 0.007, z],
        [0.113, h, z],
      ],
      0.0028,
      false,
      54,
      10,
    )
    for (let k = -5; k <= 5; k++) {
      const x = k * 0.018
      const y = (h - 0.025 + 0.021 * Math.sin(Math.abs(k) * 0.331) ** 2) * 0.5
      const arc = ring(rack, aged, x, 0.018 + y - 0.002, z, 0.0092, 0.00128, 32)
      arc.scale.y = (y - 0.006) / 0.0092
      rod(rack, old, [x, 0.018, z], [x, 2 * y + 0.012, z], 0.00083)
    }
  }
  for (let i = 0; i < 6; i++) {
    const w = 0.167 + rnd() * 0.046,
      h = 0.083 + rnd() * 0.024
    const q = group(rack, (rnd() - 0.5) * 0.033, 0.019, i < 4 ? -0.016 + i * 0.004 : 0.021 + 0.006 * (i - 4))
    q.rotation.x = -0.188 + 0.009 * i
    q.rotation.y = 0.006 * cos(i)
    const stock = paint(
      ['#dbceac', '#b9afa1', '#d4be91', '#e0cdb6', '#91a097', '#e6d7b6'][i],
      0.96,
      0,
      undefined,
      { normalMap: fibre, normalScale: new T.Vector2(0.175, 0.175) },
    )
    box(q, stock, 0, h * 0.5, 0, w, h, 0.0024, 0.001)
    const flap = surface(q, stock, 28, 7, (u, v) => {
      const rise = (1 - v) * (0.001 + 0.999 * (1 - Math.abs(2 * u - 1) ** 1.06))
      return [(u - 0.5) * w, h - 0.62 * h * rise, 0.00134 + 0.00087 * rise]
    })
    flap.material.side = T.DoubleSide
    wire(
      q,
      paint('#937953', 0.86),
      [
        [-w * 0.5, h, 0.00145],
        [-w * 0.026, h * 0.395, 0.00229],
        [0, h * 0.383, 0.00229],
        [w * 0.026, h * 0.395, 0.00229],
        [w * 0.5, h, 0.00145],
      ],
      0.00037,
      false,
      29,
      6,
    )
  }
  const clip = group(desk, -0.294, 0.8222, 0.194)
  clip.rotation.y = -0.45
  wire(
    clip,
    aged,
    [
      [0, 0, 0],
      [0, 0, 0.024],
      [0.002, 0, 0.028],
      [0.006, 0, 0.028],
      [0.008, 0, 0.024],
      [0.008, 0, -0.005],
      [0.003, 0, -0.01],
      [-0.003, 0, -0.01],
      [-0.006, 0, -0.005],
      [-0.006, 0, 0.018],
      [-0.003, 0, 0.021],
      [0.003, 0.0016, 0.021],
      [0.004, 0.001, 0.013],
      [0.004, 0, 0.004],
    ],
    0.00082,
    false,
    68,
    9,
  )
  function stain(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    draw: (c: CanvasRenderingContext2D) => void,
  ) {
    const m = new T.MeshBasicMaterial({ map: canvas(512, 512, draw), transparent: true, depthWrite: false })
    flat(desk, m, x, y, z, w, d).rotation.x = -PI / 2
  }
  stain(-0.757, 0.81657, 0.321, 0.178, 0.178, (c) => {
    for (let k = 0; k < 370; k++) {
      const a = rnd() * tau
      c.beginPath()
      c.strokeStyle = k % 4 ? '#4c230b05' : '#ffc78509'
      c.lineWidth = 1 + rnd() * 9
      c.arc(256, 256, 119 + rnd() * 17, a, a + rnd() * 1.03)
      c.stroke()
    }
  })
  stain(0.525, 0.82106, 0.172, 0.103, 0.187, (c) => {
    c.fillStyle = '#10172183'
    for (let k = 0; k < 67; k++) {
      const r = rnd() ** 4,
        a = rnd() * tau
      c.beginPath()
      c.ellipse(
        258 + r * 199 * cos(a),
        255 + r * 192 * sin(a),
        1 + rnd() ** 5 * 18,
        1 + rnd() ** 4 * 9,
        a,
        0,
        tau,
      )
      c.fill()
    }
    c.strokeStyle = '#1b172388'
    c.lineWidth = 2.3
    for (let k = 0; k < 4; k++) {
      c.beginPath()
      c.moveTo(53, 115 + k * 7)
      c.bezierCurveTo(99, 160 + rnd() * 33, 289, 34 + k * 8, 304 + 24 * rnd(), 81)
      c.stroke()
    }
  })
  const labelInk = canvas(768, 384, (c) => {
    c.fillStyle = '#bc9b6b'
    c.fillRect(0, 0, 768, 384)
    c.strokeStyle = '#462a20'
    for (let t of [9, 23]) {
      c.lineWidth = t === 9 ? 6 : 2
      c.strokeRect(t, t, 768 - 2 * t, 384 - 2 * t)
    }
    c.fillStyle = '#39231a'
    c.textAlign = 'center'
    c.font = 'bold 47px Georgia'
    c.fillText('F I N E    Q U A L I T Y', 384, 101)
    c.font = 'bold 99px Georgia'
    c.fillText('WRITING INK', 384, 227)
    c.font = 'bold 43px Georgia'
    c.fillText('◆    BLUE BLACK    ◆', 384, 314)
  })
  const inkLabel = paint('#d3c4a9', 0.91, 0, labelInk, { side: T.DoubleSide })
  surface(ink, inkLabel, 24, 2, (u, v) => {
    const angle = (u - 0.5) * 1.35 - 0.529
    const face = PI / 12,
      offset = angle - 0.13 - Math.floor((angle - 0.13) / (2 * face)) * 2 * face - face
    const radius = (0.053 * cos(face)) / cos(offset) + 0.00063
    return [radius * sin(angle), 0.019 + 0.03 * v, radius * cos(angle)]
  })
  const rocker = group(desk, 0.388, 0.8211, -0.22)
  rocker.rotation.y = -0.16
  const felt = paint('#694640', 0.94)
  for (let j = 0; j < 18; j++) {
    const a = (j - 8.5) * 0.042
    box(
      rocker,
      felt,
      0.21 * sin(a),
      0.004 + 0.21 * (1 - cos(a)),
      0,
      0.0091,
      0.008,
      0.077,
      0.0011,
      1,
    ).rotation.z = a
    const y = 0.008 + 0.21 * (1 - cos(a))
    box(rocker, post, 0.21 * sin(a), (y + 0.029) * 0.5, 0, 0.0093, 0.029 - y, 0.076)
  }
  box(rocker, aged, 0, 0.029, 0, 0.162, 0.004, 0.081, 0.002)
  box(rocker, post, 0, 0.035, 0, 0.167, 0.01, 0.085, 0.004)
  lathe(rocker, aged, 0, 0.039, 0, [
    [0, 0],
    [0.024, 0],
    [0.024, 0.003],
    [0.018, 0.006],
    [0.018, 0.011],
    [0.012, 0.014],
    [0.01, 0.022],
    [0.016, 0.025],
    [0, 0.025],
  ])
  ball(rocker, trim, 0, 0.071, 0, 0.029, 0.017, 0.029, 34)
  ring(rocker, aged, 0, 0.071, 0, 0.029, 0.0015).rotation.x = PI / 2
  shadow(rocker, 0, 0.00013, 0, 0.273, 0.148, 0.74)
  const tea = group(desk, -0.808, 0.81659, 0.207)
  tea.rotation.y = -0.72
  const porcelain = paint('#e6ddc9', 0.224, 0.035)
  const blue = paint('#304e57', 0.26, 0.07)
  lathe(
    tea,
    porcelain,
    0,
    0,
    0,
    [
      [0, 0.002],
      [0.034, 0.002],
      [0.036, 0],
      [0.041, 0],
      [0.042, 0.002],
      [0.057, 0.004],
      [0.077, 0.012],
      [0.084, 0.013],
      [0.085, 0.015],
      [0.084, 0.016],
      [0.077, 0.016],
      [0.06, 0.011],
      [0.045, 0.007],
      [0, 0.007],
    ],
    72,
  )
  lathe(
    tea,
    porcelain,
    0,
    0.007,
    0,
    [
      [0, 0.003],
      [0.024, 0.003],
      [0.024, 0],
      [0.029, 0],
      [0.03, 0.005],
      [0.028, 0.008],
      [0.034, 0.014],
      [0.04, 0.021],
      [0.046, 0.033],
      [0.049, 0.046],
      [0.05, 0.057],
      [0.052, 0.064],
      [0.051, 0.065],
      [0.049, 0.064],
      [0.047, 0.056],
      [0.045, 0.038],
      [0.04, 0.028],
      [0.033, 0.021],
      [0.025, 0.016],
      [0, 0.016],
    ],
    76,
  )
  wire(
    tea,
    porcelain,
    [
      [0.046, 0.057, 0],
      [0.066, 0.066, 0],
      [0.078, 0.059, 0],
      [0.078, 0.044, 0],
      [0.064, 0.031, 0],
      [0.039, 0.026, 0],
    ],
    0.0044,
    false,
    44,
    16,
  )
  for (const [y, r] of [
    [0.015, 0.083],
    [0.071, 0.0514],
    [0.012, 0.029],
    [0.056, 0.0491],
  ])
    ring(tea, bright, 0, y, 0, r, 0.00088, 72).rotation.x = PI / 2
  ring(tea, blue, 0, 0.062, 0, 0.04987, 0.0014, 72).rotation.x = PI / 2
  for (let j = 0; j < 30; j++) {
    const a = (j * tau) / 30
    ball(tea, blue, 0.0498 * sin(a), 0.066, 0.0498 * cos(a), 0.0016, 0.0028, 0.0016, 8)
    ball(tea, blue, 0.075 * sin(a), 0.0157, 0.075 * cos(a), 0.003, 0.00058, 0.0024, 8)
  }
  const brew = paint('#502009', 0.19, 0)
  lathe(
    tea,
    brew,
    0,
    0.007,
    0,
    [
      [0, 0.03],
      [0.0447, 0.03],
      [0.0465, 0.046],
      [0.046, 0.047],
      [0.044, 0.045],
      [0, 0.045],
    ],
    72,
  )
  shadow(tea, 0, 0.00014, 0, 0.241, 0.241, 0.82)
  shadow(tea, 0, 0.00726, 0, 0.117, 0.117, 0.79)
  const spoon = group(tea, -0.06, 0.013, 0.001)
  spoon.rotation.y = 0.115
  surface(spoon, aged, 36, 12, (u, v) => [
    0.011 * v * cos(u * tau),
    0.004 * v * v - 0.0007 - 0.002 * v * sin(u * tau),
    -0.033 + 0.017 * v * sin(u * tau),
  ]).material.side = T.DoubleSide
  wire(
    spoon,
    aged,
    [
      [0, 0.001, -0.018],
      [0, 0.001, 0.001],
      [0.002, 0.007, 0.076],
    ],
    0.0023,
  )
  ball(spoon, aged, 0.002, 0.007, 0.076, 0.005, 0.0018, 0.012)
}
