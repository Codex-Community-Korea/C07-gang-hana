import { records } from '../../cases/blake/case'
const css = `
:host{all:initial;position:fixed;inset:0;display:block;background:#0d0907;color:#f5ddba;z-index:2147483645;isolation:isolate;user-select:none;touch-action:none;font:15px FolioKR,serif}
[hidden]{display:none!important}
canvas,.shading{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none}
canvas{opacity:0;transition:opacity .24s}
.shading{pointer-events:none;background:radial-gradient(ellipse 57% 74% at 49% 46%,transparent 33%,#3715020c 65%,#18090038 84%,#09030099 108%,#030201ee 131%),linear-gradient(116deg,#19070077 2%,transparent 28%,transparent 66%,#210b005c),linear-gradient(0deg,#060301bb,transparent 9%)}
nav,button{font:inherit;color:inherit}
nav{position:absolute;inset:auto 0 0;height:7%;min-height:34px;display:flex;align-items:center;justify-content:center;gap:clamp(12px,2vw,40px);text-shadow:0 1px 4px #120703;opacity:0;transition:opacity .35s;background:linear-gradient(transparent,#110a06bd);font-size:clamp(12px,1.49vh,19px)}
button{cursor:pointer;background:none;border:none;padding:6px 2px;letter-spacing:.015em;white-space:nowrap;text-shadow:inherit}
button:hover,button:focus-visible{color:white;text-shadow:0 0 9px #ffce80}
kbd{display:inline-block;line-height:1.4;min-width:1.38em;text-align:center;border:1px solid #ebc69088;margin:0 .47em 0 0;box-shadow:0 1px 3px #110503;border-radius:3px;font:92% Caslon,serif;padding:.03em .17em}
section{position:absolute;top:2.3%;left:50%;transform:translateX(-50%);font-size:clamp(12px,1.66vh,19px);text-shadow:0 1px 5px #150700;white-space:nowrap;letter-spacing:.045em;color:#f9e2b8;transition:opacity .3s}
i{font-style:normal;color:#dba66b;margin:0 13px}
aside{position:absolute;inset:0;display:grid;place-items:center;font-family:Caslon,serif;letter-spacing:.38em}
@media(max-width:720px){nav{gap:clamp(2px,1.45vw,9px);flex-wrap:wrap;align-content:center;font-size:12px}kbd,i{display:none}#back{display:none}section{font-size:12px;white-space:normal;width:90%;text-align:center}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`
export function mount(options) {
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
    '</style><canvas tabindex="0" aria-label="호손의 수첩"></canvas><div class="shading"></div><aside>VESTIGE</aside><section aria-live="polite"></section><nav hidden><button id="back"><kbd>Esc</kbd>취소</button><button id="flip"><kbd>→</kbd>추론 기록</button><button id="lens"><kbd>Shift</kbd>돋보기</button><button id="transcript" hidden><kbd>T</kbd>진술록</button><button id="hall" hidden><kbd>I</kbd>복도 면담</button><button id="report" hidden><kbd>V</kbd>물증과 결론</button><button id="zoom"><kbd>Z</kbd>확대</button><button id="close"><kbd>N</kbd>수첩 덮기</button></nav>'
  const get = (n) => root.querySelector(n)
  const canvas = get('canvas'),
    bar = get('nav'),
    signal = get('section'),
    shade = get('.shading'),
    help = get('aside')
  document.body.append(box)
  let previous = document.activeElement
  canvas.focus({ preventScroll: true })
  let shown = false,
    magnified = false
  return {
    canvas,
    bar,
    signal,
    shade,
    help,
    status(s, id, narrow, focus, zoom, anchor = '') {
      if (zoom !== undefined) magnified = zoom > 1
      const busy = s?.selected
      let msg = ''
      if (!s) msg = '여행 기록'
      else if (records[anchor])
        msg =
          records[anchor].name +
          '　 · 　' +
          (records[id] && id !== anchor ? records[id].name + '에 실 걸기' : '대조할 기록 위에 놓기')
      else if (id === 'corner') msg = s.page ? '오른쪽으로 넘겨 단서 보기' : '왼쪽으로 넘겨 추론 보기'
      else if (s.missing(id))
        msg = records[id].name + '　 · 　' + (id === 'M' || id === 'B' ? '복도에서 면담' : '현장에서 되감기')
      else if (!s.page && !busy && (s.missing('G') || s.missing('D')))
        msg = '안경과 문을 되감아 두 흔적을 모은다.'
      else if (!s.page && !busy && (s.missing('M') || s.missing('B')))
        msg = '마틴과 집사의 사진을 눌러 복도에서 만난다.'
      else if (s.page === 2) msg = '질문을 고르면 들었던 답을 확인할 수 있다.'
      else if (s.page)
        msg = s.count ? '기록을 누르면 근거를 다시 살펴볼 수 있다.' : '단서 두 개를 연결해 추론을 남긴다.'
      else if (s.target) msg = records[s.selected].name + '　 × 　' + records[s.target].name
      else if (busy)
        msg =
          records[busy].name +
          '　 · 　' +
          (records[id] && id !== busy ? records[id].name + '에 연결' : '대조할 기록을 선택')
      else if (s.count === 3) msg = '진술의 모순을 찾았다.　V로 물증을 대조하자.'
      else if (id && records[id]) msg = records[id].label + '　 · 　클릭하거나 실을 끌어 연결'
      else
        msg = s.count
          ? '추론에 실을 걸어 다른 기록과 대조할 수 있다.'
          : '사진 두 장을 차례로 누르거나 실을 끌어 연결'
      if (signal.textContent !== msg) signal.textContent = msg
      signal.style.opacity = shown ? '1' : '0'
      get('#back').hidden = !busy && !s?.page
      get('#flip').hidden = !s
      get('#transcript').hidden = !s?.heard || s.page === 2
      get('#flip').innerHTML = s?.page ? '<kbd>←</kbd>단서로' : '<kbd>→</kbd>추론 기록'
      get('#zoom').innerHTML =
        '<kbd>Z</kbd>' + (narrow ? (focus ? '왼쪽 면' : '오른쪽 면') : magnified ? '원래 크기' : '확대')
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
      get('#lens').innerHTML = '<kbd>Shift</kbd>' + (held ? '돋보기 놓기' : '돋보기')
      if (held) signal.textContent = '마우스로 살펴보기　 · 　휠로 배율 조절'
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
      shown = false
      magnified = false
      bar.hidden = true
      bar.style.opacity = 0
      signal.hidden = false
      signal.style.opacity = 0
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
      shown = true
      bar.hidden = false
      requestAnimationFrame(() => {
        bar.style.opacity = 1
        signal.style.opacity = 1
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
