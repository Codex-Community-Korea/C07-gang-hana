import { W, H } from '../folio/bindery'
import { paint, paper, text, line, ellipse } from '../folio/materials'
import { sketch, panorama } from '../folio/journey'

const ink = '#211c19', wine = '#802321', gold = '#81562f'
const mid = W / 2

function vine(c) {
  c.strokeStyle = ink
  c.lineWidth = 1.45
  c.stroke(new Path2D('M0 145 C1 37 76 72 64 22 C55 -9 14 15 35 32 C51 45 60 14 44 20 M0 88 Q23 43 77 42 Q105 42 120 0 M0 0 Q9 38 51 52 M15 116 Q6 68 76 54 Q109 49 111 27'))
  c.fillStyle = ink
  c.fill(new Path2D('M1 107 Q-6 94 5 72 Q10 63 21 60 Q6 81 1 107 M22 82 Q28 63 58 63 Q37 78 22 82 M75 43 Q60 31 71 6 Q88 28 75 43 M92 37 Q82 11 114 1 Q114 22 92 37 M85 53 Q101 35 127 42 Q118 56 85 53 M0 0 Q41 -1 28 31 Q4 40 0 0'))
  c.fillStyle = wine
  c.fill(new Path2D('M0 0 Q24 4 24 24 Q5 25 0 0 M16 116 Q0 99 20 81 Q31 97 16 116 M36 88 Q63 53 94 66 Q61 68 36 88'))
  c.strokeStyle = '#ebd3a4'
  c.lineWidth = 1
  c.stroke(new Path2D('M0 0L33 33M93 34L114 1M74 41L72 9M26 80L50 66M16 116L20 81'))
  for (const [x,y,r] of [[44,22,4],[16,126,2],[136,42,2],[104,61,3]]) {
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
}

export function leaf(img, left) {
  const c = paint(W, H, 2)
  paper(c, img, W, H, left ? 3 : 0, true)
  for (const n of [23, 27, 37]) {
    c.strokeStyle = n === 37 ? '#86562399' : ink
    c.lineWidth = n === 23 ? 2.1 : 0.95
    c.strokeRect(n, n, W - 2*n, H - 2*n)
  }
  for (const x of [1,-1]) for (const y of [1,-1]) {
    c.save()
    c.translate(x > 0 ? 24 : W-24, y > 0 ? 24 : H-24)
    c.scale(x, y)
    vine(c)
    c.restore()
  }
  return c
}

export function device(c, y) {
  for (const d of [1,-1]) {
    c.save()
    c.translate(mid,y)
    c.scale(d,1)
    line(c,13,0,134,0,gold,1.1)
    c.fillStyle = wine
    c.fill(new Path2D('M0 -10 L7 0 L0 10 Z M9 0 Q21 -10 47 -5 L20 -4 Z M9 0 Q21 10 47 5 L20 4 Z M126 0 L134 -3 L143 0 L134 3 Z'))
    c.restore()
  }
}

export function frontispiece(c, theatre = false) {
  if (!theatre) {
    text(c, 'VESPER  RAIL', mid, 99, 17, wine, 'center', 'Caslon', 3)
    panorama(c, 69, 395, 370)
    sketch(c, 'watch', mid, 236, 2.45)
  }
  text(c, 'E. Hawthorne', mid, 490, 48, ink, 'center', 'Scriptorium')
  text(c, 'PRIVATE  INQUIRIES', mid, 522, 13, gold, 'center', 'Caslon', 3)
}

export function heading(c) {
  text(c, 'PROLOGUE', mid, 107, 18, wine, 'center', 'Caslon', 4)
  text(c, 'Vestige', mid, 229, 125, ink, 'center', 'UnifrakturMaguntia')
  text(c, '종착역까지', mid, 289, 23, ink, 'center', 'FolioKR', 7)
  device(c, 330)
}

export function departure(c) {
  text(c, 'VESPER  RAIL', mid, 110, 18, wine, 'center', 'Caslon', 4)
  text(c, '종착역까지', mid, 202, 42, ink, 'center', 'FolioKR', 4)
  device(c, 243)
  sketch(c, 'ticket', mid, 354, 3.13)
  text(c, 'Westbound', mid, 527, 54, ink, 'center', 'Scriptorium')
}

export function option(c, title, y, hot, size = 32) {
  const color = hot ? wine : ink
  text(c, title, mid, y + size * 0.34, size, color, 'center', 'FolioKR', 2)
  for (const d of [-1,1]) {
    c.save()
    c.translate(mid + d * (hot ? 126 : 137), y)
    c.scale(d,1)
    if (hot) {
      c.fillStyle = wine
      c.fill(new Path2D('M-15 0L4 -7L0 0L4 7Z M5 0L12 -4L17 0L12 4Z'))
      line(c,14,0,52,0,wine,1.2)
    } else ellipse(c,0,0,2.4,2.4,gold,1.5)
    c.restore()
  }
}
