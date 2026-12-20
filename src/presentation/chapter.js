import fibre from './folio/assets/letterpress.webp?inline'
import room from './folio/assets/folio-room.webp?inline'
import { rng } from './folio/materials'
import './chapter.css'

function wash() {
  const random = rng(153)
  const mask = document.createElement('canvas')
  mask.width = 640
  mask.height = 460
  const c = mask.getContext('2d')
  c.translate(320, 230)
  c.scale(1.34, 1)
  const gradient = c.createRadialGradient(0, 0, 38, 0, 0, 206)
  gradient.addColorStop(0, '#000')
  gradient.addColorStop(0.75, '#000d')
  gradient.addColorStop(1, '#0000')
  c.fillStyle = gradient
  c.fillRect(-240, -230, 480, 460)
  for (let i = 0; i < 410; i++) {
    const a = random() * Math.PI * 2,
      r = 149 + random() * 46 + 14 * Math.sin(7 * a)
    c.save()
    c.rotate(a)
    c.globalAlpha = 0.08 + random() * 0.22
    c.fillStyle = '#000'
    c.beginPath()
    c.ellipse(r - 50, 0, 30 + random() * 49, random() ** 3 * 24 + 1, random() * 0.25, 0, Math.PI * 2)
    c.fill()
    if (i % 4 === 0) {
      c.beginPath()
      c.arc(r + 18, 0, random() ** 4 * 6 + 0.7, 0, Math.PI * 2)
      c.fill()
    }
    c.restore()
  }
  return 'url(' + mask.toDataURL() + ')'
}

export function chapter(game) {
  game.style.setProperty('--stock', 'url(' + fibre + ')')
  const end = game.querySelector('#end')
  end.innerHTML = `
    <div class="case-leaf">
      <div class="case-plate">
        <div class="imprint" aria-hidden="true"></div>
        <span class="case-index">사건 기록</span>
        <time datetime="1894-09-14">1894년 9월 14일</time>
        <h2>블레이크 사건</h2>
        <i aria-hidden="true">The Blake Affair</i>
      </div>
    </div>
    <nav>
      <button id="enterStudy" aria-keyshortcuts="Enter">현장 조사<kbd>Enter</kbd></button>
      <button id="return" aria-keyshortcuts="Backspace">객실로<kbd>우클릭</kbd></button>
    </nav>
    <div class="shutter" aria-hidden="true"><i></i><i></i></div>`
  end.style.setProperty('--room', 'url(' + room + ')')
  const prepare = () => end.style.setProperty('--wash', wash())
  if ('requestIdleCallback' in window) requestIdleCallback(prepare, { timeout: 4000 })
  else setTimeout(prepare, 0)
}
