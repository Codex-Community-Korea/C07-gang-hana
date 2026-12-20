import { waxSeal, fracture, flapLength } from './seal'
import { stock, penLine, letterhead } from '../../presentation/stock'
import { pressure } from './stationery'
import { cameo, western } from '../../presentation/woodcut'
import * as T from 'three'
import {
  group,
  room,
  PI,
  tau,
  cos,
  sin,
  rand,
  box,
  ball,
  flat,
  mesh,
  cylinder,
  ring,
  paint,
  canvas,
  surface,
  combine,
  old,
  gold,
  bright,
  black,
  leather,
  bone,
  strap,
  wire,
  shadow,
} from '../../engine/geometry/kit'
import { fleck } from './textiles'
type C = CanvasRenderingContext2D
const ink = '#342923'
function type(
  c: C,
  x: number,
  y: number,
  s: string,
  size: number,
  style = '',
  align: CanvasTextAlign = 'center',
  font = 'Georgia',
) {
  c.fillStyle = ink
  c.font = style + ' ' + size + 'px ' + font
  c.textAlign = align
  c.fillText(s, x, y)
}
function sheet(w: number, h: number, color: string, draw: (c: C) => void, creases: number[] = []) {
  const t = canvas(w, h, (c) => {
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 80; i++) {
      let x = rand() * w,
        y = rand() * h,
        r = rand() * 0.18 * w,
        g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, '#98592f16')
      g.addColorStop(1, '#b1714100')
      c.fillStyle = g
      c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    c.strokeStyle = ink
    c.lineWidth = 2
    c.save()
    draw(c)
    c.restore()
    let seed = w * 31 + h
    const noise = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    c.save()
    if (w === 1600 || w === 960) {
      c.globalAlpha = 0.075
      c.translate(w, 0)
      c.scale(-1, 1)
      c.drawImage(c.canvas, 0, -9)
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.globalAlpha = 1
    }
    const folds = w === 1600 || w === 960 ? [0.53] : creases
    for (const fold of folds) {
      const y = fold * h,
        shade = c.createLinearGradient(0, y - 16, 0, y + 15)
      for (const [k, col] of [
        [0, '#5c361400'],
        [0.41, '#5c361418'],
        [0.48, '#5c361426'],
        [0.52, '#fff9de77'],
        [1, '#fff9de00'],
      ] as const)
        shade.addColorStop(k, col)
      c.fillStyle = shade
      c.fillRect(0, y - 16, w, 31)
    }
    for (let i = 0; i < 4; i++) {
      const length = i % 2 ? h : w,
        edge = c.createLinearGradient(0, 0, 0, 26)
      edge.addColorStop(0, '#6130064c')
      edge.addColorStop(0.19, '#9e632821')
      edge.addColorStop(1, '#8f522500')
      c.fillStyle = edge
      c.fillRect(0, 0, length, 26)
      c.translate(length, 0)
      c.rotate(PI / 2)
    }
    for (let i = 0; i < 2; i++) {
      c.beginPath()
      c.strokeStyle = i ? '#fef7df4a' : '#6237162b'
      c.lineWidth = 0.82
      for (let j = 0; j < (w * h) / 320; j++) {
        const x = noise() * w,
          y = noise() * h
        c.moveTo(x, y)
        c.lineTo(x + noise() * 6 - 3, y + noise() * 3 - 1.5)
      }
      c.stroke()
    }
    c.restore()
    fleck(c, w, h, 23)
  })
  if (w !== 650 && w !== 512) return stock(t, w, h)
  const m = paint('#c4c0b9', 0.96, 0, t, { bumpMap: t, bumpScale: 0.000094 })
  return m
}
export function papers(study: HTMLCanvasElement) {
  const parchment = paint('#e1d1b3', 0.82)
  function item(x, y, z, angle) {
    let a = group(room, x, y, z)
    a.rotation.order = 'YXZ'
    a.rotation.set(-PI / 2, angle, 0)
    return a
  }
  const ticket = item(0.852, 0.768, 0.65, -0.14)
  const slip = sheet(1320, 706, '#ddb788', (c) => {
    for (let i of [13, 23, 41]) c.strokeRect(i, i, 1320 - i * 2, 706 - i * 2)
    type(c, 540, 145, 'VESPER RAILWAY', 62, 'bold')
    type(c, 540, 242, 'F I R S T   C L A S S', 54)
    c.fillRect(90, 281, 884, 4)
    c.fillRect(90, 471, 884, 4)
    type(c, 543, 385, 'VEYRHOLT  to  MORROWFEN', 63, 'bold')
    type(c, 540, 568, '17 OCTOBER 1894', 62, 'bold')
    type(c, 540, 632, 'SINGLE     •     No. 004216     •     V.R.', 32)
    c.fillRect(1018, 41, 3, 624)
    type(c, 1152, 250, 'CAR', 56)
    type(c, 1152, 426, '04', 129, 'bold')
    c.strokeStyle = '#883633'
    c.lineWidth = 7
    c.beginPath()
    c.arc(244, 306, 111, 0, tau)
    c.stroke()
  })
  const bends: Record<string, T.Mesh[]> = { article: [], letter: [], ticket: [] }
  function shapeForReading(a: T.Mesh, name: string, bend: (x: number, y: number) => number) {
    const g = a.geometry,
      curved = g.clone(),
      pos = curved.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + bend(pos.getX(i), pos.getY(i)))
    curved.computeVertexNormals()
    g.morphAttributes.position = [pos]
    g.morphAttributes.normal = [curved.attributes.normal]
    a.updateMorphTargets()
    bends[name].push(a)
  }
  function flexPaper(name: string, lift: number, turn: number) {
    if (!bends[name]) return
    const t = lift * (0.91 + 0.085 * sin(turn))
    for (const a of bends[name]) a.morphTargetInfluences![0] = t
  }
  function card(p, m, w, h, back = parchment) {
    const stub = p === ticket,
      note = w === 0.183
    const radius = stub ? 0.002 : 0.0007
    const point = (u: number, v: number) => {
      const dx = radius - Math.min(v, 1 - v) * h
      const rim = dx > 0 ? radius - Math.sqrt(Math.max(0, radius * radius - dx * dx)) : 0
      const z = stub
        ? 0.0004 * sin(7 * u + v) + 0.004 * u ** 8 * v ** 5 + 0.0024 * (1 - u) ** 6 * (1 - v) ** 3
        : note
          ? 0.00015 * cos(6 * v * PI)
          : 0.00016 * sin(u * PI) * sin(v * PI)
      return [(u - 0.5) * (w - 2 * rim), (v - 0.5) * h, z]
    }
    for (const face of [true, false]) {
      const mat = face ? m : back === parchment ? back.clone() : back
      mat.side = face ? T.FrontSide : T.BackSide
      const a = surface(p, mat, 54, 84, point, 0, 0, (face ? 1 : -1) * (note ? 0.000064 : 0.00014))
      const uv = a.geometry.attributes.uv
      if (!face) for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i))
      if (note || stub)
        shapeForReading(a, stub ? 'ticket' : 'letter', (x, y) => {
          const u = x / w + 0.5,
            v = y / h + 0.5
          if (stub) return 0.0035 * sin(PI * u) + 0.005 * u ** 4 * v
          const valley = Math.abs(v - 1 / 3 + 0.004 * sin(6 * u)),
            ridge = Math.abs(v - 2 / 3 - 0.003 * sin(7 * u))
          return (
            0.007 +
            0.012 * sin(PI * u + 0.5 * v) -
            0.003 * u +
            0.034 * (valley - ridge) +
            0.002 * sin(9 * u + 4 * v) -
            0.0015 * Math.exp(-valley * 78) +
            0.0018 * Math.exp(-ridge * 78) +
            0.009 * (1 - u) ** 6 * v ** 6 +
            0.007 * (1 - v) ** 5 * u ** 5
          )
        })
    }
  }
  card(
    ticket,
    slip,
    0.153,
    0.082,
    sheet(1320, 706, '#e1c198', (c) => {
      c.strokeRect(23, 23, 1274, 660)
      c.strokeRect(43, 43, 1234, 620)
      type(c, 660, 171, 'V E S P E R   R A I L W A Y', 55, 'bold')
      type(c, 660, 318, 'Please retain this portion of your ticket', 51, 'italic')
      type(c, 660, 386, 'until the end of the journey.', 51, 'italic')
      type(c, 660, 564, 'No. 004216', 64, 'bold')
    }),
  )
  const identity = group(room, -0.36, 0.738, -1.232)
  identity.visible = false
  identity.rotation.set(-PI / 2, -0.29, 0, 'YXZ')
  const seal = sheet(950, 512, '#efddbd', (c) => {
    c.strokeRect(25, 25, 900, 462)
    c.strokeRect(33, 33, 884, 446)
    type(c, 475, 279, 'E. H.', 142, 'italic')
    type(c, 475, 365, 'V E Y R H O L T', 27)
  })
  card(
    identity,
    seal,
    0.112,
    0.061,
    sheet(950, 512, '#f1e4cb', (c) => {
      c.strokeRect(25, 25, 900, 462)
      type(c, 475, 200, 'E. HAWTHORNE', 75, 'bold')
      type(c, 475, 290, 'Consulting Detective', 56, 'italic')
      type(c, 475, 413, 'V E Y R H O L T', 33)
    }),
  )
  const letter = item(0.259, 0.769, 0.391, -0.157)
  const envelope = group(letter),
    insert = group(letter, 0, 0, 0.001)
  card(
    insert,
    sheet(
      980,
      1410,
      '#f4e7d2',
      (c) => {
        letterhead(c)
        penLine(c, '14 October 1894', 604, 246, 56, 285, 0.25)
        ;[
          'Dear Mr Hawthorne,',
          'I write concerning my father,',
          'who passed away last winter.',
          'The police closed the case and',
          'for a long time I saw no reason',
          'to question their verdict.',
          'Three days ago, among his effects,',
          'I found something for which I',
          'can find no explanation.',
          'Please come to Morrowfen Hall.',
          'Yours sincerely,',
          'A. R.',
        ].forEach((s, i) =>
          penLine(
            c,
            s,
            i === 11 ? 627 : i === 10 ? 476 : i === 1 ? 157 : 82,
            339 + i * 83,
            i === 11 ? 92 : i === 0 ? 72 : 65,
            i === 1 ? 744 : i === 10 ? 408 : 822,
            i + 0.3,
          ),
        )
      },
      [1 / 3, 2 / 3],
    ),
    0.183,
    0.265,
  )
  const lining = sheet(898, 1250, '#b69c75', (c) => {
    const depth = c.createLinearGradient(0, 0, 0, 570)
    depth.addColorStop(0, '#5a382329')
    depth.addColorStop(1, '#311e14b5')
    c.fillStyle = depth
    c.fillRect(0, 0, 898, 1250)
    c.strokeStyle = '#ebcb8c44'
    c.lineWidth = 1
    for (let x = -1260; x < 900; x += 17) {
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x + 1250, 1250)
      c.stroke()
    }
  })
  card(
    envelope,
    lining,
    0.19,
    0.271,
    sheet(980, 1410, '#e2cba1', (c) => {
      c.save()
      c.translate(815, 160)
      c.rotate(0.056)
      c.shadowColor = '#5938206b'
      c.shadowOffsetY = 3
      c.shadowBlur = 5
      c.fillStyle = '#f5e5c8'
      c.beginPath()
      c.rect(-84, -102, 168, 204)
      for (let i = -78; i < 84; i += 12)
        for (const side of [-1, 1]) {
          c.moveTo(i + 4, side * 102)
          c.arc(i, side * 102, 4, 0, tau)
        }
      for (let i = -96; i < 102; i += 12)
        for (const side of [-1, 1]) {
          c.moveTo(side * 84 + 4, i)
          c.arc(side * 84, i, 4, 0, tau)
        }
      c.clip(new Path2D('M-84 -102H84V102H-84Z'))
      c.fill('evenodd')
      c.shadowColor = 'transparent'
      c.fillStyle = '#344d47'
      c.fillRect(-74, -92, 148, 184)
      c.strokeStyle = c.fillStyle = '#e8daba'
      c.lineWidth = 1.6
      c.strokeRect(-70, -88, 140, 176)
      c.beginPath()
      c.ellipse(0, -1, 54, 60, 0, 0, tau)
      c.stroke()
      for (let i = -60; i <= 60; i += 4) {
        const y = Math.sqrt(Math.max(0, 3600 - i * i))
        c.beginPath()
        c.moveTo(i, -60)
        c.lineTo(i, -y)
        c.moveTo(i, 60)
        c.lineTo(i, y)
        c.stroke()
      }
      c.lineWidth = 2.3
      c.beginPath()
      c.moveTo(-20, 42)
      c.quadraticCurveTo(12, 5, 15, -38)
      c.stroke()
      for (let i = 0; i < 5; i++)
        for (const side of [-1, 1]) {
          c.beginPath()
          c.ellipse(-8 + i * 5 + side * 11, 18 - 13 * i, 14 - i, 5, side < 0 ? 1 : -0.56, 0, tau)
          c.fill()
        }
      c.font = 'bold 21px Georgia'
      c.textAlign = 'center'
      c.fillText('POSTAGE', 0, -65)
      c.fillText('ONE PENNY', 0, 82, 128)
      c.restore()
      penLine(c, 'Mr E. Hawthorne', 195, 713, 103, 637, 1)
      penLine(c, 'Veyrholt', 384, 821, 91, 440, 2)
      c.save()
      c.translate(657, 236)
      c.rotate(-0.19)
      c.globalAlpha = 0.73
      c.strokeStyle = '#332c28'
      c.lineWidth = 5
      for (const r of [94, 101]) {
        c.beginPath()
        c.arc(0, 0, r, 0, tau)
        c.stroke()
      }
      for (let n = -2; n <= 2; n++) {
        c.beginPath()
        for (let i = 0; i < 200; i++) c.lineTo(110 + i, n * 21 + 7 * sin(i * 0.052))
        c.stroke()
      }
      type(c, 0, -27, 'MORROWFEN', 22, 'bold')
      type(c, 0, 14, '14 OCT', 32, 'bold')
      type(c, 0, 49, '1894', 26)
      c.restore()
    }),
  )
  const sleeve = group(envelope, 0, -0.135, 0.00197)
  const liner = sheet(896, 866, '#e2cba1', (c) => {
    c.lineWidth = 4
    c.strokeStyle = '#87623d78'
    c.beginPath()
    c.moveTo(0, 864)
    c.lineTo(448, 503)
    c.lineTo(896, 864)
    c.stroke()
    c.fillStyle = '#ae835720'
    for (const s of [0, 896]) {
      c.beginPath()
      c.moveTo(s, 0)
      c.lineTo(448, 503)
      c.lineTo(s, 864)
      c.fill()
      c.beginPath()
      c.moveTo(s, 0)
      c.lineTo(448, 503)
      c.stroke()
    }
  })
  const closeShadow = { value: 1 }
  const compileLiner = liner.onBeforeCompile
  liner.customProgramCacheKey = () => 'envelope-pocket'
  liner.onBeforeCompile = (s, r) => {
    compileLiner(s, r)
    s.uniforms.closeShadow = closeShadow
    s.fragmentShader =
      'uniform float closeShadow;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float xx=abs(vMapUv.x-.5)*.189;
   float yy=vMapUv.y*(.176+.188*abs(vMapUv.x-.5))-.135;
   float seam=max(xx-.0177-.0763*(yy-.003)/.132,.003-yy);
   float lip=exp(-abs(seam)*192.)*closeShadow;
   float seal=1.-smoothstep(.015,.020,length(vec2(xx,yy-.003)));
   outgoingLight*=1.-.41*lip-.31*seal*mix(1.-smoothstep(.001,.004,yy),1.,closeShadow);
   #include <opaque_fragment>`,
      )
  }
  liner.side = T.DoubleSide
  surface(sleeve, liner, 16, 16, (u, v) => [
    (u - 0.5) * 0.189,
    v * (0.27 - 0.094 * (1 - Math.abs(2 * u - 1))),
    0.00045 * sin(PI * u) * sin(v * PI),
  ])
  const flap = group(envelope, 0, 0.135, 0.00283)
  const flapStock = sheet(892, 620, '#e2cba3', (c) => {
    c.fillStyle = '#9563351d'
    c.fillRect(0, 0, 892, 10)
    const wash = c.createLinearGradient(0, 0, 0, 620)
    wash.addColorStop(0, '#64391420')
    wash.addColorStop(0.17, '#fff2cc05')
    wash.addColorStop(1, '#90582f23')
    c.fillStyle = wash
    c.fillRect(0, 0, 892, 620)
  })
  flapStock.side = T.DoubleSide
  const flapPoint = (u: number, v: number) => {
    const width = 0.0177 + 0.0763 * v,
      x = (u * 2 - 1) * width
    return [
      x,
      (v - 1) * flapLength + fracture(x) * (1 - v) ** 12,
      0.00006 + 0.0023 * sin(v * PI) * sin(PI * u) + 0.00061 * sin(5 * u + 2 * v) * sin(v * PI),
    ]
  }
  const foldOver = surface(flap, flapStock, 88, 44, flapPoint)
  foldOver.castShadow = false
  for (const u of [0, 1])
    wire(
      flap,
      paint('#bd9666', 0.94),
      Array.from({ length: 20 }, (_, j) => flapPoint(u, j / 19)),
      0.00029,
      false,
      24,
      6,
    )
  const crack = waxSeal(flap, envelope)
  const breakSeal = (t: number) => {
    closeShadow.value = 1 - T.MathUtils.smoothstep(t, 0.002, 0.063)
    return crack(t)
  }
  const article = item(0.588, 0.77, 0.444, -0.173)
  const print = sheet(1600, 2144, '#e5dcc5', (c) => {
    function line(y, h = 3) {
      c.fillStyle = ink
      c.fillRect(42, y, 1516, h)
    }
    type(c, 800, 139, 'The Vesper Gazette', 149, '', 'center', 'UnifrakturMaguntia')
    for (const x of [113, 1487]) {
      c.lineWidth = 1.8
      c.strokeStyle = ink
      for (const r of [51, 57]) {
        c.beginPath()
        c.arc(x, 90, r, 0, tau)
        c.stroke()
      }
      type(c, x, 84, x === 113 ? 'DAILY' : 'ONE', 19, 'bold')
      type(c, x, 107, x === 113 ? 'EDITION' : 'PENNY', 17, 'bold')
    }
    line(177, 6)
    line(190)
    type(c, 800, 241, 'WEDNESDAY,   OCTOBER   17,   1894', 39, 'bold')
    type(c, 163, 241, 'No. 26,560', 32)
    type(c, 1414, 241, 'MORNING EDITION', 26)
    line(263)
    line(274, 6)
    const news = [
      'On the evening of 14 September, a scream brought the butler of Blake House to the study. The door stood open. Sir Edwin Blake lay on his back upon the rug. His daughter Rose was kneeling beside him, a dagger in her hand. The butler says he did not see the blow struck.',
      'Martin, private secretary to Sir Edwin, gave the police the following account. “I saw Miss Blake come in. She went straight to her father and struck him in the chest.” The secretary pointed to the place where he had stood, by the writing table at the window.',
      'Miss Blake disputes his account. “I went to call my father to dinner. He was already on the floor when I opened the door. I saw the handle and pulled the knife out. I thought I could help him.” The police have taken her into custody. The inquiry continues.',
      'The drawing records the view from the open door as the butler reached the threshold.',
      'The writing table stands beneath the tall windows. The hearth faces the sofa.',
      'Neither the daughter nor the secretary disputes that she held the dagger.',
      'The committee of the western railway met on Monday to consider the winter service. Through carriages to Morrowfen will run every day of the week. The station master asks passengers wishing to travel in a private compartment to apply well in advance.',
      'Mr Hawthorne has had rooms in Veyrholt for some years. Asked by our correspondent what he had seen at Blake House, the detective requested that we publish the drawing. He would say no more. The likeness above is taken from a small photograph in the possession of this paper.',
    ]
    function col(x: number, y: number, w: number, end: number, n: number) {
      c.textAlign = 'left'
      let lines: string[] = [],
        sz = 30
      for (; sz >= 16; sz--) {
        c.font = sz + 'px Georgia'
        lines = []
        let s = ''
        for (const word of news[n].split(' ')) {
          const next = s ? s + ' ' + word : word
          if (c.measureText(next).width > w) {
            lines.push(s)
            s = word
          } else s = next
        }
        lines.push(s)
        if ((lines.length - 1) * sz * 1.144 <= end - y - 4) break
      }
      const leading = Math.min(sz * 1.34, (end - y - 4) / (lines.length - 1))
      lines.forEach((line, i) => {
        const words = line.split(' ')
        const gap = (w - c.measureText(words.join('')).width) / Math.max(1, words.length - 1)
        if (i === lines.length - 1 || gap > 0.74 * sz) {
          c.fillText(line, x, y + i * leading)
          return
        }
        let cursor = x
        for (const word of words) {
          c.fillText(word, cursor, y + i * leading)
          cursor += c.measureText(word).width + gap
        }
      })
    }
    type(c, 600, 376, 'THE BLAKE AFFAIR', 74, 'bold')
    type(c, 601, 444, 'Daughter and secretary give conflicting accounts', 37, 'italic')
    for (let x of [425, 807, 1189]) c.fillRect(x, x === 1189 ? 301 : 482, 2, x === 1189 ? 1781 : 638)
    for (let k = 0; k < 3; k++) col(58 + k * 382, 513, 354, 1108, k)
    c.drawImage(study, 65, 1147, 1096, 617)
    c.lineWidth = 6
    c.strokeRect(61, 1143, 1104, 625)
    type(c, 606, 1819, 'SIR EDWIN BLAKE’S STUDY AS SEEN FROM THE DOOR.', 28, 'bold')
    for (let k = 0; k < 3; k++) col(58 + k * 382, 1870, 354, 2081, k + 3)
    type(c, 1373, 354, 'AT HOME', 46, 'bold')
    col(1211, 415, 331, 969, 6)
    c.strokeRect(1209, 992, 329, 337)
    cameo(c)
    type(c, 1372, 1375, 'E. HAWTHORNE', 33, 'bold')
    type(c, 1372, 1412, 'Consulting Detective', 27, 'italic')
    col(1214, 1463, 323, 2078, 7)
    line(2097)
  })
  function paperPoint(u: number, v: number, dy: number, z: number, tip: number) {
    const crease = 0.0025 * Math.exp(-Math.abs(v - 0.47 + 0.004 * sin(8 * u)) * 84)
    const curl =
      0.007 * v ** 7 * u ** 8 + Math.pow(1 - v, 7) * (0.014 * Math.pow(u, 9) + 0.0027 * Math.pow(1 - u, 7))
    const wave = 0.00061 * sin(u * 18 + v * 4) + 0.00043 * sin(u * 49 - 3 * v) * Math.pow(1 - v, 5)
    const lip = 0.00045 * sin(58 * u + tip) * Math.abs(2 * v - 1) ** 8 + 0.002 * sin(7 * u + 0.9) * v ** 9
    return [
      (u - 0.5) * 0.312 + 0.00046 * u ** 9 * sin(v * 36),
      (v - 0.5) * 0.418 + dy + lip,
      z + 0.0045 * Math.exp(-u * 29) + tip * (0.0043 * Math.exp(-26 * (1 - u)) + curl + crease) + wave,
    ]
  }
  const page = (p, m, dy, z, tip = 1) => {
    const a = surface(p, m, 92, 60, (u, v) => paperPoint(u, v, dy, z, tip))
    a.material.side = T.DoubleSide
    return a
  }
  const bottom = page(article, parchment, -0.002, 0, 0.46)
  const edgeInk = paint(
    '#bda888',
    0.94,
    0,
    canvas(1024, 128, (c) => {
      c.fillStyle = '#e0d7c5'
      c.fillRect(0, 0, 1024, 128)
      for (let i = 0; i < 7; i++) {
        c.lineWidth = 3.6
        c.strokeStyle = i % 3 ? '#51341d71' : '#654b308a'
        c.beginPath()
        for (let j = 0; j <= 1024; j += 4)
          c.lineTo(j, 9 + i * 18 + 2.9 * sin(0.023 * j + i * 7) + 1.52 * cos(0.058 * j - i))
        c.stroke()
      }
    }),
  )
  edgeInk.side = T.DoubleSide
  for (const side of [0, 1, 2]) {
    const wall = surface(article, edgeInk, side === 2 ? 60 : 92, 6, (u, t) => {
      const a = side === 2 ? 1 : u,
        b = side === 2 ? u : side
      const pt = paperPoint(a, b, -0.002 * (1 - t), 0.0041 * t, 0.46 + 0.54 * t)
      const ripple = 0.00064 * sin(t * PI) * (0.63 + 0.37 * cos(13 * u + side))
      if (side === 2) pt[0] += ripple
      else pt[1] += (side ? 1 : -1) * ripple
      return pt
    })
    wall.castShadow = false
    wall.receiveShadow = false
  }
  const printedFace = page(article, print, 0, 0.0041)
  printedFace.material.side = T.FrontSide
  const fold = group(article, -0.156, 0, 0)
  const extra = group(fold, -0.156, 0, 0)
  const advert = sheet(960, 1280, '#dccfb9', western)
  function backing(u: number, v: number) {
    return [
      (u - 0.5) * 0.312,
      (v - 0.5) * 0.418 + 0.003 * (1 - u) ** 3 * sin(5 * v + 1),
      0.00252 + 0.00014 * cos(4 * v + 18 * u) - 0.00076 * Math.pow(1 - u, 12),
    ]
  }
  const leaf = surface(extra, advert, 92, 60, backing)
  advert.side = T.DoubleSide
  const spine = surface(article, parchment, 16, 60, (u, v) => [u, v, 0])
  const binding = spine.geometry,
    edges = binding.getAttribute('position')
  binding.boundingSphere = new T.Sphere(new T.Vector3(-0.156, 0, 0), 0.24)
  function turnPage(angle: number) {
    fold.rotation.y = angle
    for (let j = 0; j <= 60; j++) {
      const v = 1 - j / 60,
        point = paperPoint(0, v, 0, 0.0041, 1),
        r = point[2],
        l = backing(1, v)[2]
      for (let i = 0; i <= 16; i++) {
        const t = i / 16,
          a = t * angle,
          radius = (l + r) * 0.5
        const bend = sin(-a) * radius + sin(-angle) * (l - radius) * t
        const h = cos(a) * radius + (r - radius) * (1 - t) + cos(angle) * (l - radius) * t
        edges.setXYZ(17 * j + i, -0.156 - bend, point[1] * (1 - t) + (v - 0.5) * 0.418 * t, h)
      }
    }
    edges.needsUpdate = true
    binding.computeVertexNormals()
  }
  const verso = (p, front, mat, z) => {
    const geom = front.geometry.clone(),
      uv = geom.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i))
    mat.side = T.BackSide
    mesh(p, geom, mat, 0, 0, z)
  }
  const rear = (left: boolean) =>
    sheet(960, 1280, '#e4d8bf', (c) => {
      type(c, 480, 71, 'The Vesper Gazette', 47, 'bold')
      c.fillRect(39, 96, 882, 4)
      c.fillRect(40, 106, 880, 2)
      type(c, 480, 195, left ? 'THE CITY IN AUTUMN' : 'NOTICE TO TRAVELLERS', 57, 'bold')
      type(c, 480, 258, left ? 'An Exhibition of Modern Engraving' : 'The Western Line', 39, 'italic')
      const stories = left
        ? [
            'The doors of the Academy will open on Friday. Of the two hundred prints on view, nearly half come from artists who have never before shown their work in the capital.',
            'The east gallery is devoted to the work of the late Mr Heller. In seven plates he followed the river from the hills to the old iron bridge, returning each autumn to the same spot.',
            'A small room has been set aside for the tools and blocks of the trade. A printer will be in attendance on weekday mornings to take impressions for visitors.',
            'Admission on the first afternoon is by invitation. Children under twelve may visit the collection without charge on Saturdays.',
          ]
        : [
            'The station master at Veyrholt has asked us to remind travellers that the booking office for the western line has moved to the north entrance.',
            'Passengers for Morrowfen may remain in their compartments at Thornweir, where the through carriages are detached from the main train.',
            'Luggage for the western service should bear the name of the passenger and the station of arrival in a clear hand. Labels may be obtained at the counter.',
            'Articles found in the carriages are kept for collection in the parcels office. The office is closed on Sundays.',
          ]
      c.fillRect(479, 304, 2, 690)
      c.font = '27px Georgia'
      c.textAlign = 'left'
      for (let i = 0; i < 2; i++) {
        let y = 338,
          x = 48 + i * 451
        for (let p of stories.slice(2 * i, 2 * i + 2)) {
          let line = ''
          for (let word of p.split(' ')) {
            if (c.measureText(line + word).width > 409) {
              c.fillText(line, x, y)
              line = ''
              y += 31
            }
            line += word + ' '
          }
          c.fillText(line, x, y)
          y += 54
        }
      }
      c.strokeRect(50, 1023, 860, 201)
      c.strokeRect(57, 1030, 846, 187)
      type(c, 480, 1113, left ? 'W.  A.  REED' : 'MORROWFEN   HOUSE', 49, 'bold')
      type(
        c,
        480,
        1174,
        left ? 'Watches repaired at the old arcade.' : 'Rooms by the water.   Open all year.',
        32,
        'italic',
      )
    })
  verso(extra, leaf, rear(false), -0.0003)
  verso(article, bottom, rear(true), -0.0003)
  turnPage(-PI)
  article.traverse((a) => {
    if (!(a instanceof T.Mesh) || a === spine) return
    const left = a.parent === extra
    shapeForReading(a, 'article', (x, y) => {
      const u = 0.5 + (left ? -x : x) / 0.312,
        v = y / 0.418 + 0.5
      const crown =
        0.026 * sin(PI * u * 0.99) + u * u * (left ? -0.018 : -0.024) + 0.012 * (1 - Math.exp(-u * 18))
      const corner = 0.031 * u ** 5 * (v ** 5 - (1 - v) ** 4)
      return (
        crown +
        corner +
        u *
          (0.01 * sin(5 * v + u * 3) +
            0.003 * sin(12 * u + 7 * v) +
            0.018 * Math.abs(v - 0.47) +
            0.003 * Math.exp(-Math.abs(v - 0.47) * 60) +
            0.0017 * sin(22 * v + 4 * u) * u * u)
      )
    })
  })
  const journal = item(-0.706, 0.532, 0.452, 1.11)
  box(journal, strap, 0, 0, 0, 0.15, 0.212, 0.033, 0.011)
  box(journal, parchment, 0.003, 0, 0, 0.145, 0.204, 0.022, 0.006)
  flat(
    journal,
    sheet(650, 906, '#372017', (c) => {
      c.strokeStyle = '#ac854d'
      c.lineWidth = 5
      c.strokeRect(29, 29, 592, 848)
      c.strokeRect(42, 42, 566, 822)
      c.fillStyle = '#b69a5f'
      c.textAlign = 'center'
      c.font = '47px Georgia'
      c.fillText('MEMORANDA', 325, 316)
      c.font = 'italic 41px Georgia'
      c.fillText('E. H.', 325, 530)
    }),
    0,
    0,
    0.017,
    0.149,
    0.21,
  )
  const clock = group(room, 0.749, 1.636, -1.605)
  cylinder(clock, old, 0, 0, 0, 0.127, 0.055, 0.127, 64).rotation.x = PI / 2
  const face = sheet(512, 512, '#e2d5ba', (c) => {
    c.translate(256, 256)
    for (let i = 0; i < 60; i++) {
      c.fillRect(-2, -239, 4, i % 5 ? 9 : 21)
      if (i % 5 === 0) type(c, 0, -174, String(i / 5 || 12), 41, 'bold')
      c.rotate(tau / 60)
    }
  })
  mesh(clock, new T.CircleGeometry(0.118, 64), face, 0, 0, 0.028)
  ring(clock, bright, 0, 0, 0.029, 0.119, 0.006)
  for (let r of [1.01, -1.35]) {
    let o = group(clock, 0, 0, 0.031)
    o.rotation.z = r
    box(o, black, 0, 0.033, 0, 0.005, 0.077, 0.002)
  }
  const second = group(clock, 0, 0, 0.034)
  box(second, black, 0, 0.04, 0, 0.0026, 0.106, 0.002)
  pressure(letter, 0.19, 0.271, 0.011, 0.88)
  pressure(article, 0.311, 0.424, 0.026, 0.99)
  pressure(ticket, 0.154, 0.082, 0.008, 0.94)
  return {
    letter,
    flap,
    breakSeal,
    envelope,
    insert,
    article,
    fold,
    turnPage,
    printedFace,
    flexPaper,
    ticket,
    identity,
    journal,
    clock,
    second,
  }
}
