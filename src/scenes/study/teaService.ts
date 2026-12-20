import * as T from 'three'
import {
  PI, tau, cos, sin, ball, canvas, combine, cylinder, group, lathe, paint, ring, shadow, wear, wire,
} from '../../engine/geometry/kit'
import { card } from './mementos'
import { penLine } from '../../presentation/stock'

function instructions(c: CanvasRenderingContext2D) {
  const teal = '#34544d'
  c.strokeStyle = teal
  c.lineWidth = 3
  c.strokeRect(27, 27, 786, 506)
  c.lineWidth = 1
  c.strokeRect(34, 34, 772, 492)
  for (const x of [34, 806]) {
    for (const y of [34, 526]) {
      c.save()
      c.translate(x, y)
      c.scale(x > 420 ? -1 : 1, y > 280 ? -1 : 1)
      c.lineWidth = 2.4
      c.stroke(new Path2D('M0 76 C90 78 72 5 37 17 C7 29 31 59 42 38 M76 0 Q97 69 0 100'))
      c.restore()
    }
  }
  c.fillStyle = teal
  c.textAlign = 'center'
  c.font = 'bold 26px Georgia'
  c.fillText('B L A K E    H O U S E', 420, 97)
  c.font = 'italic 48px Georgia'
  c.fillText('Afternoon Tea', 420, 153)
  c.fillRect(316, 176, 208, 2)
  penLine(c, 'Sir Edwin, milk.  Miss Rose, lemon.', 100, 249, 54, 649, 0)
  penLine(c, 'Mr Vale, two lumps of sugar.', 116, 318, 54, 650, 1)
  penLine(c, 'Let father and daughter settle the order', 100, 407, 46, 640, 2)
  penLine(c, 'of jam and cream between themselves.', 134, 463, 46, 566, 3)
  const ring = c.createRadialGradient(778, 74, 82, 778, 74, 142)
  ring.addColorStop(0, '#87492000')
  ring.addColorStop(0.78, '#87492022')
  ring.addColorStop(0.9, '#9d55295b')
  ring.addColorStop(1, '#87492000')
  c.fillStyle = ring
  c.fillRect(623, 0, 217, 228)
}

function caddy(c: CanvasRenderingContext2D) {
  c.fillStyle = '#13404a'
  c.fillRect(0, 0, 1536, 512)
  const gold = '#dca154'
  c.strokeStyle = gold
  for (const y of [15, 24, 488, 497]) {
    c.fillStyle = gold
    c.fillRect(0, y, 1536, y === 15 || y === 497 ? 4 : 2)
  }
  for (const side of [0, 1]) {
    c.save()
    c.translate(384 + 768 * side, 256)
    for (const s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      c.lineWidth = 3
      c.stroke(new Path2D('M364 218 C382 64 182 92 198 -61 C212 -196 378 -116 319 -35 Q273 13 258 -48'))
      for (let i = 0; i < 12; i++) {
        c.save()
        const t = i / 11
        c.translate(365 - 169 * t * t * (3 - 2 * t), 218 - t * 277)
        c.rotate((i % 2 ? 1.14 : -0.63) - 0.43)
        c.fillStyle = i % 2 ? '#be944f' : '#8f7d47'
        c.fill(new Path2D('M0 0 Q-34 -20 2 -75 Q23 -29 0 0'))
        c.restore()
      }
      c.restore()
    }
    for (let j = 0; j < 18; j++) {
      c.save()
      c.rotate(j * tau / 18)
      c.fillStyle = j % 2 ? '#792923' : '#b54737'
      c.fill(new Path2D('M0 0 Q-59 -173 0 -216 Q49 -182 0 0'))
      c.restore()
    }
    for (const r of [136, 143, 156]) {
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.lineWidth = r === 143 ? 5 : 2
      c.stroke()
      if (r === 136) {
        c.fillStyle = '#621f20'
        c.fill()
      }
    }
    if (side) {
      c.textAlign = 'center'
      c.fillStyle = '#edc978'
      c.font = '190px Allura'
      c.fillText('B', -15, 57)
    } else {
      c.lineWidth = 3
      for (let layer = 0; layer < 3; layer++) {
        for (let j = 0; j < 5; j++) {
          c.rotate(tau / 5)
          c.fillStyle = ['#a54339', '#872f27', '#d08c56'][layer]
          const petal = new Path2D('M0 0 Q-101 -85 -22 -108 Q26 -132 56 -91 Q80 -49 0 0')
          c.fill(petal)
          c.stroke(petal)
        }
        c.rotate(PI / 5)
        c.scale(0.67, 0.67)
      }
      c.fillStyle = '#edc978'
      c.beginPath()
      c.arc(0, 0, 31, 0, tau)
      c.fill()
    }
    c.restore()
  }
  c.globalCompositeOperation = 'soft-light'
  c.drawImage(wear.image as HTMLCanvasElement, 0, 0, 1536, 512)
}

export function teaService(cabinet: T.Group) {
  const silver = paint('#d0bfa6', 0.32, 0.82)
  const brass = paint('#d5a56a', 0.34, 0.8)
  const salver = group(cabinet, 0.134, 0.91, 0.201)
  const rim = group(salver)
  rim.scale.z = 0.52
  lathe(rim, silver, 0, 0, 0, [
    [0, 0], [0.155, 0], [0.175, 0.003], [0.193, 0.013], [0.215, 0.015], [0.217, 0.019],
    [0.212, 0.022], [0.197, 0.018], [0.171, 0.01], [0.155, 0.005], [0, 0.005],
  ], 96)
  for (const [r, y] of [[0.211, 0.021], [0.192, 0.017], [0.164, 0.007]])
    ring(rim, brass, 0, y, 0, r, 0.0019, 96).rotation.x = PI / 2
  for (const s of [-1, 1])
    wire(salver, silver, [
      [0.202 * s, 0.018, -0.039], [0.233 * s, 0.032, -0.032],
      [0.233 * s, 0.032, 0.032], [0.202 * s, 0.018, 0.039],
    ], 0.004)
  combine(salver)
  shadow(salver, 0, -0.0006, 0, 0.53, 0.293, 0.69)
  const memo = card(salver, 0, 0.0051, 0, -0.057, 0.18, 0.12, '#ede4cc', instructions)
  const base = group(cabinet, 0.533, 0.91, 0.155)
  shadow(base, 0, -0.0005, 0, 0.236, 0.219)
  const tin = group(base)
  tin.rotation.y = 0.2
  const enamel = paint('#18444b', 0.27, 0.37)
  const band = paint('#fff4e0', 0.36, 0.32, canvas(1536, 512, caddy))
  lathe(tin, enamel, 0, 0, 0, [
    [0, 0.001], [0.068, 0.001], [0.072, 0.007], [0.072, 0.137], [0.07, 0.146],
    [0.063, 0.154], [0.048, 0.158], [0.048, 0.17], [0, 0.17],
  ], 72)
  cylinder(tin, band, 0, 0.073, 0, 0.0723, 0.124, 0.0723, 88).rotation.y = PI / 2
  for (const [r, y] of [[0.071, 0.007], [0.071, 0.139], [0.062, 0.154], [0.049, 0.165], [0.049, 0.179]])
    ring(tin, brass, 0, y, 0, r, 0.0023, 72).rotation.x = PI / 2
  cylinder(tin, enamel, 0, 0.172, 0, 0.05, 0.017, 0.05, 72)
  ball(tin, brass, 0, 0.188, 0, 0.015, 0.011, 0.015)
  for (let j = 0; j < 16; j++) {
    const a = j * tau / 16
    const petal = ball(tin, brass, 0.028 * cos(a), 0.181, 0.028 * sin(a), 0.013, 0.001, 0.002, 10)
    petal.rotation.y = -a
  }
  combine(tin)
  return { memo, tin }
}
