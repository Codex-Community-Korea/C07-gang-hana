import { text, line, ellipse, rng, wash } from './materials'

const sepia = '#5a301e',
  oxide = '#8c2c19'
export function sketch(c, subject, x, y, s = 1) {
  const rand = rng(39 + subject.length)
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.rotate(subject === 'clock' ? 0.04 : -0.096)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const draw = (path, w = 1.24, ink = sepia) => {
    const o = new Path2D(path)
    c.save()
    c.strokeStyle = ink
    c.lineWidth = w
    c.stroke(o)
    c.translate(rand() * 1.5 - 1, rand() * 1.9 - 0.5)
    c.globalAlpha *= 0.45
    c.lineWidth = 0.58
    c.stroke(o)
    c.restore()
  }
  const tint = (path, color) => {
    c.fillStyle = color
    c.fill(new Path2D(path))
  }
  function hatch(x, y, w, h) {
    for (let j = 0; j < w; j += 1.53) {
      const k = rand()
      line(c, x + j, y + 2 * k, x + j + h, y - h * (0.24 + 0.8 * k), '#45271780', 0.39 + 0.56 * k)
    }
  }
  const stamp = (t, x, y, n = 7) => text(c, t, x, y, n, sepia, 'center', 'Caslon', 0.53)
  if (subject === 'ticket') {
    hatch(-50, 28, 101, 8)
    const shape = 'M-55 -24 H54 V-7 Q41 0 54 7 V24 H-55 V7 Q-41 0 -55 -7Z'
    tint(shape, '#b6642323')
    draw(shape)
    draw('M-49 -20H48V-10Q37 0 48 10V20H-49V10Q-37 0 -49 -10Z', 0.8)
    c.setLineDash([2, 2])
    line(c, 18, -24, 18, 24, sepia, 1)
    c.setLineDash([])
    stamp('VESPER RAIL', -13, -8, 8)
    draw('M-40 -5H13 M-40 -3H13 M-40 9H13', 0.67)
    stamp('FIRST CLASS', -14, 6, 7.3)
    stamp('004216', -15, 17, 6.9)
    stamp('IV', 31, 6, 14)
    ellipse(c, -31, -3, 17, 16, oxide, 1.22, 0.4)
    line(c, -49, -2, -16, -12, oxide, 1)
  } else if (subject === 'identity') {
    hatch(-43, 34, 84, 7)
    draw('M-50 -19L-36 -37 47 -28 53 26 36 31 M-50 -23H44V30H-50Z M-45 -18H39V25H-45Z')
    stamp('E. H.', -3, 7, 20)
    stamp('PRIVATE INQUIRIES', -3, 18, 5.7)
  } else if (subject === 'letter') {
    hatch(-46, 32, 90, 9)
    draw('M-51 -27H49V28H-51Z M-45 -28V-33H53V22H49 M-50 -26L-1 10 48 -26 M-51 27L-13 2 M49 27L12 2')
    draw('M-49 -22L-4 12 39 -17 M-33 18L-11 4', 0.65)
    tint('M-13 7 Q-9 -7 4 -4 Q14 -5 11 10 Q8 20 -5 18 Q-13 17 -13 7Z', '#782816dc')
    ellipse(c, -1, 7, 8, 8, '#f4c581', 0.7)
    text(c, 'R', -1, 11, 11, '#ffd796', 'center', 'Scriptorium')
  } else if (subject === 'article') {
    hatch(-36, 43, 75, 7)
    draw('M-39 -40H36L37 37H-39Z M-40 -36L-44 -34V40L32 41 33 37 M-34 -25H32 M-34 -22H32 M-34 -18H9V8H-34Z')
    stamp('The Vesper Gazette', -2, -29, 7.1)
    hatch(-32, 7, 36, 9)
    draw('M-30 -16V5 M-26 -16V5 M-22 -13L0 -16V6 M-21 4H0 M-21 -7H0 M-9 -13V5', 0.83)
    for (let j = 0; j < 16; j++) line(c, 13, -17 + j * 3.24, 32 - rand() * 5, -17 + j * 3.24, sepia, 0.88)
    for (let j = 0; j < 7; j++) line(c, -33, 12 + j * 3.45, 9 - rand() * 7, 12 + j * 3.45, sepia, 0.84)
  } else {
    const pocket = subject === 'watch'
    if (pocket) {
      c.translate(9, 5)
      draw('M-5 -34V-42H5V-34 M-4 -39H5 M-5 -36H5')
      ellipse(c, 0, -43, 9, 8, sepia, 1.6)
      ellipse(c, -45, 0, 11, 34, sepia, 1.7)
      for (let i = 0; i < 7; i++) ellipse(c, -46, 1, 3 + i * 0.9, 26 + i, sepia, 0.48)
      for (let i = 0; i < 9; i++)
        ellipse(c, -10 - i * 6.8, -46 + 2 * i * i * 0.187, 5, 1.3 + (i % 2), sepia, 1, 0.059 * i)
    } else c.scale(1.11, 1.11)
    hatch(-22, 39, 43, 10)
    for (let i of [35, 34, 30, 27, 18]) ellipse(c, 0, 0, i, i, sepia, i === 35 ? 1.53 : 0.81)
    for (let j = 0; j < 60; j++) {
      c.rotate(Math.PI / 30)
      line(c, 0, -30, 0, j % 5 ? -28 : -25, sepia, j % 5 ? 0.53 : 1.53)
    }
    for (let i = 1; i <= 12; i++)
      stamp(
        ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1],
        Math.sin((i * Math.PI) / 6) * 22,
        -Math.cos((i * Math.PI) / 6) * 22 + 2,
        5.65,
      )
    draw('M-15 -9L0 0 19 -9 M-6 -2L1 1 16 -8', 1.28)
    ellipse(c, 0, 0, 2, 2, sepia, 1.5)
    if (pocket) {
      ellipse(c, 0, 11, 6, 6, sepia, 1)
      line(c, 0, 12, 4, 9, oxide, 1.44)
    }
  }
  c.restore()
}

export function panorama(c, x, y, w) {
  const rand = rng(9),
    k = w / 400
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  const mark = (x, y, u, v, b = 0.48) => line(c, x, y, u, v, '#624021bd', b)
  for (let i = 0; i < 3; i++) {
    const ridge = (x) => -28 - 15 * i + Math.sin(x * 0.022 + i * 2) * 14 + Math.sin(x * 0.052) * 4
    for (let a = 0; a < 397; a += 1.6) {
      let b = ridge(a) + rand() * 4
      mark(a, b, a + 1.6, ridge(a + 1.6) + rand() * 3, 0.81)
      if (rand() < 0.51) mark(a, b, a - 6, b + rand() * 8)
    }
  }
  for (let i = 0; i < 35; i++) {
    const x = 8 + rand() * 383,
      y = rand() * 16,
      h = rand() * 35 + 8
    mark(x, y, x + 1, y - h, 1.3)
    for (let j = 0; j < 30; j++) {
      const u = rand(),
        w = h * 0.31 * Math.sin(u * 3.07)
      mark(x + rand() * 3, y - h * u - h * 0.23, x + rand() * 2 * w - w, y - h * (u + 0.22) + 2 * rand())
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = rand() * 385,
      y = rand() * 44 - 10
    mark(x, y, x + rand() * 16, y + 0.6)
  }
  for (let i = 0; i < 6; i++) {
    const x = 35 + i * 65,
      y = 26 - i * 2,
      h = 120 - i * 7
    for (let j = -1; j < 2; j++) mark(x + j, y, x + j + 1, y - h, 1)
    for (let l of [8, 13]) mark(x - 9, y - h + l, x + 9, y - h + l, 1.48)
    if (i > 0) {
      c.beginPath()
      c.moveTo(x - 64, y - h - 5)
      c.quadraticCurveTo(x - 32, y - h + 32, x + 1, y - h + 2)
      c.lineWidth = 1.03
      c.stroke()
    }
  }
  c.restore()
}
