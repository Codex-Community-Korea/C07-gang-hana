import { paint, fit, line, ellipse, text, rng } from './materials'

function gold(c, x, y, w, h) {
  const g = c.createLinearGradient(x, y, x + w, y + h)
  ;['#79502b', '#f8db94', '#ae7838', '#ffe5ac', '#a86d32', '#ddae65', '#795433'].forEach((a, i) =>
    g.addColorStop(i / 6, a),
  )
  return g
}
function stroke(c, p, s, w = 1) {
  c.strokeStyle = s
  c.lineWidth = w
  c.stroke(new Path2D(p))
}
function corner(c, x, y, sx, sy, ink) {
  c.save()
  c.translate(x, y)
  c.scale(sx, sy)
  stroke(c, 'M0 59V27Q24 25 27 0H67 M4 38V31Q27 28 31 4H43 M-1 17Q13 12 17 -1', ink, 1.2)
  c.fillStyle = ink
  c.fill(
    new Path2D(
      'M0 0 Q1 7 4 9L11 11L9 4Q7 1 0 0M12 22Q5 15 3 22Q8 27 12 22M22 12Q15 5 22 3Q27 8 22 12M19 19Q21 14 14 14Q14 21 19 19',
    ),
  )
  for (const i of [0, 1]) {
    stroke(c, 'M29 14 Q34 2 46 11 T79 7 Q56 10 48 6 Q32 -1 29 14 M33 16C32 4 46 12 40 15Q36 17 37 13', ink, 0.8)
    c.fill(new Path2D('M54 14Q73 25 92 9Q81 16 54 14 M20 10Q30 27 46 18Q22 33 20 10'))
    c.transform(0, 1, 1, 0, 0, 0)
  }
  c.restore()
}
function star(c, x, y, r, ink) {
  c.save()
  c.translate(x, y)
  c.scale(r / 10, r / 10)
  c.fillStyle = ink
  c.fill(new Path2D('M0 -13Q1 0 11 0Q1 1 0 13Q-1 1 -11 0Q-1 0 0 -13'))
  ellipse(c, 0, 0, 6, 6, ink, 0.8)
  c.restore()
}
function foil(c, x, y, w, h, ink) {
  for (const i of [0, 1]) for (const j of [0, 1]) corner(c, x + i * w, y + j * h, i ? -1 : 1, j ? -1 : 1, ink)
  for (const t of [y, y + h]) line(c, x + 40, t, x + w - 40, t, ink, 1.1)
  for (const t of [x, x + w]) line(c, t, y + 42, t, y + h - 42, ink, 1.1)
}
function seal(c, x, y, r, ink) {
  c.save()
  c.translate(x, y)
  for (const b of [0.88, 0.92, 1]) ellipse(c, 0, 0, r * b, r * b, ink, 0.8)
  for (let k = 0; k < 64; k++) {
    line(c, 0, r * 0.93, 0, r * (k % 4 ? 0.962 : 1), ink, 0.8)
    c.rotate(Math.PI / 32)
  }
  star(c, 0, 0, 0.65 * r, ink)
  c.restore()
}
export function cabinet(stock, w, i) {
  const c = paint(310, 464, 2),
    ink = '#463220',
    light = '#826440',
    pale = '#eee4c8'
  c.drawImage(stock.letterpress, 0, 0, 310, 464)
  const print = gold(c, 56, 365, 90, -315)
  c.strokeStyle = ink
  c.lineWidth = 1.25
  c.strokeRect(8, 8, 294, 448)
  foil(c, 13, 13, 284, 438, light)
  const shape = new Path2D('M36 321V157A119 124 0 0 1 274 157V321Z')
  c.save()
  c.clip(shape)
  const g = c.createLinearGradient(0, 42, 280, 282)
  g.addColorStop(0, '#574737')
  g.addColorStop(0.55, ['#918062', '#76755f', '#74685e'][i])
  g.addColorStop(1, '#171716')
  c.fillStyle = g
  c.fillRect(10, 10, 290, 340)
  c.globalAlpha = 0.18
  c.filter = 'grayscale(1)'
  fit(c, stock.room, 20, 14, 260, 315, 1.1, i * 0.45, 0.27)
  c.filter = 'none'
  c.globalAlpha = 0.53
  ellipse(c, 155, 181, 106, 106, '#e1c490', 0.92)
  for (let j = 0; j < 112; j++) {
    const t = (j * Math.PI) / 56,
      x = Math.cos(t),
      y = Math.sin(t)
    line(c, 155 + 106 * x, 181 + 106 * y, 155 + 205 * x, 181 + 205 * y, '#dfc78f', j % 4 ? 0.34 : 1.2)
  }
  c.globalAlpha = 1
  const im = [stock.rose, stock.M, stock.steward][i],
    s = [273, 261, 248][i]
  c.filter = 'saturate(.77) sepia(.15)'
  c.drawImage(im, 155 - s / 2 + [0, 13, 10][i], 53, s, (s * im.height) / im.width)
  c.filter = 'none'
  c.globalCompositeOperation = 'multiply'
  c.globalAlpha = 0.46
  c.drawImage(stock.paper, 0, 0, 310, 350)
  c.restore()
  c.lineWidth = 7
  c.strokeStyle = light
  c.stroke(shape)
  c.lineWidth = 5
  c.strokeStyle = pale
  c.stroke(shape)
  c.lineWidth = 2.3
  c.strokeStyle = print
  c.stroke(shape)
  seal(c, 155, 29, 12, ink)
  c.fillStyle = '#e9d8b9'
  c.fillRect(138, 308, 34, 23)
  c.strokeStyle = ink
  c.lineWidth = 1
  c.strokeRect(138, 308, 34, 23)
  text(c, ['I', 'II', 'III'][i], 155, 326, 18, ink, 'center', 'Caslon', 1.5)
  text(c, w.en, 155, 395, 31, '#722e1b', 'center', 'Scriptorium', 0.2)
  for (const j of [-1, 1]) line(c, 155 + 78 * j, 407, 155 + 10 * j, 407, light, 0.7)
  star(c, 155, 407, 5, light)
  return c.canvas
}
export function stamped() {
  const c = paint(68, 68, 2),
    r = rng(11)
  c.translate(34, 34)
  c.fillStyle = '#651422'
  c.beginPath()
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2,
      v = r() * 3 + 29 + Math.sin(a * 7) * 1.36
    c.lineTo(Math.sin(a) * v, Math.cos(a) * v)
  }
  c.closePath()
  c.fill()
  for (const i of [23, 25, 28]) ellipse(c, 0, 0, i, i, i === 28 ? '#420611' : '#d87f5f', 1.3)
  text(c, 'V', 0, 11, 33, '#e6b578', 'center', 'Caslon')
  return c.canvas
}
let swash
export function choiceInk() {
  if (swash) return swash
  const c = paint(1200, 100, 1),
    rand = rng(27)
  const fade = c.createLinearGradient(0, 0, 1200, 0)
  fade.addColorStop(0, '#f1e8d300')
  fade.addColorStop(0.078, '#ece1c97a')
  fade.addColorStop(0.157, '#f8ebd0')
  fade.addColorStop(0.6, '#f0e2c7')
  fade.addColorStop(1, '#f8ecd4')
  c.fillStyle = fade
  c.fillRect(0, 0, 1200, 100)
  for (let i = 0; i < 245; i++) {
    const x = rand() * 114,
      y = rand() * 100
    line(c, x, y, x + rand() * 107, y - 0.42, rand() > 0.42 ? '#fff2d994' : '#40201158', rand() * 1.9)
  }
  const d = c.getImageData(0, 0, 1200, 100)
  for (let i = 0; i < d.data.length; i += 4) {
    const n = (rand() - 0.5) * 16
    for (let j = 0; j < 3; j++) d.data[i + j] += n
  }
  c.putImageData(d, 0, 0)
  c.fillStyle = '#882d1b'
  c.fillRect(1188, 0, 12, 100)
  swash = 'url(' + c.canvas.toDataURL() + ')'
  return swash
}
export function exhibit(stock) {
  const c = paint(250, 190, 2)
  c.drawImage(stock.letterpress, 0, 0, 250, 190)
  fit(c, stock.G, 11, 11, 228, 142, 1.29, 0.52, 0.49)
  c.strokeStyle = '#43270a'
  c.lineWidth = 1
  c.strokeRect(9, 9, 232, 146)
  text(c, 'I.   Spectacles', 125, 182, 27, '#30211a', 'center', 'Scriptorium')
  return c.canvas
}
