import { bindBack } from '../../app/back'
import { stock, paint, ellipse, text, line, landscape, rng } from './materials'
import { sketch, panorama } from './journey'
import { folioAudio } from './sound'

const warm = '#392313',
  red = '#85271b',
  ochre = '#6e5032'
function stationery(img) {
  const c = paint(458, 544, 2.3)
  c.drawImage(img.letterpress, 0, 0, 458, 544)
  c.globalCompositeOperation = 'source-atop'
  const edge = c.createLinearGradient(0, 20, 416, 524)
  edge.addColorStop(0, '#461a1245')
  edge.addColorStop(0.39, '#f3dcc311')
  edge.addColorStop(0.83, '#3414052c')
  edge.addColorStop(1, '#35170a8c')
  c.fillStyle = edge
  c.fillRect(0, 0, 458, 544)
  c.globalCompositeOperation = 'multiply'
  c.globalAlpha = 0.68
  c.drawImage(img.paper, 113, 430, 1340, 1266, 0, 0, 458, 544)
  c.globalAlpha = 1
  c.globalCompositeOperation = 'destination-in'
  c.drawImage(img.letterpress, 0, 0, 458, 544)
  return c
}

function impress(paper, plate, study, help) {
  const { width: w, height: h } = paper.canvas
  const page = paper.getImageData(0, 0, w, h),
    stock = page.data
  const grain = stock.slice()
  const ink = plate.getImageData(0, 0, w, h).data
  const rand = rng(817),
    stride = 4 * w,
    scale = w / 458
  for (let y = 3; y < h - 3; y++) {
    const row = y * stride
    const fine = help && y > 145 * scale
    const title = y > 90 * scale && y < 145 * scale
    const picture = study && !help && y > 149 * scale && y < 285 * scale
    for (let x = 3; x < w - 3; x++) {
      const p = row + x * 4,
        i = p + 3
      const a = ink[i],
        l = ink[i - 4],
        r = ink[i + 4],
        t = ink[i - stride],
        b = ink[i + stride]
      if (!(a | l | r | t | b)) continue
      const near = (l + r + t + b) / 4
      const high =
        grain[p + 1] -
        (grain[p + 13] + grain[p - 11] + grain[p + 1 + 3 * stride] + grain[p + 1 - 3 * stride]) * 0.25
      const fibre = high * (title ? 0.022 : 0.014) + (rand() - 0.5) * 0.15
      const pressure = 0.042 * Math.sin(0.075 * x + 0.026 * y) + 0.033 * Math.cos(0.042 * x - 0.071 * y)
      const dry = Math.max(0, fibre + 0.035) ** 1.48
      const bleed = fine ? 0.19 : title ? 0.47 : 0.33
      const spread = (1 - bleed) * a + bleed * near + 0.18 * Math.max(0, near - a)
      const photo = picture && x < 340 * scale && x > 43 * scale
      let density = (fine ? 0.9 : photo ? 0.805 : 0.847) + pressure - fibre * 0.46 - dry
      if (photo) density += 0.05 * Math.sin(x * 1.78 + y * 0.56) * Math.cos(y * 1.78 - x * 0.56)
      const load = Math.min(1, (spread / 255) * Math.min(0.98, Math.max(0.18, density)))
      const donor = a ? p : l ? p - 4 : r ? p + 4 : t ? p - stride : p + stride
      for (let j = 0; j < 3; j++) stock[p + j] *= 1 - load * (1 - ink[donor + j] / 255)
    }
  }
  paper.putImageData(page, 0, 0)
  return paper.canvas
}
function entry(img, study, help, counts) {
  const paper = stationery(img),
    c = paint(458, 544, 2.3)
  text(c, 'V E S T I G E', 42, 67, 16, ochre, 'left', 'Caslon', 1.5)
  text(c, study ? '14  SEPT.  1894' : '17  OCT.  1894', 399, 67, 15, ochre, 'right', 'Caslon', 1.25)
  line(c, 42, 81, 402, 81, '#694733b0', 0.97)
  const heading = help ? '조작 안내' : study ? '문이 열린 동안' : '종착역까지'
  const press = rng(196)
  let left = 44
  for (const ch of heading) {
    if (ch === ' ') {
      left += 9
      continue
    }
    c.save()
    c.translate(left, 135 + (press() - 0.5) * 1.04)
    c.rotate((press() - 0.5) * 0.023)
    text(c, ch, 0, 0, 32, '#301e14')
    c.restore()
    left += 32
  }
  if (help) {
    const rows = study
      ? [
          ['W A S D', '서재 안에서 걷기'],
          ['클릭 · E', '조사하기 / 시간 재생·정지'],
          ['Q / 휠 · ← →', '시간 조사 / 시간 조절'],
          ['N', '수첩 · 진술록 · 보고서'],
          ['I', '복도에서 면담하기'],
          ['우클릭', '한 단계 뒤로 · 객실 복귀'],
        ]
      : [
          ['W A S D', '좌석에서 일어나 걷기'],
          ['Space', '자리로 돌아오기'],
          ['클릭', '물건을 들거나 열기'],
          ['F', '물건 뒤집기'],
          ['T   /   R', '번역 보기  /  크게 읽기'],
          ['N', '여행 기록 펼치기'],
        ]
    for (const [i, [key, label]] of rows.entries()) {
      const y = 187 + i * 43
      text(c, key, 45, y, 17, red, 'left', key === '우클릭' ? 'FolioKR' : 'Caslon')
      text(c, label, 147, y, 18, warm)
      line(c, 43, y + 16, 357, y + 16, '#71503c55', 0.76)
    }
    text(c, 'P   /   우클릭', 46, 468, 16, red, 'left')
    text(c, '안내 접기', 146, 468, 18, warm)
  } else {
    if (study) {
      c.save()
      c.translate(48, 161)
      c.rotate(-0.02)
      landscape(c, img.room, 0, 0, 285, 117, 1)
      c.restore()
      text(c, 'The Study', 320, 303, 26, ochre, 'right', 'Scriptorium')
    } else {
      panorama(c, 45, 251, 299)
      text(c, 'Vesper Rail', 328, 301, 26, ochre, 'right', 'Scriptorium')
    }
    const a = study ? '들은 진술' : '수첩에 적은 물건',
      b = study ? '완성한 추론' : '기록한 문서'
    const list = study
      ? [
          [a, counts.statements, 6],
          [b, counts.inferences, 3],
        ]
      : [
          [a, counts.items, 6],
          [b, counts.pages, 4],
        ]
    line(c, 53, 315, 377, 315, '#91664c78', 1)
    for (const [i, [title, k, total]] of list.entries()) {
      const y = 348 + 46 * i
      text(c, title, 53, y, 18, '#211610')
      text(c, k + '   /   ' + total, 365, y, 19, red, 'right', 'Caslon', 1.1)
      line(c, 53, y + 14, 377, y + 14, '#835c3e70', 0.83)
    }
    sketch(c, study ? 'watch' : 'ticket', 105, 458, 0.81)
    c.save()
    c.translate(391, 469)
    c.rotate(-0.056)
    text(c, 'E. Hawthorne', 0, 0, 38, '#442719', 'right', 'Scriptorium')
    c.restore()
  }
  return impress(paper, c, study, help)
}
function dial() {
  const c = paint(872, 872, 1.55)
  c.translate(436, 436)
  const g = c.createLinearGradient(-60, -325, 180, 378)
  ;['#735330', '#eed2a0', '#ab8656', '#775631', '#d0b27d', '#8e6335'].forEach((s, i) =>
    g.addColorStop(i / 5, s),
  )
  for (const r of [117, 124, 132, 152, 367, 371, 396, 407])
    ellipse(c, 0, 0, r, r, g, r === 407 || r === 132 ? 1.5 : 0.78)
  for (let j = 0; j < 240; j++) {
    line(c, 0, 395, 0, j % 20 === 0 ? 372 : j % 5 ? 389 : 382, g, j % 5 ? 0.89 : 1.9)
    if (j % 20 === 0) {
      ellipse(c, 0, 402, 4, 4, g, 1.4)
      ellipse(c, 0, 402, 6, 6, g, 0.89)
      line(c, -9, 402, 0, 417, g, 1)
      line(c, 9, 402, 0, 417, g, 1)
    }
    if (j % 5 === 0) line(c, 0, 149, 0, 133, g, 1.12)
    c.rotate(Math.PI / 120)
  }
  const fill = c.createRadialGradient(-66, -30, 0, 0, 0, 127)
  fill.addColorStop(0, '#6a5840')
  fill.addColorStop(1, '#201b15')
  c.fillStyle = fill
  c.beginPath()
  c.arc(0, 0, 121, 0, 2 * Math.PI)
  c.fill()
  for (let i = 0; i < 30; i++) {
    ellipse(c, 0, 68, 16, 46, '#b99663b0', 1)
    ellipse(c, 0, 67, 10, 37, '#856645cc', 0.88)
    ellipse(c, 0, 96, 3, 3, g, 0.7)
    c.rotate(Math.PI / 15)
  }
  for (const r of [37, 47, 57, 62, 109, 115]) ellipse(c, 0, 0, r, r, g, 0.97)
  return c.canvas
}
function hand() {
  const c = paint(275, 62, 2)
  c.translate(62, 31)
  const g = c.createLinearGradient(0, -12, 0, 12)
  ;['#613513', '#d8bb79', '#ffebbe', '#895525', '#351d10'].forEach((s, i) => g.addColorStop(i / 4, s))
  c.fillStyle = g
  c.strokeStyle = '#3a1d0b'
  c.lineWidth = 0.91
  const needle = new Path2D(
    'M-50 0L-32 -6L-13 -3L88 -2Q115 -16 130 -2L171 -2L166 -10L206 0L166 10L171 2L130 2Q115 16 88 2L-13 3L-32 6Z M95 0Q110 -8 124 0Q110 8 95 0Z',
  )
  c.fill(needle, 'evenodd')
  c.stroke(needle)
  for (let sign of [1, -1]) {
    c.save()
    c.scale(1, sign)
    const detail = new Path2D(
      'M13 4Q24 19 42 7C55 -2 66 7 58 11C50 14 48 4 56 6C50 7 55 12 58 9C62 1 46 5 42 10Q23 23 13 4 M20 6Q37 9 39 1Q36 11 20 6',
    )
    c.fill(detail)
    c.restore()
  }
  c.fillStyle = '#4a210e'
  c.beginPath()
  c.arc(0, 0, 20, 0, 2 * Math.PI)
  c.fill()
  for (const r of [12, 17, 19]) ellipse(c, 0, 0, r, r, g, 2.5)
  const ruby = c.createRadialGradient(-3, -5, 1, 0, 0, 12)
  ruby.addColorStop(0, '#fff3cb')
  ruby.addColorStop(0.19, '#b53526')
  ruby.addColorStop(0.84, '#530d07')
  ruby.addColorStop(1, '#9b3926')
  c.fillStyle = ruby
  c.beginPath()
  c.arc(0, 0, 11, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#6e1c0e'
  c.fill(new Path2D('M149 0L173 -1.5L173 -7L200 0L173 7L173 1.5Z'))
  return c.canvas
}
const css = `
:host{all:initial;position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;overflow:hidden;background:radial-gradient(ellipse at 29% 49%,#1008034d,#0d0a07db 63%,#050403eb);backdrop-filter:blur(4px) saturate(.52);color:#f3e3c3;user-select:none;animation:veil .2s both;cursor:default}
main{position:relative;width:min(99vw,161vh);aspect-ratio:10/6;font: min(2.4vw,3.91vh) FolioKR,serif;animation:arrive .43s cubic-bezier(.18,.76,.33,1) both}
canvas{position:absolute;width:100%;height:auto;display:block;pointer-events:none}
.dial{width:87.2%;left:2.4%;top:50%;translate:0 -50%;filter:drop-shadow(1px 1px 3px #080300)}
#sheet canvas{height:100%}#sheet{position:absolute;inset:4.67% auto auto 6.7%;width:42.2%;aspect-ratio:422/544;transform:rotate(-6.5deg);filter:drop-shadow(.1em .12em .14em #020101cc) drop-shadow(.46em .75em .68em #080403ab)}
.pointer{width:27.5%;left:39.8%;top:50%;translate:0 -50%;transform-origin:22.545% 50%;transition:transform .32s cubic-bezier(.21,.72,.3,1.15);filter:drop-shadow(.09em .16em .09em #0d0602c9) drop-shadow(.18em .33em .26em #26100884)}
nav button{position:absolute;transform:translateY(-50%) rotate(var(--incline));font:inherit;border:0;padding:.6em .05em;background:transparent;cursor:pointer;color:#d0c2aa;letter-spacing:.05em;text-shadow:0 1px 4px #040300;white-space:nowrap;transition:color .24s,translate .24s}
nav button:focus-visible{outline:0}
nav button.current{color:#ffd799;translate:.2em 0}
nav button.current:after{content:'';position:absolute;display:block;bottom:.3em;left:0;width:102%;height:1px;background:linear-gradient(90deg,#c77d41,#dcb978,transparent)}
footer{position:absolute;right:3.6%;left:3.6%;text-align:right;bottom:1.4%;font:clamp(12px,1.62vh,21px) FolioKR,serif;color:#d3c4ac;letter-spacing:.08em}
@keyframes veil{from{opacity:0}}
@keyframes arrive{from{translate:0 4%;opacity:0}}
@media(max-aspect-ratio:4/5){
 main{width:min(132vw,79vh);translate:3.5vw -2vh;font-size:min(3.8vw,2.56vh)}
 #sheet{width:51%;aspect-ratio:458/544;top:-45%;left:21%;rotate:5deg;transform-origin:50% 100%}
 .dial{top:86%;left:-14%}.pointer{top:86%;left:23.4%}
 nav{position:absolute;inset:36% 0 -36% -16.4%;width:100%}
}
@media(prefers-reduced-motion:reduce){*, :host{animation:none;transition:none!important}}`

export function intermission({ study, counts, muted, toggle, finish }) {
  const host = document.createElement('div')
  host.dataset.vestigePause = ''
  host.setAttribute('role', 'dialog')
  host.setAttribute('aria-label', '일시정지')
  host.setAttribute('aria-modal', 'true')
  const shadow = host.attachShadow({ mode: 'open' })
  shadow.innerHTML =
    '<style>' +
    css +
    '</style><main><div id="sheet"></div><nav></nav></main><footer></footer>'
  const main = shadow.querySelector('main'),
    nav = shadow.querySelector('nav'),
    sheet = shadow.querySelector('#sheet')
  const clock = dial(),
    needle = hand()
  clock.className = 'dial'
  needle.className = 'pointer'
  main.prepend(clock)
  main.append(needle)
  const effects = folioAudio(muted, () => {})
  const events = new AbortController()
  let closed = false,
    help = false,
    current = 0,
    images
  const labels = ['계속하기', study ? '사건 수첩' : '여행 기록', '조작 안내', muted ? '소리 켜기' : '소리 끄기']
  const angles = [-36, -12, 12, 36]
  const sheets = []
  function draw() {
    if (images) sheet.replaceChildren((sheets[+help] ??= entry(images, study, help, counts)))
    shadow.querySelector('footer').textContent = help
      ? '성곡 세리프 © 국민대학교 · CC BY-ND　 /　 클래식체 © 국립박물관문화재단'
      : ''
    nav.children[2].textContent = help ? '안내 접기' : '조작 안내'
  }
  function exit(book = false) {
    if (closed) return
    closed = true
    events.abort()
    effects.dispose()
    host.remove()
    finish(book)
  }
  function change(i) {
    if (i !== current) effects.foley('tick')
    current = i
    needle.style.transform = 'rotate(' + angles[i] + 'deg)'
    for (let j = 0; j < 4; j++) nav.children[j].classList.toggle('current', i === j)
  }
  function activate(i) {
    if (i === 0 || i === 1) return exit(i === 1)
    if (i === 2) {
      help = !help
      draw()
      effects.foley('turn')
    }
    if (i === 3) {
      muted = toggle()
      effects.mute(muted)
      effects.foley('pin')
      nav.children[i].textContent = muted ? '소리 켜기' : '소리 끄기'
    }
  }
  for (const [i, a] of angles.entries()) {
    const b = document.createElement('button')
    b.textContent = labels[i]
    const angle = (a * Math.PI) / 180
    b.style.left = 46 + 21.9 * Math.cos(angle) + '%'
    b.style.top = 50 + 36.5 * Math.sin(angle) + '%'
    b.style.setProperty('--incline', a * 0.36 + 'deg')
    b.onpointerenter = b.onfocus = () => change(i)
    b.onclick = () => activate(i)
    nav.append(b)
  }
  change(0)
  const back = () => {
    if (help) activate(2)
    else exit()
  }
  bindBack(host, back)
  window.addEventListener(
    'keydown',
    (e) => {
      e.stopImmediatePropagation()
      if (e.metaKey || e.altKey || e.ctrlKey) return
      e.preventDefault()
      if (e.repeat) return
      const k = e.code
      if (k === 'Escape' || k === 'Backspace' || k === 'KeyP') back()
      else if (k === 'KeyM') activate(3)
      else if (k === 'F1') activate(2)
      else if (k === 'KeyN') activate(1)
      else if (k === 'Space' || k === 'Enter') activate(current)
      else if (k === 'Tab' || k.startsWith('Arrow'))
        nav.children[(current + (e.shiftKey || ['ArrowLeft', 'ArrowUp'].includes(k) ? 3 : 1)) % 4].focus()
    },
    { signal: events.signal, capture: true },
  )
  document.body.append(host)
  effects.foley('rustle')
  stock()
    .then((v) => {
      if (!closed) {
        images = v
        draw()
      }
    })
    .catch(() => {
      sheet.textContent = '일시정지'
    })
  return exit
}
