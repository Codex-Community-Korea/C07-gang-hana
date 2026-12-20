import { cameo, cord, flourish, scrap, strokeAction, tack } from './stationery'
import { paint, paper, landscape, fit, text, line, ellipse, wash, rng } from './materials'
import { witnesses } from '../../cases/blake/witnesses.js'
import { sketch, panorama } from './journey'
import { W, H } from './bindery'
import { records as R, links, compare } from '../../cases/blake/case'
const ink = '#301c14',
  red = '#872815',
  weak = '#684729',
  dim = '#895d3e8c',
  blue = '#25494b'
const label = (c, t, x, y, s = 14, align = 'center', color = red, track = 2) =>
  text(c, t, x, y, s, color, align, 'Caslon', track)
const script = (c, t, x, y, s = 25, align = 'left', color = weak) =>
  text(c, t, x, y, s, color, align, 'Scriptorium')
const title = (c, t, x, y, s = 28, a = 'left') => text(c, t, x, y, s, ink, a, 'Sungkok', 0.3)
function rule(c, y) {
  line(c, 41, y, 467, y, dim, 0.78)
  for (let x of [41, 467]) ellipse(c, x, y, 1.6, 1.6, weak, 0.82)
}
function swoop(c, x, y, w, col = red) {
  c.save()
  c.strokeStyle = col
  c.lineWidth = 1.7
  c.beginPath()
  c.moveTo(x, y)
  c.bezierCurveTo(x + w * 0.3, y - 2, x + w * 0.6, y + 1, x + w, y - 2)
  c.stroke()
  line(c, x + 0.08 * w, y + 2, x + w * 0.58, y + 1, col, 0.67)
  c.restore()
}
function ornament(c, x, y, s = 1) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    line(c, 0, -13, 3, -3, weak, 0.91)
    line(c, 0, -13, -3, -3, weak, 0.91)
    line(c, 0, -13, 0, -3, weak, 0.81)
    line(c, 4, -4, 6, -6, weak, 1)
  }
  ellipse(c, 0, 0, 2.7, 2.7, weak, 0.8)
  c.restore()
}
export function seal(c, x, y, words, caption = 'E.  HAWTHORNE', r = 40) {
  c.save()
  c.translate(x, y)
  c.scale(r / 40, r / 40)
  c.rotate(-0.19)
  c.globalAlpha = 0.69
  for (let a of [40, 37, 25]) ellipse(c, 0, 0, a, a, red, a === 37 ? 1.65 : 0.85)
  c.save()
  for (let i = 0; i < 36; i++) {
    c.rotate(Math.PI / 18)
    line(c, 0, -34, 0, -31, red, 1)
  }
  c.restore()
  for (let d of [-1, 1]) line(c, -43, 11 * d, 43, 11 * d, red, 1.3)
  label(c, words, 0, 5, 14, 'center', red, 1.1)
  label(c, caption, 0, 53, 9, 'center', red, 1.4)
  c.restore()
}
export function stockPage(img, left, seed) {
  const c = paint(W, H, 3)
  paper(c, img, W, H, seed, true)
  const g = c.createLinearGradient(left ? W : 0, 0, left ? W - 70 : 70, 0)
  ;[
    [0, '#3212019c'],
    [0.055, '#431a0863'],
    [0.22, '#66320830'],
    [0.6, '#7c440913'],
    [1, '#a95d0000'],
  ].forEach(([k, v]) => g.addColorStop(k, v))
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  return c.canvas
}
function footing(c, num, other = 'E. H.') {
  rule(c, 567)
  label(c, '•  ' + num + '  •', 254, 594, 15, 'center', weak)
  script(c, other, 465, 595, 21, 'right')
}
function start(c, template) {
  c.drawImage(template, 0, 0, W, H)
}
export function makePrint(img, id, w, h) {
  const c = paint(w, h, 3),
    a = R[id]
  paper(c, img, w, h, id === 'B' ? 2 : 3)
  if (id === id.toLowerCase()) {
    line(c, 10, 8, w - 10, 8, dim, 0.7)
    line(c, 10, h - 8, w - 10, h - 8, dim, 0.7)
    label(c, a.no, 21, 32, 20)
    text(c, a.name, 37, 30, 15, ink)
    return c
  }
  const inset = 8
  const bh = h - 41,
    bw = w - inset * 2
  if (['M', 'R', 'B'].includes(id)) {
    cameo(c, img, id, 8, 8, bw, bh)
    c.strokeStyle = weak
    c.strokeRect(8, 8, bw, bh)
  } else landscape(c, img[id], 8, 8, bw, bh, id === 'G' ? 1.29 : 1)
  const person = ['M', 'R', 'B'].includes(id)
  if (!person) label(c, a.no, 20, h - 10, 15)
  text(c, a.name, w / 2 + (person ? 0 : 5), h - 10, person ? 15 : 16, ink, 'center')
  return c
}
export function index(c, template, s) {
  start(c, template)
  label(c, 'THE BLAKE AFFAIR', 41, 45, 14, 'left', red, 2.3)
  title(c, '문이 열린 동안', 40, 84, 29)
  script(c, 'Sept. 14th', 459, 68, 27, 'right')
  rule(c, 103)
  const rand = rng(50)
  for (let k = 0; k < 14; k++) line(c, 45, 129 + k * 30, 464, 129 + k * 30, '#74522726', 0.75)
  for (let x of [74, 370]) ellipse(c, x, 211, 35 + 6 * rand(), 21, '#74241775', 1, -0.48)
  footing(c, 18)
}
function art(c, img, id) {
  c.save()
  if (id === 'G') {
    c.globalCompositeOperation = 'multiply'
    c.drawImage(img.etch, 61, 125, 390, 195)
    c.restore()
    c.save()
    c.rotate(-0.045)
    script(c, 'Fig. 1', 55, 149, 24, 'left', red)
    c.restore()
    ellipse(c, 344, 232, 20, 14, '#882f218c', 1.6, -0.5)
    line(c, 356, 219, 397, 152, '#782f2078', 0.85)
    script(c, 'thread', 397, 145, 19, 'center', red)
  } else {
    const person = witnesses.find((w) => w.id === id)
    c.translate(254, 228)
    c.rotate(person ? 0.037 : -0.033)
    if (person) {
      c.translate(-123, -101)
      scrap(c, img, 166, 212, 18, false, '#fff1cd')
      cameo(c, img, id, 7, 7, 152, 189)
      tack(c, 122, 5, true)
      script(c, person.en, 176, 163, 24)
    } else {
      c.translate(-171, -97)
      scrap(c, img, 342, 198, 9, false, '#fff1cd')
      landscape(c, img[id], 7, 7, 328, 182)
      tack(c, 302, 4, true)
    }
    c.restore()
  }
}
function section(c, a, b) {
  label(c, a, 51, 48, 14, 'left', red, 2.4)
  label(c, b, 464, 48, 14, 'right', weak, 1.4)
  flourish(c, 254, 63, 208)
}
function para(c, lines, y, s = 18, x = 52, dy = 30) {
  for (const [i, t] of lines.entries()) text(c, t, x, y + i * dy, s, ink)
}
function mark(c, id, action, x, y, w, h, hot) {
  if (hot) {
    c.fillStyle = '#75351c16'
    c.fillRect(x, y, w, h)
    swoop(c, x + 2, y + h - 3, w - 4)
  }
  action(id, x, y, w, h)
}
function choice(c, x, y, checked, hot) {
  const color = checked || hot ? red : weak
  ellipse(c, x, y, 8, 8.4, color, hot ? 1.65 : 1.15, -0.14)
  if (checked) {
    ellipse(c, x, y, 10, 9, red, 0.7, 0.26)
    line(c, x - 5, y - 1, x - 1, y + 4, red, 2.1)
    line(c, x - 1, y + 4, x + 11, y - 10, red, 2.1)
  } else if (hot) ellipse(c, x, y, 2, 2, red, 3)
}
export function detail(c, img, template, s, hot, action) {
  start(c, template)
  const a = s.view,
    o = R[a],
    witness = witnesses.find((w) => w.id === a)
  const t = s.selected || a,
    b = s.target,
    rule0 = s.rule
  const button = (id, words, x, y, w, highlight = true) => {
    strokeAction(c, words, x, y, w, id === hot, highlight)
    action(id, x, y, w, 38)
  }
  const note = (msg, y = 477) => text(c, msg, 258, y, 15, red, 'center')
  footing(c, 19)
  if (s.selected) {
    mark(c, 'clear', action, 41, 571, 115, 35, hot === 'clear')
    text(c, '×   연결 풀기', 45, 594, 15, red)
  }
  if (!b) {
    if (witness && s.heard) {
      section(c, 'PERSONS', witness.en)
      title(c, witness.title, 51, 105)
      text(c, witness.role, 461, 100, 15, weak, 'right')
      art(c, img, a)
      para(c, [witness.profile], 368, 17)
      const notes = witness.notes.filter((_, i) => s.heard.has(a + i))
      para(c, notes, 410, 16.5)
      if (!s.lesson?.guided || s.lesson.owner) button('call' + a, '심문', 51, 500, 109, false)
      if (notes.length) button('jump' + a + (s.heard.has(a + '0') ? '0' : '1'), '진술록', 181, 500, 122, false)
      if ((s.identifying || !s.needsStatement(a)) && !s.selected) button('pick', '연결', 338, 500, 116)
      return
    }
    if (s.missing(a)) {
      section(c, 'THE VESPER GAZETTE', '14  SEPT.')
      title(c, '서재에 남은 의문', 51, 111)
      c.save()
      c.translate(253, 217)
      c.rotate(-0.025)
      landscape(c, img.room, -180, -80, 360, 162, 1.03)
      c.restore()
      para(c, ['집사가 달려왔을 때 로즈는 아버지 곁에', '무릎을 꿇고 칼을 쥐고 있었다.'], 346, 17)
      text(c, '집사가 도착하기 전에는 무슨 일이 있었을까?', 52, 435, 16, red)
      button('hall', '복도로 가기', 336, 500, 124)
      return
    }
    if (!s.seen && !s.count && a === 'G' && !s.selected) {
      section(c, 'OBSERVATION', 'Nº  01')
      title(c, '금테 안경', 50, 105, 28)
      art(c, img, 'G')
      para(c, R.G.lines, 389)
      flourish(c, 254, 500, 112)
      return
    }
    const derived = a.toLowerCase() === a
    section(c, derived ? 'DEDUCTION' : witness ? 'TESTIMONY' : 'OBSERVATION', 'Nº  ' + o.no)
    title(c, o.name, 51, 105)
    text(c, o.label, 461, 100, 15, weak, 'right')
    if (!derived) {
      art(c, img, a)
      if (s.needsTrace(a)) {
        para(c, o.observation, 375, 18)
        if (s.identifying && a === 'G') {
          if (!s.selected) button('pick', '연결', 336, 502, 118)
          else text(c, '각인과 일치하는 이름은?', 53, 507, 18, red)
        } else if (!s.lesson || s.lesson.introducedTime) button('trace', '↶   시간 조사', 316, 502, 138)
        return
      }
      para(c, o.lines, 375, 18)
      if (!witness && s.seen) button('trace', '↶   되감기', 52, 502, 144, false)
      if (witness && !s.muted) button('voice', s.speaking ? '■   정지' : '▷   듣기', 52, 502, 135, false)
      if (!s.selected) button('pick', '연결', 336, 502, 118)
    } else {
      if (a === 'a') diagram(c, 1)
      if (a === 'b') timeline(c, 0)
      if (a === 'c') {
        seal(c, 257, 219, 'DISPUTED', 'STATEMENT  II', 70)
        script(c, 'Martin Vale', 258, 344, 32, 'center')
      }
      para(c, o.lines, 383, 17.3)
      if (a === 'c') {
        rule(c, 470)
        button(s.heard ? 'conclusion' : 'ledger', s.heard ? '결론 쓰기' : '추론 보기', 349, 496, 111)
      } else {
        if (!s.selected) button('pick', '연결', 336, 499, 118)
      }
    }
    return
  }
  section(c, 'CROSS-EXAMINATION', R[t].no + '   ×   ' + R[b].no)
  if (s.identifying) {
    title(c, '안경의 주인은 누구인가?', 51, 111, 25)
    const other = t === 'G' ? b : t
    if ([t, b].includes('G')) {
      art(c, img, 'G')
      script(c, 'Martin', 251, 370, 36, 'center', red)
      line(c, 152, 380, 354, 380, dim, 0.7)
      text(c, R[other].name, 252, 424, 23, ink, 'center')
    }
    if (rule0) button('confirm', '추론 기록', 306, 498, 145)
    else {
      text(c, '두 기록을 잇는 이름이 없다.', 51, 475, 17, red)
      button('retry', '다시 대조', 302, 501, 159)
    }
    return
  }
  if (!rule0 || s.review) {
    title(c, s.review ? '이미 기록한 추론' : '두 기록의 대조', 50, 112, 27)
    for (const [i, id] of [t, b].entries()) {
      let y = 170 + i * 105
      text(c, R[id].name, 53, y, 17, red)
      text(c, R[id].short, 53, y + 35, 17, ink)
      line(c, 51, y + 55, 460, y + 55, dim, 0.65)
    }
    if (!rule0) {
      c.save()
      c.font = '15.6px FolioKR,serif'
      const rows = ['']
      for (const word of compare(t, b).split(' ')) {
        const next = (rows.at(-1) + ' ' + word).trim()
        if (c.measureText(next).width > 404) rows.push(word)
        else rows[rows.length - 1] = next
      }
      c.restore()
      para(c, rows, 405, 15.6, 51, 25)
      button('retry', '다시 대조', 54, 494, 177, false)
      button('clear', '실 풀기', 339, 494, 118)
    } else {
      para(c, R[rule0.result].lines, 391, 17)
      button('follow', '추론으로 이동', 302, 501, 159)
    }
    return
  }
  title(c, rule0.question, 51, 111, 24)
  if (rule0.result === 'a') {
    diagram(c, s.sweep, true)
    action('sweep', 75, 138, 356, 205)
    if (s.sweep < 0.85) {
      const angle = (s.sweep * Math.PI) / 2
      const px = 186 + 174 * Math.cos(angle),
        py = 321 - 174 * Math.sin(angle)
      c.save()
      c.translate(px, py)
      c.rotate(-angle)
      c.strokeStyle = red
      c.lineWidth = 2
      c.stroke(new Path2D('M 0 -14 L 0 -36 M -6 -30 L 0 -36 L 6 -30'))
      c.restore()
      button('sweepAuto', '문 열어 보기', 176, 494, 157, false)
    } else {
      button('bounce', '떨어지며 튀었다', 50, 495, 186, false)
      button('confirm', '문이 안경을 밀었다', 247, 495, 212)
    }
  } else if (rule0.result === 'b') {
    timeline(c, s.decision, true, hot)
    para(c, ['“제가 식당에 있는 동안 문을 연 분은', '  로즈 아가씨뿐이에요.”'], 342, 18)
    action('time0', 44, 135, 147, 153)
    action('time1', 319, 135, 147, 153)
    if (s.decision === -1) {
      action('sequence', 165, 408, 179, 98)
      for (const sign of [-1, 1]) {
        c.save()
        c.translate(254, 454)
        c.scale(sign, 1)
        c.lineWidth = 1.65
        c.strokeStyle = red
        c.stroke(new Path2D('M 82 2 Q 116 2 126 -25 L 118 -19 M 126 -25 L 128 -15'))
        c.restore()
      }
      ellipse(c, 254, 453, 71, 40, hot === 'sequence' ? red : dim, 1.22, -0.06)
    } else {
      button('confirm', '순서 기록하기', 182, 511, 155)
    }
  } else {
    text(c, '로즈가 들어오기 전에 이미 안경은 바닥에 있었다.', 51, 161, 17, ink)
    script(c, 'Martin Vale', 54, 226, 33)
    text(c, '진술 선택', 453, 220, 16, red, 'right')
    line(c, 50, 237, 459, 237, dim, 0.7)
    for (const [i, t] of R.M.lines.entries()) {
      const y = 271 + 55 * i
      const key = 'quote' + i
      const active = hot === key, checked = s.decision === i
      action(key, 44, y - 31, 422, 52)
      if (active || checked) {
        const wash = c.createLinearGradient(44, 0, 466, 0)
        wash.addColorStop(0, '#80220000')
        wash.addColorStop(0.13, checked ? '#80220021' : '#80220014')
        wash.addColorStop(1, '#80220000')
        c.fillStyle = wash
        c.fillRect(44, y - 27, 422, 44)
      }
      choice(c, 61, y - 6, checked, active)
      text(c, t, 82, y, 17, checked || active ? red : ink)
      line(c, 81, y + 18, 459, y + 18, '#875b363e', 0.72)
      if (s.mark?.idx === i) swoop(c, s.mark.x, y + 9, s.mark.delta)
      else if (checked) swoop(c, 82, y + 9, [112, 157, 374][i])
    }
    if (!s.muted) button('voice', s.speaking ? '■   정지' : '▷   듣기', 52, 498, 137, false)
    if (s.decision !== -1) button('confirm', '이 말에 반박', 300, 498, 157)
  }
  if (s.note) note(s.note, rule0.result === 'b' ? 493 : 459)
}
function diagram(c, t, physical = false) {
  c.save()
  const x = 186,
    y = 321,
    a = t * Math.PI * 0.5,
    mid = 0.344,
    r = (174 * 0.905) / 1.121
  for (let j = 0; j <= 12; j++) line(c, 84, 137 + j * 16, 415, 137 + j * 16, '#75422d20', 0.75)
  for (let i = 0; i < 2; i++) {
    let base = i ? x + 175 : x - 85
    c.strokeStyle = weak
    c.lineWidth = 1.35
    c.strokeRect(base, y - 6, i ? 55 : 85, 12)
    for (let k = 0; k < (i ? 5 : 8); k++) line(c, base + k * 10, y + 6, base + 10 + k * 10, y - 6, weak, 0.45)
  }
  line(c, x, y, x + 176, y, dim, 0.8)
  function sweep(r0, u, v, col, w, dash = []) {
    c.setLineDash(dash)
    c.beginPath()
    c.arc(x, y, r0, -v, -u)
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke()
    c.setLineDash([])
  }
  sweep(174, 0, Math.PI / 2, dim, 1.1, [4, 4])
  sweep(r, mid, Math.PI / 2, blue, 4.7, [5, 4])
  sweep(r, 0, a, red, 2.2)
  if (!physical) {
    c.save()
    c.translate(x, y)
    c.rotate(-a)
    c.fillStyle = '#ad8355'
    c.fillRect(0, -5, 174, 10)
    c.strokeStyle = ink
    c.strokeRect(0, -5, 174, 10)
    line(c, 8, 2, 165, 2, '#f7daab', 1)
    line(c, r, -7, r, 7, red, 3)
    c.fillStyle = '#732819'
    c.beginPath()
    c.arc(163, 0, 8, 0, 7)
    c.fill()
    c.restore()
    ellipse(c, x, y, 4.5, 4.5, ink, 3)
    c.save()
    c.translate(x, y)
    c.rotate(-Math.max(a, mid) - 0.106)
    ellipse(c, r - 6, 0, 6, 6, ink, 1.75)
    ellipse(c, r + 9, 0, 6, 6, ink, 1.75)
    line(c, r, 0, r + 3, 0, ink, 2)
    line(c, r + 14, 0, r + 17, -16, ink, 1)
    line(c, r - 12, 0, r - 14, -16, ink, 1)
    c.restore()
  }
  text(c, '안경테', 408, 192, 14, blue, 'right')
  text(c, '황동판', 408, 223, 14, red, 'right')
  line(c, 329, 186, 350, 186, blue, 2)
  line(c, 329, 218, 350, 218, red, 2)
  script(c, 'Pivot', 155, 309, 20, 'right')
  if (t < 0.85) {
    const j = -0.6 - t * 0.6
    const xx = x + 174 * Math.cos(j),
      yy = y + 174 * Math.sin(j)
    line(c, xx, yy, xx + 14, yy + 6, red, 1.8)
    line(c, xx, yy, xx + 1, yy + 14, red, 1.8)
  }
  c.restore()
}
function timeline(c, n, physical = false, hot = '') {
  const points = [119, 255, 391]
  const y = 226
  line(c, 69, y, 451, y, weak, 1.3)
  line(c, 441, y - 5, 451, y, weak, 1.3)
  line(c, 441, y + 5, 451, y, weak, 1.3)
  for (let i = 0; i < 3; i++) {
    const x = points[i],
      isDoor = i === 1,
      on = (n === 0 && i === 0) || (n === 1 && i === 2)
    ellipse(c, x, y, 5, 5, on ? red : weak, on ? 4 : 1.4)
    if (isDoor) {
      line(c, x - 19, y - 14, x - 19, y - 52, ink, 2)
      line(c, x - 19, y - 52, x + 18, y - 52, ink, 2)
      line(c, x + 18, y - 52, x + 18, y - 14, ink, 2)
      line(c, x - 19, y - 14, x + 5, y - 8, ink, 2)
      line(c, x - 19, y - 52, x + 5, y - 57, ink, 2)
      line(c, x + 5, y - 57, x + 5, y - 8, ink, 2)
      ellipse(c, x - 1, y - 27, 2, 2, ink)
    } else if (physical) {
      c.setLineDash([3, 3])
      const active = hot === (i === 0 ? 'time0' : 'time1')
      ellipse(c, x, y - 36, 56, 31, active ? red : dim, active ? 1.9 : 1, -0.07)
      c.setLineDash([])
      if (!on) script(c, '?', x, y - 24, 30, 'center', weak)
      choice(c, x - 56, y + 33, on, active)
    } else if (on) {
      for (let j of [-1, 1]) {
        ellipse(c, x + j * 14, y - 35, 11, 11, red, 2)
        line(c, x + j * 25, y - 35, x + j * 30, y - 51, red, 1.4)
      }
      line(c, x - 3, y - 35, x + 3, y - 35, red, 1.7)
    } else script(c, '?', x, y - 20, 31, 'center')
    text(
      c,
      isDoor ? '로즈가 문을 열었다' : i ? '들어온 뒤' : '들어오기 전',
      x,
      y + 39,
      15,
      on ? red : weak,
      'center',
    )
  }
}
function proof(c, img, s, hot, action) {
  section(c, 'THE BLAKE AFFAIR', 'PROOF')
  title(c, '추론 기록', 51, 110)
  const x = 73
  const owner = !!s.lesson?.owner
  if (owner) {
    tack(c, x, 152, true)
    text(c, '금테 안경   ×   마틴 베일', 105, 151, 16, weak)
    text(c, '안경다리의 각인은 마틴의 이름이다.', 105, 183, 18, ink)
    line(c, 104, 198, 452, 198, dim, 0.7)
    action('profileM', 96, 128, 363, 74)
    if (hot === 'profileM') swoop(c, 107, 192, 248)
  }
  const gap = owner ? 114 : 135
  for (let i = 0; i < links.length; i++) {
    const q = links[i],
      key = 'inspect' + q.result,
      y = (owner ? 224 : 153) + gap * i,
      known = i < s.count
    if (i > 0) {
      if (known) cord(c, x, y - gap + 5, x, y)
      else line(c, x, y - gap + 5, x, y, dim, 0.8)
    }
    if (!known) {
      if (i === s.count) {
        ornament(c, x, y, 0.68)
        script(c, '?', 120, y + 12, 35, 'center', red)
        if (!q.ids.some((id) => s.missing(id))) text(c, q.question, 107, y + 45, 17, ink)
        line(c, 108, y + 63, 452, y + 63, dim, 0.7)
      } else {
        ellipse(c, x, y, 3, 3, dim, 1)
        line(c, 103, y + 24, 447, y + 24, '#a6744a42', 0.75)
      }
      continue
    }
    c.save()
    c.translate(104, y - 14)
    c.rotate([-0.026, 0.018, -0.02][i])
    scrap(c, img, 351, 101, 17 + i, hot === key, i === 1 ? '#ddd4ae' : '#fff1cd')
    ellipse(c, 25, 23, 13, 13, red, 1.3)
    label(c, R[q.result].no, 25, 29, 19, 'center', red, 0)
    text(c, R[q.ids[0]].name + '   ×   ' + R[q.ids[1]].name, 46, 27, 15, weak)
    line(c, 13, 41, 337, 41, dim, 0.7)
    text(c, R[q.result].short, 14, 72, 16, ink)
    if (hot === key) swoop(c, 14, 82, 274)
    c.restore()
    cord(c, x, y, 111, y + 1)
    tack(c, x, y, true)
    tack(c, 111, y + 1)
    action(key, 99, y - 21, 368, 114)
  }
  if (owner && s.lesson.guided) {
    strokeAction(c, '심문　I', 314, 566, 138, hot === 'callM')
    action('callM', 314, 566, 138, 38)
  }
  text(c, '‹   단서로', 44, 593, 16, red)
  action('board', 34, 570, 110, 36)
}
function statementSlip(c, img, who, y, first, second) {
  const rose = who === 'R'
  c.save()
  c.translate(97, y)
  c.rotate(rose ? 0.047 : -0.064)
  c.translate(-50, -57)
  scrap(c, img, 100, 117, rose ? 8 : 7)
  cameo(c, img, who, 5, 5, 90, 103)
  c.translate(50, 57)
  tack(c, 0, -51)
  c.restore()
  const name = rose ? 'Rose Blake' : 'Martin Vale'
  script(c, name, 161, y - 27, 28, 'left', ink)
  if (!first && !second) {
    line(c, 162, y + 13, 424, y + 13, dim, 0.8)
    return
  }
  const lines = rose
    ? first
      ? ['문을 열었을 때 아버지는 이미', '양탄자에 누워 계셨어요.']
      : ['뽑아 드리면 아버지가 다시 숨을', '쉬실 수 있을 줄 알았어요.']
    : first
      ? ['아가씨는 들어오자마자 곧장', '경에게 가서 가슴을 찔렀습니다.']
      : ['아가씨한테서 칼을 빼앗으려다', '떨어뜨렸습니다.']
  text(c, '“' + lines[0], 161, y + 5, 16.1, ink)
  text(c, lines[1] + '”', 161, y + 33, 16.1, ink)
}
export function ledger(c, img, template, s, hot, action, left) {
  start(c, template)
  footing(c, left ? 20 : 21)
  if (left) return proof(c, img, s, hot, action)
  {
    section(c, 'MEMORANDUM', '14  SEPT.')
    title(c, '두 사람의 말', 51, 108, 28)
    for (const [i, id] of ['M', 'R'].entries()) {
      const first = !s.heard || s.heard.has(id + '0'),
        second = !s.heard || s.heard.has(id + '1')
      const y = 195 + 146 * i
      statementSlip(c, img, id, y, first, second)
      if (s.heard) {
        const key = first || second ? 'jump' + id + (first ? 0 : 1) : 'profile' + id
        mark(c, key, action, 40, y - 61, 421, 121, hot === key)
      }
    }
    rule(c, 417)
    if (s.heard && s.count === links.length && !s.retract) {
      strokeAction(c, '결론 쓰기', 319, 488, 134, hot === 'conclusion')
      action('conclusion', 319, 488, 134, 38)
    }
    if (s.count) {
      text(c, s.retract ? '마지막 추론을 지울까?' : '↶  한 단계 취소', 53, 515, 16, weak)
      if (s.retract) {
        for (const [i, t] of ['지우기', '취소'].entries()) {
          text(c, t, 275 + i * 95, 515, 16, red)
          mark(c, i ? 'keep' : 'delete', action, 268 + i * 95, 486, 70, 40, hot === (i ? 'keep' : 'delete'))
        }
      } else mark(c, 'undo', action, 49, 487, 185, 38, hot === 'undo')
    }
  }
}
export function transcript(c, img, template, s, hot, action, left) {
  start(c, template)
  footing(c, left ? 22 : 23)
  const rows = witnesses
    .flatMap((w) => w.questions.map((q, i) => ({ w, q, id: w.id + i, i })))
    .filter((r) => s.heard.has(r.id))
  const selected = rows.find((row) => row.id === s.quote) || rows[0]
  if (left) {
    section(c, 'STATEMENTS', 'BLAKE HOUSE')
    title(c, '진술록', 50, 106)
    for (const [idx, w] of witnesses.entries()) {
      const y = 186 + idx * 134
      const recorded = rows.filter((row) => row.w === w)
      const current = selected?.w === w
      c.save()
      c.translate(50, y - 51)
      c.rotate(idx === 1 ? 0.045 : -0.048)
      scrap(c, img, 85, 103, idx + 2, current)
      cameo(c, img, w.id, 5, 5, 75, 88)
      tack(c, 61, 4, current)
      c.restore()
      text(c, w.title, 151, y - 30, 19, ink)
      if (!recorded.length) {
        mark(c, 'profile' + w.id, action, 45, y - 58, 407, 111, hot === 'profile' + w.id)
        script(c, w.en, 154, y + 17, 25)
      }
      for (const [j, row] of recorded.entries()) {
        const baseline = y + 3 + 32 * j,
          key = 'hear' + row.id
        const chosen = row === selected
        action(key, 40, j === 0 ? y - 58 : y + 9, 426, j === 0 ? 67 : 45)
        text(c, row.q, 151, baseline, 16.6, chosen ? red : ink)
        if (chosen || hot === key) {
          c.save()
          c.font = '16.6px FolioKR,serif'
          swoop(c, 151, baseline + 7, c.measureText(row.q).width)
          c.restore()
        }
      }

      if (idx < 2) line(c, 150, y + 66, 455, y + 66, dim, 0.7)
    }
    text(c, '복도로 가기   ›', 455, 550, 15, red, 'right')
    mark(c, 'hall', action, 323, 527, 137, 32, hot === 'hall')
  } else {
    section(c, 'INTERVIEW', '14  SEPT.')
    if (!selected) {
      seal(c, 251, 287, 'PRIVATE', 'WITNESS  RECORD', 62)
      return
    }
    const { w, i, id, q } = selected
    title(c, w.title, 52, 108)
    c.save()
    c.translate(116, 132)
    c.rotate(-0.052)
    scrap(c, img, 156, 194, 33, false, '#fff4d7')
    cameo(c, img, w.id, 7, 7, 142, 173)
    tack(c, 107, 5, true)
    c.restore()
    script(c, w.en, 449, 295, 27, 'right')
    text(c, q, 52, 359, 16.2, red)
    c.save()
    c.font = '17px FolioKR,serif'
    const lines = ['']
    for (const word of ('“' + w.lines[i] + '”').split(' ')) {
      const j = lines.length - 1,
        str = lines[j] + (lines[j] ? ' ' : '') + word
      if (c.measureText(str).width > 400) lines.push(word)
      else lines[j] = str
    }
    c.restore()
    para(c, lines, 397, 17, 52, 26)
    if (!s.muted) {
      strokeAction(c, s.speaking ? '■   정지' : '▷   듣기', 47, 502, 110, hot === 'play' + id, false)
      mark(c, 'play' + id, action, 48, 503, 137, 38, hot === 'play' + id)
    }
    if (i === 1 && w.id !== 'R') {
      strokeAction(c, '단서 보기', 307, 502, 140, hot === 'inspect' + w.id)
      mark(c, 'inspect' + w.id, action, 291, 503, 171, 38, hot === 'inspect' + w.id)
    }
  }
}
export function travel(c, img, template, data, left, hot, action) {
  start(c, template)
  footing(c, left ? 16 : 17)
  section(c, left ? 'MEMORANDA' : 'ON THE RAIL', left ? 'E. H.' : '17  OCT.  1894')
  title(c, left ? '여행 기록' : '객실에서', 51, 115)
  const entries = (left ? ['identity', 'ticket', 'letter'] : ['watch', 'clock', 'article']).filter((k) =>
    data.entries.has(k),
  )
  const subs = {
    identity: 'E. Hawthorne',
    ticket: 'Vesper Rail',
    letter: 'A. R.',
    watch: 'E. H.',
    clock: 'Carriage IV',
    article: 'The Vesper Gazette',
  }
  for (let i = 0; i < entries.length; i++) {
    const k = entries[i],
      y = 166 + i * 138
    const id = 'read' + k,
      on = id === hot,
      canRead = !!data.copy[k]
    if (canRead) mark(c, id, action, 46, y - 24, 416, 128, on)
    if (!on) line(c, 53, y + 104, 455, y + 104, dim, 0.63)
    c.save()
    c.translate(51, y - 12)
    c.rotate(i === 1 ? 0.05 : -0.07)
    scrap(c, img, 104, 96, i + 5, on)
    sketch(c, k, 52, 50, 0.8)
    tack(c, 72, 4, on)
    c.restore()
    title(c, data.ids[k], 171, y, 18)
    script(c, subs[k], 458, y, 18, 'right')
    const words = data.notes[k].split(' '),
      rows = ['']
    c.save()
    c.font = '15px FolioKR,serif'
    for (const word of words) {
      const last = rows.length - 1
      const str = rows[last] + (rows[last] ? ' ' : '') + word
      if (
        c.measureText(str).width >
        Math.min(
          293,
          Math.max(
            180,
            Math.ceil(
              c.measureText(data.notes[k]).width / Math.ceil(c.measureText(data.notes[k]).width / 293),
            ) + 33,
          ),
        )
      )
        rows.push(word)
      else rows[last] = str
    }
    c.restore()
    para(c, rows, y + 25, 15, 171, 21)
    if (canRead) text(c, '›', 455, y + 95, 25, red, 'right', 'Caslon')
  }
  if (!entries.length) {
    if (left) {
      script(c, 'This notebook belongs to', 250, 208, 29, 'center')
      script(c, 'E. Hawthorne', 249, 272, 60, 'center', ink)
      label(c, 'PRIVATE INQUIRIES   •   VEYRHOLT', 254, 306, 12, 'center', weak, 2.7)
      seal(c, 252, 397, 'PRIVATE', 'E.  HAWTHORNE', 50)
    } else {
      script(c, '17 October', 454, 161, 26, 'right')
      panorama(c, 52, 306, 398)
      script(c, 'Vesper Rail', 254, 401, 46, 'center')
      ornament(c, 250, 444)
    }
  } else if (entries.length === 1) {
    if (left) {
      script(c, 'E. Hawthorne', 258, 373, 44, 'center')
      seal(c, 254, 462, 'PRIVATE', 'VEYRHOLT', 41)
    } else {
      panorama(c, 54, 456, 396)
      script(c, 'From my window', 430, 532, 25, 'right')
    }
  } else if (entries.length === 2) {
    ornament(c, 252, 483, 0.93)
    script(c, left ? 'Veyrholt' : 'Vesper Rail', 252, 530, 30, 'center')
  }
}
