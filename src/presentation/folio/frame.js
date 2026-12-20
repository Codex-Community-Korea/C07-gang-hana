const tools = [
  ['back', '우클릭', '취소', 'M 10 8 L 4 14 L 10 20 M 4 14 H 17 C 28 14 28 26 17 26 H 12'],
  ['flip', '→', '추론 기록', 'M 4 7 Q 10 4 16 9 Q 22 4 28 7 V 25 Q 22 22 16 27 Q 10 22 4 25 Z M 16 9 V 27'],
  [
    'transcript',
    'T',
    '진술록',
    'M 5 25 Q 11 23 11 17 H 6 Q 3 5 15 7 V 14 Q 15 25 5 25 M 18 25 Q 24 23 24 17 H 19 Q 16 5 28 7 V 14 Q 28 25 18 25',
  ],
  [
    'report',
    'V',
    '최종 보고서',
    'M 7 27 L 11 16 L 24 3 L 29 8 L 16 21 Z M 7 27 L 14 19 M 18 9 L 23 14 M 16 27 H 28',
  ],
  [
    'hall',
    'I',
    '복도 면담',
    'M 8 26 V 11 A 8 8 0 0 1 24 11 V 26 M 5 27 H 27 M 12 27 V 11 A 4 4 0 0 1 20 11 V 27 M 17 18 H 18',
  ],
  [
    'lens',
    'Shift',
    '돋보기',
    'M 19 19 L 28 28 L 26 30 L 17 21 M 22 13 A 9 9 0 1 1 4 13 A 9 9 0 1 1 22 13 M 8 13 Q 8 9 12 8',
  ],
  ['zoom', 'Z', '확대', 'M 5 12 V 5 H 12 M 20 5 H 27 V 12 M 27 20 V 27 H 20 M 12 27 H 5 V 20'],
  [
    'close',
    'N',
    '수첩 덮기',
    'M 7 7 L 25 25 M 7 25 L 25 7 M 16 2 L 18 4 L 16 6 L 14 4 Z M 16 26 L 18 28 L 16 30 L 14 28 Z',
  ],
]
const css = `
:host{all:initial;position:fixed;inset:0;display:block;background:#0d0907;color:#f5ddba;z-index:2147483645;isolation:isolate;user-select:none;touch-action:none;font:15px FolioKR,serif}
[hidden]{display:none!important}
canvas,.shading{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none}
canvas{opacity:0;transition:opacity .24s}
.shading{pointer-events:none;background:radial-gradient(ellipse 57% 74% at 49% 46%,transparent 33%,#3715020c 65%,#18090038 84%,#09030099 108%,#030201ee 131%),linear-gradient(116deg,#19070077 2%,transparent 28%,transparent 66%,#210b005c),linear-gradient(0deg,#060301bb,transparent 9%)}
nav{position:absolute;inset:auto 0 0;height:7%;min-height:34px;display:flex;align-items:center;justify-content:center;gap:clamp(3px,1.3vw,24px);opacity:0;transition:opacity .35s;background:linear-gradient(transparent,#110a06bd)}
button{cursor:pointer;position:relative;background:none;border:none;color:#edd1a1;width:clamp(33px,5.2vh,56px);height:100%;padding:0}
svg{width:72%;height:72%;filter:drop-shadow(1px 2px 2px #0e0904);transition:transform .16s}
button:hover,button:focus-visible,button[aria-pressed=true]{color:#fff3c5}
button:hover svg,button:focus-visible svg{transform:translateY(-2px);filter:drop-shadow(0 0 5px #d7954f)}
button:is(:hover,:focus-visible)::after{content:attr(aria-label);white-space:nowrap;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);font:15px FolioKR,serif;padding:6px 14px;background:#25150ee8;color:#fff1ca}
.guide{position:absolute;z-index:4;pointer-events:none;translate:-50% -50%;width:clamp(70px,12vh,148px);aspect-ratio:2.05;border:2px solid #ffd989;border-radius:50%;box-shadow:0 0 4px #652306,inset 0 0 6px #773805;animation:guide 1.45s ease-in-out infinite alternate}
.guide.card{aspect-ratio:.84;rotate:-5deg}
.guide::before{content:"";position:absolute;left:50%;top:-1.45em;width:.68em;height:.68em;background:#ffd989;rotate:45deg;box-shadow:0 0 6px #501c04}
.guide::after{content:"";position:absolute;inset:-4px 1px;border:1px solid #882d16;rotate:-4deg;border-radius:50%}
@keyframes guide{from{scale:1.08;opacity:.78}
to{scale:1;opacity:1}
}
@media(prefers-reduced-motion:reduce){.guide{animation:none}
}
section{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
aside{position:absolute;inset:0;display:grid;place-items:center;font-family:Caslon,serif;letter-spacing:.38em}
@media(max-width:720px){nav{gap:0}button:first-child::after{transform:translateX(-20%)}button:last-child::after{transform:translateX(-85%)}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`
export function mount(options, detached = false) {
  const box = document.createElement('div')
  box.setAttribute('role', 'dialog')
  box.setAttribute('aria-label', '탐정 수첩')
  box.setAttribute('aria-modal', 'true')
  box.dataset.vestigeFolio = ''
  box.style.cursor = 'default'
  const root = box.attachShadow({ mode: 'open' })
  root.innerHTML =
    '<style>' +
    css +
    '</style><i class="guide" hidden></i><canvas tabindex="0" aria-label="호손의 수첩"></canvas><div class="shading"></div><aside>VESTIGE</aside><section aria-live="polite"></section><nav hidden></nav>'
  root.querySelector('nav').innerHTML = tools
    .map(
      ([id, key, name, d]) =>
        `<button id="${id}" aria-label="${name}　${key}"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg></button>`,
    )
    .join('')
  const get = (n) => root.querySelector(n)
  const canvas = get('canvas'),
    bar = get('nav'),
    signal = get('section'),
    shade = get('.shading'),
    help = get('aside')
  let previous = document.activeElement
  if (!detached) {
    document.body.append(box)
    canvas.focus({ preventScroll: true })
  }
  const guide = get('.guide')
  let magnified = false
  return {
    canvas,
    bar,
    signal,
    shade,
    help,
    guide(point, card) {
      guide.hidden = !point
      if (!point) return
      guide.classList.toggle('card', card)
      guide.style.left = point[0] + 'px'
      guide.style.top = point[1] + 'px'
    },
    status(s, narrow, focus, zoom) {
      if (zoom !== undefined) magnified = zoom > 1
      const busy = s?.selected
      const feedback = s?.page === 3 ? options.report.error : s?.note || ''
      if (signal.textContent !== feedback) signal.textContent = feedback
      get('#back').hidden = !busy && !s?.page
      get('#flip').hidden = !s
      get('#transcript').hidden = !s?.heard || s.page === 2
      get('#report').hidden = !options.report || s?.page === 3
      get('#flip').setAttribute('aria-label', s?.page ? '단서　←' : '추론 기록　→')
      get('#zoom').setAttribute(
        'aria-label',
        (narrow ? (focus ? '왼쪽 면' : '오른쪽 면') : magnified ? '원래 크기' : '확대') + '　Z',
      )
    },
    link(close, zoom, flip, back, lens, hall, transcript) {
      get('#report').hidden = !options.report
      get('#report').onclick = options.report ? () => options.openReport?.() : null
      get('#transcript').onclick = transcript
      get('#hall').hidden = !hall
      get('#hall').onclick = hall
      get('#lens').onclick = lens
      get('#back').onclick = back
      get('#zoom').onclick = zoom
      get('#flip').onclick = flip
      get('#close').onclick = close
    },
    glass(held) {
      get('#lens').setAttribute('aria-pressed', String(held))
      get('#lens').setAttribute('aria-label', (held ? '돋보기 놓기' : '돋보기') + '　Shift')
    },
    lift(away) {
      box.style.transition = 'opacity .24s,transform .32s ease'
      box.style.transform = away ? 'translateY(16%)' : 'none'
      box.style.opacity = away ? '0' : '1'
      box.style.pointerEvents = away ? 'none' : 'auto'
      if (!away) canvas.focus()
    },
    revive() {
      previous = document.activeElement
      magnified = false
      bar.hidden = true
      bar.style.opacity = 0
      signal.hidden = false
      box.style.transition = 'none'
      box.style.opacity = 1
      canvas.style.cursor = 'default'
      document.body.append(box)
      canvas.focus({ preventScroll: true })
      this.glass(false)
    },
    ready() {
      canvas.style.opacity = 1
      help.hidden = true
    },
    show() {
      bar.hidden = false
      requestAnimationFrame(() => {
        bar.style.opacity = 1
      })
    },
    fade(t) {
      box.style.opacity = Math.min(1, t * 4)
    },
    remove() {
      box.remove()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    },
  }
}
