import { ellipse, fit, line, rng, text } from './materials'

const ink = '#311d14',
  wine = '#792015',
  gilt = '#dca25e'
const faces = { R: 'rose', M: 'M', B: 'steward' }

export function scrap(c, img, w, h, seed, active = false, tint = '#f6e4bc') {
  const rand = rng(seed * 51)
  c.save()
  c.beginPath()
  c.moveTo(0, 0)
  for (const [x, y, u, v] of [
    [0, 0, w, 0],
    [w, 0, 0, h],
    [w, h, -w, 0],
    [0, h, 0, -h],
  ]) {
    const n = Math.ceil((w + h) / 5)
    for (let i = 1; i <= n; i++) {
      const nick = rand() ** 4 * 1.9
      c.lineTo(x + (u * i) / n - Math.sign(v) * nick, y + (v * i) / n + Math.sign(u) * nick)
    }
  }
  c.closePath()
  c.shadowColor = '#210c03b8'
  c.shadowOffsetX = active ? 7 : 3
  c.shadowOffsetY = active ? 14 : 6
  c.shadowBlur = active ? 22 : 10
  c.fillStyle = '#623c1e'
  c.fill()
  c.shadowColor = 'transparent'
  c.clip()
  c.fillStyle = active ? '#fff0c8' : tint
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'multiply'
  c.globalAlpha *= 0.67
  c.drawImage(img.paper, rand() * 950, rand() * 970, 985, 920, 0, 0, w, h)
  c.globalAlpha *= 0.7
  fit(c, img.letterpress, 0, 0, w, h, 1, rand(), rand())
  c.globalAlpha = 1
  const g = c.createLinearGradient(0, 0, 0, h)
  for (const [k, col] of [
    [0, '#91542066'],
    [0.05, '#c8863b10'],
    [0.66, '#eed7b000'],
    [0.95, '#8a48171c'],
    [1, '#693b2066'],
  ])
    g.addColorStop(k, col)
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.restore()
}

export function tack(c, x, y, red = false, r = 5.7) {
  c.save()
  c.translate(x, y)
  c.scale(r / 6, r / 6)
  c.shadowColor = '#180600e1'
  c.shadowOffsetX = 4
  c.shadowOffsetY = 6
  c.shadowBlur = 6
  const g = c.createRadialGradient(-2, -3, 0.6, 0, 0, 6)
  for (const [k, col] of [
    [0, '#fff0be'],
    [0.16, red ? '#df6447' : '#efad48'],
    [0.63, red ? '#84120d' : '#92541f'],
    [0.91, '#361305'],
    [1, '#d3954b'],
  ])
    g.addColorStop(k, col)
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, 6, 0, 2 * Math.PI)
  c.fill()
  c.restore()
}

export function cord(c, x, y, u, v) {
  c.save()
  c.shadowColor = '#1607009e'
  c.shadowOffsetX = 2
  c.shadowOffsetY = 3
  c.shadowBlur = 3
  line(c, x, y, u, v, '#59110a', 2.15)
  c.shadowColor = 'transparent'
  c.setLineDash([2, 3])
  line(c, x, y - 0.45, u, v - 0.45, '#c25235', 0.9)
  c.restore()
}

export function cameo(c, img, id, x, y, w, h) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  const g = c.createRadialGradient(w * 0.44, h * 0.38, 0, w * 0.5, h * 0.5, w * 0.75)
  g.addColorStop(0, '#e6caa2')
  g.addColorStop(0.58, '#9d7953')
  g.addColorStop(1, '#271912')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  fit(c, img[faces[id]], 0, 2, w, h, 1.08, 0.4, 0.015)
  c.globalCompositeOperation = 'multiply'
  c.globalAlpha = 0.5
  fit(c, img.paper, 0, 0, w, h)
  c.restore()
  c.strokeStyle = '#432619ae'
  c.lineWidth = 0.9
  c.strokeRect(x, y, w, h)
}

export function flourish(c, x, y, half) {
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 2; i++) {
    c.scale(-1, 1)
    line(c, 17, 0, half, 0, '#78401c8c', 0.8)
    c.fillStyle = wine
    c.fill(new Path2D('M 0 0 Q 6 -8 11 -3 Q 17 2 24 -3 Q 18 4 10 -1 Q 6 -4 0 0 M 1 2 Q 5 7 10 3 Q 7 9 1 2'))
    c.fill(new Path2D('M 0 -6 L 2 0 L 0 6 Z'))
    ellipse(c, half, 0, 1.8, 1.8, wine, 0.8)
  }
  c.restore()
}

export function strokeAction(c, words, x, y, w, active, primary = true) {
  c.save()
  c.translate(x + w / 2, y + 19 - (active ? 2 : 0))
  if (primary) {
    c.scale(w / 156, 1)
    const path = new Path2D(
      'M -84 -9 Q -70 -11 -78 -15 L -23 -17 L -57 -18 L 65 -17 L 78 -14 L 70 -12 L 83 -9 L 76 -6 L 85 4 L 75 6 L 81 10 L 63 13 L 74 15 L -19 17 L -74 15 L -63 13 L -79 10 L -75 4 L -84 2 L -78 -4 Z',
    )
    c.fillStyle = active ? '#9e301b' : '#611915'
    c.fill(path)
    line(c, -58, -13, 60, -13, gilt, 0.7)
    line(c, 56, 13, -60, 13, gilt, 0.7)
    c.scale(156 / w, 1)
  } else {
    line(c, -w * 0.39, 14, w * 0.37, 12, active ? wine : '#866644ac', active ? 2 : 1)
    if (active) line(c, -w * 0.29, 16, w * 0.19, 14, wine, 1)
  }
  text(c, words, 0, 6, 17, primary ? '#fff0d2' : active ? wine : ink, 'center')
  c.restore()
}

export function wax(c, x, y, light = false) {
  c.save()
  c.translate(x, y)
  c.rotate(-0.18)
  c.shadowColor = '#1a0904b3'
  c.shadowOffsetY = 8
  c.shadowOffsetX = 4
  c.shadowBlur = 8
  const g = c.createLinearGradient(-20, -29, 13, 38)
  g.addColorStop(0, light ? '#e46339' : '#be4730')
  g.addColorStop(0.33, '#822017')
  g.addColorStop(0.7, '#590d0b')
  g.addColorStop(0.89, '#9a2b1b')
  g.addColorStop(1, '#340a06')
  c.fillStyle = g
  c.fill(
    new Path2D(
      'M -32 -8 C -33 -26 -25 -29 -12 -31 C 1 -37 10 -31 20 -28 Q 35 -24 32 -8 C 39 5 28 17 26 22 Q 23 33 7 33 C -2 39 -17 30 -21 29 Q -30 26 -30 13 Q -38 6 -32 -8',
    ),
  )
  c.shadowColor = 'transparent'
  for (const [r, col, w] of [
    [27, '#390a06', 2],
    [26, '#e0764e', 1.4],
    [23, '#36110b', 2],
    [22, gilt, 0.75],
  ])
    ellipse(c, 0, 0, r, r, col, w)
  text(c, 'H', 0, 13, 34, '#300500', 'center', 'Caslon')
  text(c, 'H', 0, 11, 34, light ? '#ffdb88' : '#df895b', 'center', 'Caslon')
  c.restore()
}
