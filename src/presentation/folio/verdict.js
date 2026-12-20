import { text, line, ellipse, fit } from './materials'
import { seal } from './leaves'
import { slots } from '../../cases/blake/conclusion'

const ink = '#302016',
  rust = '#862817',
  brown = '#69482f',
  faded = '#78513088'
const portraits = { R: 'rose', B: 'steward', M: 'M' }
const categories = ['추론', '물증', '진술']
const headings = ['범인', '핵심 추론', '근거 Ⅰ', '근거 Ⅱ', '동기 Ⅰ', '동기 Ⅱ']
const roman = (c, v, x, y, size = 13) => text(c, v, x, y, size, rust, 'left', 'Caslon', 1.8)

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

function slip(c, img, id, entry, x, y, w, h, active, photo = false) {
  c.save()
  c.translate(x, y)
  c.shadowColor = '#37190965'
  c.shadowBlur = active ? 16 : 7
  c.shadowOffsetY = active ? 7 : 3
  c.fillStyle = active ? '#fff2cf' : entry.kind === '추론' ? '#ebe2c6' : '#f7ebd0'
  c.fillRect(0, 0, w, h)
  c.shadowColor = 'transparent'
  c.strokeStyle = active ? rust : '#80512759'
  c.lineWidth = active ? 1.7 : 0.6
  c.strokeRect(3, 3, w - 6, h - 6)
  if (photo) {
    fit(c, img[portraits[id]], 8, 8, w - 16, h - 40, 1.05, 0.4, 0.04)
    text(c, entry.title, w / 2, h - 12, 15, ink, 'center')
  } else {
    const face = portraits[entry.who || id]
    let inset = 13
    if (face) {
      fit(c, img[face], 8, 8, 40, h - 16, 1.05, 0.4, 0)
      inset = 56
    } else {
      c.fillStyle = entry.kind === '추론' ? '#354c48' : rust
      c.fillRect(8, 8, 3, h - 16)
      inset = 20
    }
    text(c, entry.title, inset, h / 2 + 6, 16, ink)
  }
  c.restore()
}

export function paintDrag(c, img, entry, id) {
  c.clearRect(0, 0, 210, 72)
  if (entry) slip(c, img, id, entry, 6, 4, 198, 60, true)
}

export function verdictPage(c, img, sheet, hot, action, left, stamp) {
  const cards = sheet.cards,
    placed = sheet.snapshot()
  const selected = sheet.card(sheet.selected)
  const focused = cards[sheet.card(hot) || selected]
  const used = Object.values(placed)
  const heading = (title, caption) => {
    roman(c, caption, 46, 44)
    text(c, title, 45, 86, 28, ink)
    line(c, 44, 103, 464, 103, brown, 0.9)
    line(c, 44, 106, 464, 106, faded, 0.5)
  }
  const button = (id, label, x, y, w, primary = false) => {
    action(id, x, y, w, 39)
    c.fillStyle = primary ? (hot === id ? '#a03922' : '#76251c') : hot === id ? '#ffecc7' : '#ede1c46e'
    c.fillRect(x, y, w, 39)
    c.strokeStyle = primary ? '#e2ba86' : faded
    c.strokeRect(x + 3, y + 3, w - 6, 33)
    text(c, label, x + w / 2, y + 26, 16, primary ? '#fff0ca' : ink, 'center')
  }
  function card(id, x, y, w, h, photo) {
    const source = 'card:' + id
    if (!sheet.reviewing) action(source, x, y, w, h)
    c.save()
    if (used.includes(id) && hot !== source && selected !== id) c.globalAlpha = 0.58
    slip(c, img, id, cards[id], x, y, w, h, hot === source || selected === id, photo)
    c.restore()
    if (used.includes(id)) {
      c.fillStyle = rust
      c.fillRect(x + w - 17, y - 2, 8, 16)
    }
  }
  if (left) {
    heading('사건 기록', 'THE BLAKE AFFAIR')
    for (const [i, id] of ['R', 'M', 'B'].entries()) card(id, 45 + 144 * i, 122, 130, 128, true)
    for (const [i, kind] of categories.entries()) {
      const x = 44 + i * 141,
        active = sheet.category === kind,
        key = 'group:' + kind
      const n = Object.values(cards).filter(
        (q) => q.kind === kind || (kind === '물증' && q.kind === '문서'),
      ).length
      if (!sheet.reviewing) action(key, x, 260, 140, 42)
      text(c, kind + '  ' + n, x + 70, 286, 16, active || hot === key ? rust : brown, 'center')
      line(c, x, 298, x + 139, 298, active ? rust : faded, active ? 2.4 : 0.65)
    }
    const ids = Object.keys(cards).filter(
      (id) => cards[id].kind === sheet.category || (sheet.category === '물증' && cards[id].kind === '문서'),
    )
    ids.forEach((id, i) => card(id, 44 + (i % 2) * 216, 310 + Math.floor(i / 2) * 64, 206, 56, false))
    if (!ids.length) text(c, '아직 기록이 없다.', 254, 384, 17, brown, 'center')
    line(c, 45, 508, 465, 508, faded)
    if (focused) lines(c, focused.detail, 46, 532, 415, 15, 21)
    roman(c, '•  24  •', 232, 596)
    return
  }
  heading('최종 보고서', 'PRIVATE   /   14 SEPTEMBER')
  text(c, 'E. Hawthorne', 461, 83, 27, brown, 'right', 'Scriptorium')
  const who = portraits[placed.suspect] ? cards[placed.suspect].title : ''
  const moment = { a: '문이 안경을 밀던 순간', b: '로즈가 들어오기 전', c: '안경을 떨어뜨린 시점에 관해' }[
    placed.inference
  ]
  const phrase = !who
    ? '블레이크 경을 찌른 사람은 누구인가?'
    : placed.inference === 'c'
      ? who + '의 진술에 모순이 있다고 본다.'
      : moment
        ? moment + ', ' + who + '의 행적을 짚어 본다.'
        : who + '의 혐의를 뒷받침할 기록은 무엇인가?'
  text(c, phrase, 44, 137, 16, ink)
  for (const [i, name] of slots.entries()) {
    const x = 44 + (i % 2) * 218,
      y = 172 + Math.floor(i / 2) * 102
    const key = 'slot:' + name,
      id = placed[name]
    const active = hot === key || sheet.selected === key
    text(c, headings[i] + (i > 3 ? '   ·   선택' : ''), x, y - 8, 14, brown)
    if (!sheet.reviewing) action(key, x, y, 201, 61)
    if (id) slip(c, img, id, cards[id], x, y, 201, 61, active)
    else {
      c.save()
      c.fillStyle = active ? '#fff3cf9e' : '#99653112'
      c.fillRect(x, y, 201, 61)
      c.strokeStyle = active ? rust : faded
      c.setLineDash([4, 3])
      c.strokeRect(x, y, 201, 61)
      c.restore()
      line(c, x + 94, y + 30, x + 107, y + 30, brown)
      line(c, x + 100.5, y + 24, x + 100.5, y + 36, brown)
    }
    if (i === 2 || i === 4) {
      line(c, x + 201, y + 30, x + 218, y + 30, rust)
      ellipse(c, x + 209.5, y + 30, 3, 3, rust)
    }
  }
  line(c, 45, 454, 464, 454, faded)
  if (stamp) {
    text(c, 'E. Hawthorne', 60, 534, 37, brown, 'left', 'Scriptorium')
    line(c, 46, 539, 235, 539, faded)
  } else if (sheet.error) lines(c, sheet.error, 45, 480, 416, 15, 22)
  if (stamp) {
    seal(c, 373, 504, 'CLOSED', 'E. HAWTHORNE', 63 + 34 * Math.exp(-stamp * 16))
  } else if (sheet.reviewing) {
    button('revise', '수정하기', 45, 516, 132)
    button('seal', '인장 찍기', 292, 516, 170, true)
  } else {
    if (selected && used.includes(selected)) button('remove', '카드 빼기', 45, 516, 132)
    if (sheet.ready) button('review', '결론 검토', 292, 516, 170, true)
    else button('ledger', '추론 기록', 292, 516, 170)
  }
  roman(c, '•  25  •', 232, 596)
}
