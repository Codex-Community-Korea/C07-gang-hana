import { text, line, ellipse } from './materials'
import { seal } from './leaves'
import { slots, slotKinds } from '../../cases/blake/conclusion'
import { scrap, tack, cord, cameo, flourish, strokeAction, wax } from './stationery'

const ink = '#29180f',
  rust = '#792015',
  brown = '#59371e'
const categories = ['추론', '진술', '물증', '문서']
const names = ['범인', '핵심 추론', '근거 · 선택', '동기 · 선택']
const objects = {
  G: [0, 0, 440, 336],
  D: [573, 0, 174, 336],
  F: [915, 58, 370, 220],
  K: [0, 388, 440, 238],
  L: [568, 388, 185, 235],
  A: [922, 336, 360, 336],
}

function exhibit(c, img, id, x, y, w, angle = 0, active = false) {
  const [u, v, b, h] = objects[id]
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  if (id === 'F') {
    c.globalCompositeOperation = 'multiply'
    c.globalAlpha *= 0.83
  } else {
    c.shadowBlur = active ? 20 : 8
    c.shadowColor = active ? '#561e08cc' : '#240c029c'
    c.shadowOffsetX = active ? 7 : 3
    c.shadowOffsetY = active ? 12 : 5
  }
  c.drawImage(img.evidence, u, v, b, h, -w / 2, (-w * h) / (2 * b), w, (w * h) / b)
  c.restore()
}

const spread = {
  G: [118, 324, 145, -0.29, 100, 379, '금테 안경', [43, 271, 159, 114]],
  F: [237, 333, 92, -0.24, 237, 378, '핏자국', [202, 285, 72, 103]],
  D: [411, 334, 61, 0.04, 407, 408, '서재 문', [364, 272, 101, 139]],
  K: [145, 449, 223, -0.03, 168, 506, '단검과 검시서', [40, 389, 216, 125]],
  L: [312, 381, 84, 0.06, 310, 453, '편지', [274, 329, 86, 135]],
  A: [405, 465, 108, -0.01, 398, 531, '기금 장부', [360, 413, 110, 129]],
}
const smallGroups = {
  1: [[254, 392, 230]],
  2: [
    [151, 371, 192],
    [352, 401, 190],
  ],
  3: [
    [114, 367, 133],
    [254, 414, 133],
    [394, 366, 133],
  ],
}
function specimen(c, img, id, index, count, active, held, used, action) {
  const [cx, cy, width, r, labelX, labelY, title, area] = spread[id]
  const layout = smallGroups[count]?.[index]
  const [x, y, span] = layout || [cx, cy, width]
  const w = layout ? Math.min(span, width * [0, 1.5, 1.23, 1][count]) : width
  const half = (w * objects[id][3]) / objects[id][2] / 2
  const tx = layout ? x : labelX,
    ty = layout ? y + half + 22 : labelY
  const hit = layout ? [x - span / 2, y - half, span, 2 * half + 29] : area
  action?.('card:' + id, ...hit)
  c.save()
  if (held) c.globalAlpha = 0.32
  exhibit(c, img, id, x, y - (active ? 5 : 0), w, r, active)
  c.restore()
  if (used || active) circle(c, tx, ty - 6, title.length * 7.7 + 9, 16)
  text(c, title, tx, ty, 16.5, active ? rust : ink, 'center')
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

const pairs = {
  a: ['G', 'D'],
  b: ['D', 'B'],
  c: ['G', 'M'],
}

function linkedClues(c, img, id, scale) {
  const [left, right] = pairs[id]
  c.save()
  c.scale(scale, scale)
  exhibit(c, img, left, -40, 5, left === 'G' ? 87 : 38, -0.2)
  if (right === 'D') exhibit(c, img, right, 47, -4, 42, 0.07)
  else {
    c.save()
    c.translate(42, -3)
    c.scale(1.54, 1.54)
    portrait(c, img, right, 0, 0)
    c.restore()
  }
  const pinY = right === 'D' ? -28 : -38
  cord(c, -23, -7, 29, pinY)
  tack(c, -23, -7, true, 4.7)
  tack(c, 29, pinY, false, 4.7)
  c.restore()
}

function portrait(c, img, person, x, y) {
  c.save()
  c.beginPath()
  c.ellipse(x, y, 20, 23, 0, 0, 2 * Math.PI)
  c.clip()
  cameo(c, img, person, x - 22, y - 23, 44, 47)
  c.restore()
  ellipse(c, x, y, 20, 23, ink, 0.85)
  ellipse(c, x, y, 22, 25, brown, 0.6)
}

function emblem(c, img, id, entry, x, y) {
  const person = entry.who || (entry.kind === '인물' && id)
  if (person) return portrait(c, img, person, x, y)
  c.save()
  c.translate(x, y)
  c.rotate(-0.09)
  if (objects[id]) exhibit(c, img, id, 0, 0, id === 'D' ? 25 : id === 'L' ? 35 : 50)
  else linkedClues(c, img, id, 0.37)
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
  if (active && photo) {
    c.shadowColor = '#ffbf46'
    c.shadowBlur = 23
    c.fillStyle = '#fdd47e'
    c.fillRect(-2, -2, w + 4, h + 4)
    c.shadowColor = 'transparent'
  }
  if (photo) {
    scrap(c, img, w, h, seed, active, '#fff1d0')
    cameo(c, img, id, 6, 6, w - 12, h - 36)
    text(c, entry.title, w / 2, h - 9, 16, ink, 'center')
  } else {
    emblem(c, img, id, entry, 32, h / 2)
    c.save()
    c.font = '17px FolioKR,serif'
    c.fillStyle = active ? rust : ink
    c.fillText(entry.title, 63, h / 2 + 6, w - 69)
    c.restore()
  }
  if (!photo) {
    line(c, 59, h - 10, w - 9, h - 12, active ? rust : '#60261572', active ? 1.7 : 0.85)
  } else if (pinned) tack(c, w * 0.8, 5, true)
  c.restore()
}

export function paintDrag(c, img, entry, id) {
  c.clearRect(0, 0, 236, 182)
  if (objects[id]) exhibit(c, img, id, 118, 90, spread[id][2], spread[id][3], true)
  else if (entry.kind === '인물') slip(c, img, id, entry, 51, 21, 134, 142, true, true)
  else if (pairs[id]) {
    c.save()
    c.translate(118, 91)
    linkedClues(c, img, id, 1.25)
    c.restore()
  } else {
    c.save()
    c.translate(118, 72)
    c.scale(2.45, 2.45)
    emblem(c, img, id, entry, 0, 0)
    c.restore()
    c.save()
    c.textAlign = 'center'
    c.font = '21px FolioKR,serif'
    c.strokeStyle = '#fff1d0'
    c.lineWidth = 4
    c.strokeText(entry.title, 118, 164)
    c.fillStyle = ink
    c.fillText(entry.title, 118, 164)
    c.restore()
  }
}

function socket(c, x, y, w, h, on, portrait, kind = '') {
  c.save()
  c.translate(x, y)
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.57)
  g.addColorStop(0, on ? '#ffedb6aa' : '#3c190919')
  g.addColorStop(0.55, on ? '#fff6d7cc' : '#6535100e')
  g.addColorStop(1, on ? '#ffda91af' : '#43230900')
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
  } else if (kind) {
    const mid = h / 2
    line(c, w / 2 - 36, mid, w / 2 - 22, mid, on ? rust : brown, 1.2)
    line(c, w / 2 - 29, mid - 7, w / 2 - 29, mid + 7, on ? rust : brown, 1.2)
    text(c, kind, w / 2 + 12, mid + 6, 17, on ? rust : brown, 'center')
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
  if (left) {
    text(c, '사건 기록', 48, 62, 28, ink, 'left', 'Sungkok')
    text(c, 'Blake House', 455, 59, 28, brown, 'right', 'Scriptorium')
    flourish(c, 254, 79, 202)
    for (const [i, id] of ['R', 'M', 'B'].entries()) {
      const [x, y, w, h] = [
        [52, 91, 125, 132],
        [191, 91, 131, 136],
        [339, 94, 118, 125],
      ][i]
      const source = 'card:' + id,
        active = hot === source || selected === id
      if (!sheet.reviewing) action(source, x, y, w, h)
      if (held === id) socket(c, x, y, w, h, false, true)
      else {
        slip(c, img, id, cards[id], x, y, w, h, active, true, true)
        if (used.includes(id)) circle(c, x + w / 2, y + h - 15, 60, 18)
      }
    }
    for (const [i, kind] of categories.entries()) {
      const x = 44 + i * 105,
        key = 'group:' + kind,
        on = sheet.category === kind
      if (!sheet.reviewing) action(key, x, 232, 104, 38)
      if (on) {
        line(c, x + 23, 266, x + 80, 263, rust, 1.9)
        line(c, x + 35, 268, x + 73, 266, rust, 0.85)
      }
      text(c, kind, x + 52, 256, 19, on || hot === key ? rust : ink, 'center')
      if (i > 0) ellipse(c, x, 250, 2.4, 2.4, brown)
    }
    const ids = Object.keys(cards).filter((id) => cards[id].kind === sheet.category)
    ids.forEach((id, i) => {
      if (objects[id])
        return specimen(
          c,
          img,
          id,
          i,
          ids.length,
          hot === 'card:' + id || selected === id,
          held === id,
          used.includes(id),
          sheet.reviewing ? null : action,
        )
      const source = 'card:' + id,
        active = hot === source || selected === id,
        inference = !!pairs[id]
      const [x, y] = inference
        ? [
            [142, 330],
            [360, 381],
            [191, 469],
          ][i]
        : [110 + (i % 3) * 144, [320, 338, 316, 453, 463, 449][i]]
      const half = inference ? 90 : 68
      if (!sheet.reviewing) action(source, x - half, y - 49, 2 * half, 118)
      c.save()
      c.translate(x, y - (active ? 5 : 0))
      c.rotate([-0.1, 0.06, -0.07, 0.08, -0.03, 0.095][i])
      if (held === id) c.globalAlpha = 0.38
      else if (used.includes(id) && !active) c.globalAlpha = 0.76
      const entry = cards[id]
      if (inference) linkedClues(c, img, id, 1)
      else {
        c.scale(1.45, 1.4)
        emblem(c, img, id, entry, 0, 0)
      }
      c.restore()
      if (active || used.includes(id)) circle(c, x, y + 51, 61, 16)
      text(c, entry.title, x, y + 57, 16.5, active ? rust : ink, 'center')
    })
    if (!ids.length) text(c, '아직 수집한 ' + sheet.category + ' 없음', 254, 399, 17, brown, 'center')
    if (focused) lines(c, focused.detail, 42, 558, 429, 15.5, 20)
    return
  }

  text(c, '최종 보고서', 254, 66, 29, ink, 'center', 'Sungkok', 2)
  flourish(c, 254, 82, 192)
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
    text(c, names[i], x, y, 17, i >= 2 ? brown : ink, 'center')
  })
  for (const [a, b] of [
    [0, 1],
    [2, 3],
    [4, 5],
  ]) {
    const [x, y, w, h] = rects[a],
      [u, v, , j] = rects[b]
    if (placed[slots[a]] && placed[slots[b]] && placed[slots[a]] !== held && placed[slots[b]] !== held) {
      const sx = x + w - 9,
        sy = y + h * 0.38,
        ex = u + 8,
        ey = v + j * 0.42
      cord(c, sx, sy, ex, ey)
      if (a !== 0 || cards[placed.suspect].kind !== '인물') tack(c, sx, sy, true, 4)
      tack(c, ex, ey, false, 4)
    }
  }
  slots.forEach((slot, i) => {
    const key = 'slot:' + slot
    const id = placed[slot]
    const kind = slotKinds[slot]
    const fits = selected && cards[selected]?.kind === kind
    const active = selected ? fits : hot === key || sheet.selected === key
    const [x, y, w, h] = rects[i]
    if (!sheet.reviewing) action(key, x, y, w, h)
    c.save()
    if (selected && !fits) c.globalAlpha = 0.48
    if (id && id !== held) slip(c, img, id, cards[id], x, y, w, h, active, i === 0, true)
    else socket(c, x, y, w, h, active, i === 0, kind)
    if (fits || sheet.selected === key) {
      c.setLineDash([4, 4])
      c.strokeStyle = rust
      c.lineWidth = hot === key ? 2.1 : 1.25
      c.strokeRect(x - 3, y - 4, w + 6, h + 8)
    }
    c.restore()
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
