import * as T from 'three'
import {
  PI, tau, cos, sin, ball, box, canvas, combine, cylinder, group, lathe, paint, ring, shadow,
  surface, tex, wear,
} from '../../engine/geometry/kit'
import { penLine } from '../../presentation/stock'
import { painted, rng } from '../../presentation/folio/materials'

type Ink = CanvasRenderingContext2D

function wildRose(c: Ink) {
  const random = rng(854)
  c.lineJoin = c.lineCap = 'round'
  function stem(shape: string, size: number) {
    const path = new Path2D(shape)
    c.lineWidth = size
    c.strokeStyle = '#63432b'
    c.stroke(path)
    c.strokeStyle = '#7a8646'
    c.lineWidth *= 0.67
    c.stroke(path)
  }
  stem('M320 838 Q455 630 431 503 Q415 360 350 202 M432 528 Q503 365 614 314', 8)
  stem('M420 650 Q364 478 193 404 M401 679 Q537 563 673 608 M399 377 Q543 214 571 124', 5)
  for (const [x, y, angle, size] of [
    [364, 523, -1.84, 0.9], [364, 523, -0.43, 0.84], [265, 441, -0.4, 0.8],
    [265, 441, -1.99, 0.74], [193, 404, -1.06, 0.8], [531, 611, 0.14, 0.84],
    [531, 611, 2.13, 0.84], [632, 604, 0.49, 0.67], [632, 604, 1.76, 0.72],
    [486, 435, 1.32, 0.7], [505, 244, -0.21, 0.66], [505, 244, 1.24, 0.67],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(size, size)
    for (const s of [-1, 1]) {
      c.scale(s, 1)
      c.beginPath()
      c.moveTo(0, 0)
      for (let i = 1; i <= 19; i++) {
        const w = sin((i * PI) / 19) ** 0.78 * (61 - i)
        c.lineTo(w + random() * 4, -i * 11)
        c.lineTo(w * 0.87, -i * 11 + 4)
      }
      c.quadraticCurveTo(14, -115, 0, 0)
      c.fillStyle = s < 0 ? '#68743cc4' : '#384f28ca'
      c.strokeStyle = '#524526b8'
      c.lineWidth = 2
      c.fill()
      c.stroke()
      for (let i = 1; i <= 110; i++) {
        const w = sin(i * PI / 110) * 47
        c.beginPath()
        c.moveTo(6, -1.51 * i)
        c.quadraticCurveTo(w * 0.66, -1.59 * i - 6, w, -1.61 * i - 18 - random() * 12)
        c.lineWidth = i % 13 ? 1 : 2
        c.strokeStyle = i % 13 ? '#172d151f' : '#dad892b5'
        c.stroke()
      }
      c.scale(s, 1)
    }
    c.restore()
  }
  for (const [x, y, size, angle] of [[604, 316, 0.63, 0.2], [306, 243, 1, -0.4], [568, 136, 0.42, 0.39]]) {
    c.save()
    c.translate(x, y)
    c.scale(size, size * 0.91)
    c.rotate(angle)
    for (let j = 0; j < 5; j++) {
      c.rotate(tau / 5)
      c.save()
      c.scale(0.96 + random() * 0.11, 0.92 + random() * 0.14)
      const petal = new Path2D(
        'M0 0 C-81 -16 -180 -128 -95 -183 Q-37 -215 -8 -182 Q45 -224 97 -173 C152 -97 73 -23 0 0',
      )
      const paint = c.createRadialGradient(0, 0, 10, 0, -15, 188)
      paint.addColorStop(0, '#eabc66')
      paint.addColorStop(0.31, '#f5dfc4')
      paint.addColorStop(0.65, '#dd9689ed')
      paint.addColorStop(1, '#b64b4fc9')
      c.fillStyle = paint
      c.strokeStyle = '#73302f9a'
      c.lineWidth = 2.5
      c.fill(petal)
      c.stroke(petal)
      c.clip(petal)
      for (let i = 0; i < 103; i++) {
        const k = random() * 2 - 1
        c.beginPath()
        c.moveTo(21 * k, -random() * 115)
        c.quadraticCurveTo(126 * k + 9, -109, 130 * k, -182 - random() * 38)
        c.lineWidth = random() * 3
        c.strokeStyle = i % 2 ? '#a2343330' : '#fff6d134'
        c.stroke()
      }
      c.restore()
    }
    for (let i = 0; i < 97; i++) {
      c.rotate(2.4)
      const d = 8 + random() * 50
      c.strokeStyle = '#744314'
      c.lineWidth = 1.6
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -d)
      c.stroke()
      c.fillStyle = '#efbd40'
      c.beginPath()
      c.ellipse(0, -d, 4.6, 3.7, random(), 0, tau)
      c.fill()
      c.stroke()
    }
    c.restore()
  }
}

export function card(parent: T.Group, x: number, y: number, z: number, angle: number,
              w: number, h: number, stock: string, draw: (c: Ink) => void) {
  const width = 840, height = Math.round(840 * h / w)
  const random = rng(height)
  const map = canvas(width, height, (c) => {
    c.fillStyle = stock
    c.fillRect(0, 0, width, height)
    c.save()
    draw(c)
    c.restore()
    c.globalCompositeOperation = 'soft-light'
    c.globalAlpha = 0.54
    c.drawImage(wear.image as HTMLCanvasElement, 0, 0, width, height)
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1
    for (let i = 0; i < 64; i++) {
      c.strokeStyle = i ? '#89411005' : '#64361330'
      c.lineWidth = 1.4
      c.strokeRect(i, i, width - 2 * i, height - 2 * i)
    }
    for (let i = 0; i < 450; i++) {
      c.fillStyle = i % 5 ? '#a46d3719' : '#6f2a0c29'
      c.beginPath()
      c.arc(random() * width, random() * height, random() ** 4 * 3, 0, tau)
      c.fill()
    }
  })
  const mount = group(parent, x, y, z)
  mount.rotation.y = angle
  shadow(mount, 0, 0.00009, 0, w * 1.47, h * 1.46, 0.58).material.polygonOffset = false
  const material = paint('#f2e3cf', 0.91, 0, map, {
    normalMap: tex('Paper001_2K-JPG_NormalGL.jpg', false),
    normalScale: new T.Vector2(0.48, 0.48),
  })
  return surface(mount, material, 48, 61, (u, v) => [
    w * (u - 0.5) + random() * 0.00037,
    0.00085 + 0.00028 * sin(u * 10 + v * 6) + 0.0047 * ((1 - u) * v) ** 6 + 0.0022 * (u * (1 - v)) ** 9,
    h * (0.5 - v) + random() * 0.00028,
  ])
}

export function loanSlip(desk: T.Group) {
  return card(desk, 0.88, 0.8166, 0.246, 0.154, 0.152, 0.205, '#cad6cc', (c) => {
    const ink = '#223743'
    c.strokeStyle = c.fillStyle = ink
    for (const r of [29, 39, 46]) {
      c.lineWidth = r === 39 ? 5 : 2
      c.strokeRect(r, r, 840 - r * 2, 1133 - r * 2)
    }
    c.textAlign = 'center'
    c.font = '62px UnifrakturMaguntia'
    c.fillText('Veyrholt Lending Library', 420, 144, 691)
    c.font = 'bold 26px Georgia'
    c.fillText('R E A D E R ’ S    T I C K E T     №   2 9 1', 420, 205)
    c.fillRect(83, 237, 674, 2)
    c.fillRect(83, 555, 674, 2)
    c.fillRect(83, 687, 674, 2)
    c.font = 'italic 29px Georgia'
    c.fillText('Borrower', 164, 301)
    c.fillText('Volume', 158, 438)
    c.font = '43px Georgia'
    c.fillText('Star Atlas of the Northern Sky', 420, 507, 645)
    penLine(c, 'Martin Vale', 244, 364, 93, 389, 1)
    c.font = '29px Georgia'
    for (let j = 0; j < 3; j++) {
      c.fillRect(80 + 226 * j, 555, 2, 132)
      c.fillText('RENEWED', 192 + 226 * j, 596)
      c.save()
      c.translate(193 + 226 * j, 657)
      c.rotate(0.089 * cos(j * 2))
      c.fillStyle = j === 2 ? '#863429' : '#274a60aa'
      c.font = 'bold 36px Georgia'
      c.fillText(['2 JUL', '16 JUL', '30 JUL'][j], 0, 0)
      c.restore()
    }
    c.fillRect(758, 555, 2, 132)
    penLine(c, 'Mr Vale, please draw the constellations', 78, 794, 51, 679, 2)
    penLine(c, 'on the paper provided this time,', 99, 862, 56, 663, 4)
    penLine(c, 'not in the margins.', 129, 937, 59, 572, 5)
    c.save()
    c.translate(503, 1047)
    c.scale(0.88, 0.88)
    c.rotate(-0.21)
    c.strokeStyle = '#4c566099'
    c.lineWidth = 2
    c.stroke(new Path2D('M0 0 L37 -46 L89 -59 L135 -68 L165 -119 L253 -117 L231 -45 L135 -68'))
    for (const [x, y] of [[0, 0], [37, -46], [89, -59], [135, -68], [165, -119], [253, -117], [231, -45]]) {
      c.beginPath()
      c.arc(x, y, 6, 0, tau)
      c.fill()
      c.fillRect(x - 15, y - 1, 30, 2)
      c.fillRect(x - 1, y - 15, 2, 30)
    }
    c.restore()
  })
}

export function flowerStudy(tray: T.Group) {
  return card(tray, -0.102, 0.592, 0.244, -0.13, 0.186, 0.252, '#eee0bd', (c) => {
    wildRose(c)
    penLine(c, 'Papa, I did not pick this one.', 66, 907, 62, 730, 0)
    penLine(c, 'I sat in the rain and drew it for you.', 74, 987, 60, 707, 3)
    penLine(c, 'Your Rose', 508, 1083, 71, 257, 5)
  })
}

export function miniature(tray: T.Group) {
  const root = group(tray, 0.147, 0.599, 0.248)
  root.rotation.y = 0.34
  shadow(root, 0, -0.0066, 0, 0.142, 0.184).material.polygonOffset = false
  const model = group(root)
  model.rotation.x = -PI / 2
  const brass = paint('#b3813e', 0.39, 0.84)
  const gold = paint('#ffdc8c', 0.25, 0.85)
  const enamel = paint('#173c42', 0.22, 0.19)
  const body = group(model)
  body.scale.y = 1.23
  lathe(body, brass, 0, 0, 0, [
    [0, -0.004], [0.034, -0.004], [0.038, -0.003], [0.04, -0.001], [0.04, 0.003],
    [0.039, 0.005], [0.034, 0.006], [0.033, 0.004], [0, 0.003],
  ], 76).rotation.x = PI / 2
  for (const [r, z, t] of [[0.038, 0.0053, 0.0011], [0.033, 0.0056, 0.0014],
                          [0.0396, -0.001, 0.0009], [0.035, -0.004, 0.001]]) {
    ring(body, gold, 0, 0, z, r, t, 80)
  }
  for (let j = 0; j < 80; j++) {
    const a = j * tau / 80
    ball(body, gold, 0.0358 * cos(a), 0.0358 * sin(a), 0.006, 0.00136, 0.00136, 0.001, 9)
  }
  const portrait = new Image()
  portrait.src = painted.R
  const map = canvas(512, 512, (c) => {
    const bg = c.createRadialGradient(245, 224, 60, 256, 256, 246)
    bg.addColorStop(0, '#e1c3a1')
    bg.addColorStop(1, '#685348')
    c.fillStyle = bg
    c.fillRect(0, 0, 512, 512)
  })
  const face = paint('#fff6ea', 0.31, 0, map, { emissiveMap: map, emissive: 0x49342b })
  const glass = new T.Mesh(new T.CircleGeometry(0.0329, 80), face)
  glass.position.z = 0.0054
  body.add(glass)
  cylinder(body, enamel, 0, 0, -0.004, 0.035, 0.0012, 0.035, 80).rotation.x = PI / 2
  for (let i = 0; i < 22; i++) {
    const a = i * tau / 22
    const arc = ring(body, gold, 0.0142 * cos(a), 0.0142 * sin(a), -0.0046, 0.0172, 0.0004, 36)
    arc.scale.y = 0.3
    arc.rotation.z = a
  }
  ball(body, brass, 0, 0, -0.0044, 0.008, 0.008, 0.0023)
  ring(body, gold, 0, 0, -0.0057, 0.0069, 0.0009)
  box(model, brass, 0, 0.049, 0, 0.011, 0.007, 0.007, 0.003)
  ring(model, gold, 0, 0.059, 0, 0.008, 0.0017)
  combine(model)
  return {
    model,
    async finish() {
      await portrait.decode()
      const c = (map.image as HTMLCanvasElement).getContext('2d')!
      c.drawImage(portrait, -11, 20, 573, 700)
      c.globalCompositeOperation = 'soft-light'
      c.drawImage(wear.image as HTMLCanvasElement, 0, 0, 512, 512)
      map.needsUpdate = true
    },
  }
}
