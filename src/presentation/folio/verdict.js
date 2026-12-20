import { text, line, ellipse, fit, rng } from './materials'
import { seal } from './leaves'
import { slots } from '../../cases/blake/conclusion'
import { scrap, tack, cord, cameo, flourish, strokeAction, wax } from './stationery'

const ink = '#29180f',
  rust = '#792015',
  brown = '#59371e'
const categories = ['추론', '물증', '진술']
const names = ['범인', '핵심 추론', '근거', '동기 · 선택']
function exhibit(c, img, id) {
  const fill = (shape, colour, edge = '#482417') => {
    const path = new Path2D(shape)
    c.fillStyle = colour
    c.fill(path)
    c.strokeStyle = edge
    c.lineWidth = 0.76
    c.stroke(path)
  }
  c.save()
  c.shadowBlur = 3
  c.shadowColor = '#22070099'
  c.shadowOffsetY = 3
  c.rotate(-0.12)
  if (id === 'F') {
    fit(c, img.wood, -23, -20, 46, 40)
    c.shadowColor = 'transparent'
    for (let i = -14; i < 20; i += 11) line(c, -23, i, 23, i, '#2714058c', 0.6)
    const random = rng(16)
    for (let j = 0; j < 23; j++) {
      c.fillStyle = '#580801dd'
      c.beginPath()
      c.ellipse(
        random() * 27 - 15,
        random() * 16 - 8,
        random() ** 4 * 8 + 1,
        random() * 2 + 0.2,
        -0.24,
        0,
        Math.PI * 2,
      )
      c.fill()
    }
    line(c, -12, -3, 19, -8, '#310600', 1)
  } else if (id === 'K') {
    c.rotate(-0.54)
    fill('M -25 1 L -15 -4 L 7 -4 L 7 4 L -15 4 Z', '#c2c4ba')
    c.shadowColor = 'transparent'
    fill('M -25 1 L 7 0 L 7 4 L -15 4 Z', '#6c706b')
    line(c, -21, 0.7, 7, 0, '#fff3d6', 0.9)
    fill('M 7 -2 Q 11 -4 24 -2 V 2 Q 11 4 7 2 Z', '#44281c')
    for (let i = 10; i < 22; i += 2) line(c, i, -2, i - 1, 2, '#b17b46', 0.7)
    fill('M 5 -9 Q 9 -8 8 -2 V 3 Q 9 8 5 9 L 5 2 Z M 21 -3 L 25 -3 L 25 3 L 21 3 Z', '#cd923b')
  } else if (id === 'A') {
    fill('M -15 -18 H 14 V 18 H -15 Z', '#52241b')
    c.shadowColor = 'transparent'
    fill('M -14 14 H 14 V 17 H -14 Z', '#fbe3ac')
    fill('M -16 -20 H 13 V 14 H -16 Z', '#354338')
    line(c, -11, -20, -11, 14, '#c99048', 0.8)
    c.strokeStyle = '#c99048'
    c.strokeRect(-8, -17, 18, 27)
    text(c, '£', 1, 3, 15, '#ecc179', 'center', 'Caslon')
    c.rotate(0.18)
    fill('M -3 7 H 18 V 15 H -3 Z', '#ecd4ab')
    line(c, 0, 10, 14, 10, brown, 0.7)
    line(c, 0, 12, 9, 12, brown, 0.7)
  } else {
    fill('M -21 -13 H 21 V 14 H -21 Z', '#f4d9a7')
    c.shadowColor = 'transparent'
    fill('M -21 14 L 0 -4 L 21 14 Z', '#bb9363')
    fill('M -21 -13 L 0 5 L 21 -13 Z', '#ffebc5')
    tack(c, 0, 3, true, 4.8)
  }
  c.restore()
}
function lines(c, phrase, x, y, w, size, spacing) {
  c.save()
  c.font = size + 'px FolioKR,serif'
  let row = ''
  for (const word of phrase.split(' ')) {
    const next = row ? row + ' ' + word : word
    if (row && c.measureText(next).width > w) {
      text(c, row, x, y, size, ink)
      y += spacing
      row = word
    } else row = next
  }
  text(c, row, x, y, size, ink)
  c.restore()
}

function emblem(c, img, id, entry, x, y) {
  const person = entry.who || (entry.kind === '인물' && id)
  if (person) return cameo(c, img, person, x - 21, y - 21, 42, 42)
  c.save()
  c.translate(x, y)
  c.rotate(-0.09)
  if (id === 'G' || id === 'D') {
    fit(c, img[id], -23, -20, 46, 40, id === 'G' ? 1.23 : 1)
  } else if ('FKLA'.includes(id)) {
    exhibit(c, img, id)
  } else {
    ellipse(c, 0, 0, 17, 17, rust, 1.5)
    ellipse(c, 1, -0.3, 19, 19, rust, 0.7)
    text(c, id.toUpperCase(), 0, 8, 24, rust, 'center', 'Caslon')
  }
  c.restore()
}
function slip(c, img, id, entry, x, y, w, h, active, photo = false, pinned = false) {
  const seed = id.charCodeAt(0) + (id.charCodeAt(1) || 0)
  c.save()
  c.translate(x + w / 2, y + h / 2 - (active ? 4 : 0))
  c.rotate(
    active
      ? -0.015
      : photo
        ? { R: -0.069, M: 0.045, B: -0.039 }[id] || -0.035
        : 0.033 * Math.sin(seed * 21 + x),
  )
  c.translate(-w / 2, -h / 2)
  if (active) {
    c.shadowColor = '#ffbf46'
    c.shadowBlur = 23
    c.fillStyle = '#fdd47e'
    c.fillRect(-2, -2, w + 4, h + 4)
    c.shadowColor = 'transparent'
  }
  scrap(
    c,
    img,
    w,
    h,
    seed,
    active,
    photo ? '#fff1d0' : entry.kind === '추론' ? '#d8d4ae' : entry.who ? '#eed1a6' : '#ffedc8',
  )
  if (photo) {
    cameo(c, img, id, 6, 6, w - 12, h - 36)
    text(c, entry.title, w / 2, h - 9, 16, ink, 'center')
  } else {
    emblem(c, img, id, entry, 32, h / 2)
    c.save()
    c.font = '17px FolioKR,serif'
    c.fillStyle = ink
    c.fillText(entry.title, 63, h / 2 + 6, w - 69)
    c.restore()
  }
  if (pinned) tack(c, photo ? w * 0.8 : w - 10, 5, true)
  c.restore()
}

export function paintDrag(c, img, entry, id) {
  c.clearRect(0, 0, 236, 182)
  if (entry.kind === '인물') slip(c, img, id, entry, 51, 21, 134, 142, true, true)
  else slip(c, img, id, entry, 19, 64, 198, 58, true)
}

function socket(c, x, y, w, h, on, portrait) {
  c.save()
  c.translate(x, y)
  const g = c.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, on ? '#ffedb6aa' : '#3c190938')
  g.addColorStop(0.55, on ? '#fff6d7cc' : '#6535100e')
  g.addColorStop(1, on ? '#ffda91af' : '#43230928')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  if (portrait) {
    c.save()
    c.translate(w / 2, h / 2 - 6)
    c.fillStyle = '#49281266'
    c.fill(
      new Path2D(
        'M -38 41 Q -38 26 -13 20 L -10 11 C -17 4 -24 -25 -9 -30 Q 12 -42 17 -20 Q 20 -4 10 11 L 13 20 Q 37 26 38 41 Z',
      ),
    )
    c.restore()
  } else {
    ellipse(c, w / 2, h / 2, 7, 7, on ? rust : '#71401f80', 0.9)
    line(c, w / 2 - 12, h / 2, w / 2 + 12, h / 2, brown, 0.8)
    line(c, w / 2, h / 2 - 12, w / 2, h / 2 + 12, brown, 0.8)
  }
  for (const [a, b] of [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
  ]) {
    c.save()
    c.translate(a, b)
    c.scale(a ? -1 : 1, b ? -1 : 1)
    c.fillStyle = on ? '#972c14' : '#512b18bb'
    c.fill(new Path2D('M -1 -1 L 17 -1 L -1 17 Z'))
    line(c, 0, 12, 12, 0, '#eab971', 1)
    c.restore()
  }
  c.restore()
}

function circle(c, x, y, w, h) {
  c.save()
  c.translate(x, y)
  c.scale(w / 60, h / 35)
  c.beginPath()
  c.moveTo(32, -29)
  c.bezierCurveTo(-16, -46, -65, -15, -57, 11)
  c.bezierCurveTo(-48, 51, 72, 27, 55, -9)
  c.bezierCurveTo(46, -34, 9, -36, -13, -29)
  c.strokeStyle = '#9d2013'
  c.lineWidth = 2.6
  c.stroke()
  c.restore()
}

export function verdictPage(c, img, sheet, hot, action, left, stamp, held) {
  const cards = sheet.cards,
    placed = sheet.snapshot()
  const selected = held || sheet.card(sheet.selected)
  const focused = cards[held || sheet.card(hot) || selected]
  const used = Object.values(placed)
  text(c, left ? '사건 기록' : '최종 보고서', 254, 66, 29, ink, 'center', 'FolioKR', 2)
  flourish(c, 254, 82, 192)
  if (left) {
    for (const [i, id] of ['R', 'M', 'B'].entries()) {
      const x = 41 + 145 * i,
        y = [104, 99, 106][i],
        source = 'card:' + id
      const active = hot === source || selected === id
      if (!sheet.reviewing) action(source, x, y, 134, 142)
      if (held === id) socket(c, x, y, 134, 142, false, true)
      else slip(c, img, id, cards[id], x, y, 134, 142, active, true, true)
      if (held !== id && used.includes(id)) circle(c, x + 67, y + 126, 61, 20)
    }
    for (const [i, kind] of categories.entries()) {
      const x = 45 + i * 139,
        key = 'group:' + kind,
        on = sheet.category === kind
      if (!sheet.reviewing) action(key, x, 255, 135, 43)
      if (on) {
        ellipse(c, x + 68, 276, 47, 17, rust, 1.7, -0.085)
        ellipse(c, x + 69, 276, 46, 18, rust, 0.7, -0.035)
      }
      text(c, kind, x + 68, 282, 19, on || hot === key ? rust : ink, 'center')
      if (i > 0) ellipse(c, x, 276, 2.4, 2.4, brown)
    }
    const ids = Object.keys(cards).filter(
      (id) => cards[id].kind === sheet.category || (sheet.category === '물증' && cards[id].kind === '문서'),
    )
    ids.forEach((id, i) => {
      const source = 'card:' + id,
        x = 110 + (i % 3) * 144,
        y = (sheet.category === '추론' ? 393 : 346) + Math.floor(i / 3) * 104
      const active = hot === source || selected === id
      if (!sheet.reviewing) action(source, x - 68, y - 44, 136, sheet.category === '추론' ? 118 : 104)
      c.save()
      c.translate(x, y - (active ? 5 : 0))
      c.rotate([-0.1, 0.06, -0.07, 0.08, -0.03, 0.095][i])
      if (held === id) c.globalAlpha = 0.38
      else if (used.includes(id) && !active) c.globalAlpha = 0.76
      const entry = cards[id]
      if (entry.kind === '추론') c.scale(1.24, 1.24)
      c.scale(1.45, 1.4)
      c.translate(-28, -25)
      scrap(c, img, 56, 50, i + 1, active, entry.kind === '추론' ? '#e1d7ab' : '#f6e7c9')
      emblem(c, img, id, entry, 28, 25)
      c.restore()
      if (active || used.includes(id)) circle(c, x, y - 2, 55, entry.kind === '추론' ? 45 : 39)
      text(c, entry.title, x, y + (entry.kind === '추론' ? 70 : 57), 16.5, active ? rust : ink, 'center')
    })
    if (!ids.length) flourish(c, 254, 399, 61)
    if (focused) lines(c, focused.detail, 43, 539, 425, 16, 22)
    return
  }

  const rects = [
    [63, 121, 133, 139],
    [236, 162, 222, 70],
    [44, 306, 198, 61],
    [263, 306, 198, 61],
    [44, 416, 198, 61],
    [263, 416, 198, 61],
  ]
  const positions = [
    [130, 111],
    [347, 143],
    [254, 292],
    [254, 403],
  ]
  positions.forEach(([x, y], i) => {
    if (i > 1) {
      line(c, 45, y - 6, 198, y - 6, '#61362177', 0.9)
      line(c, 309, y - 6, 461, y - 6, '#61362177', 0.9)
    }
    text(c, names[i], x, y, 17, i === 3 ? brown : ink, 'center')
  })
  for (const [a, b] of [
    [0, 1],
    [2, 3],
    [4, 5],
  ]) {
    const [x, y, w, h] = rects[a],
      [u, v, , j] = rects[b]
    if (placed[slots[a]] && placed[slots[b]]) cord(c, x + w - 9, y + h * 0.38, u + 8, v + j * 0.42)
  }
  slots.forEach((slot, i) => {
    const key = 'slot:' + slot,
      id = placed[slot],
      active = hot === key || sheet.selected === key
    const [x, y, w, h] = rects[i]
    if (!sheet.reviewing) action(key, x, y, w, h)
    if (id && id !== held) {
      const person = i === 0 && cards[id].kind === '인물'
      if (i === 0 && !person) {
        socket(c, x, y, w, h, active, false)
        slip(c, img, id, cards[id], x - 21, y + 38, w + 52, 61, active)
      } else slip(c, img, id, cards[id], x, y, w, h, active, person, true)
    } else socket(c, x, y, w, h, active, i === 0)
  })
  if (stamp) {
    text(c, 'E. Hawthorne', 62, 556, 36, brown, 'left', 'Scriptorium')
    seal(c, 380, 536, 'CLOSED', '', 51 + 28 * Math.exp(-stamp * 16))
    return
  }
  if (sheet.error) lines(c, sheet.error, 44, 505, 425, 15.5, 21)
  const button = (id, label, x, w, primary = false) => {
    action(id, x, 539, w, 47)
    strokeAction(c, label, x, 543, w, hot === id, primary)
  }
  if (sheet.reviewing) {
    button('revise', '수정', 50, 92)
    action('seal', 278, 512, 184, 83)
    wax(c, 418, 553 - (hot === 'seal' ? 4 : 0), hot === 'seal')
    text(c, '인장 찍기', 366, 561, 18, rust, 'right')
  } else {
    if (selected && !held) {
      if (used.includes(selected)) button('remove', '빼기', 48, 96)
      else if (!sheet.error) slip(c, img, selected, cards[selected], 44, 537, 199, 56, true)
    }
    if (sheet.ready) button('review', '결론 검토', 296, 154, true)
    else button('ledger', '추론 기록', 296, 154, true)
  }
}
