import { copy, ids, notes, el } from './ui'
import './notebook.css'

const engravings = {
  ticket: `<path d="M7 19H80V28Q70 33 80 38V47H7V38Q17 33 7 28Z M15 23H73V43H15Z M58 19V47 M18 30H52 M22 36H48" /><text x="59" y="38">4</text>`,
  letter: `<path d="M9 14H77V53H9Z M9 14L43 39 77 14 M9 53L34 33 M77 53L52 33 M13 11H79V50"/><circle cx="43" cy="37" r="6" fill="#743720"/>`,
  identity: `<path d="M10 11H78V54H10Z M14 15H74V50H14Z M25 40H64" /><text x="29" y="35">E. H.</text>`,
  watch: `<ellipse cx="23" cy="37" rx="10" ry="22"/><circle cx="54" cy="37" r="22"/><circle cx="54" cy="37" r="18"/><circle cx="54" cy="8" r="6"/><path d="M51 15V12H57V15 M42 30L54 37 66 30 M54 19V23 M54 51V55 M36 37H40 M68 37H72" />`,
  clock: `<circle cx="44" cy="33" r="29"/><circle cx="44" cy="33" r="25"/><path d="M30 25L44 33 60 26 M44 8V13 M44 53V58 M19 33H24 M64 33H69 M44 33L58 47"/><circle cx="44" cy="33" r="2"/>`,
  article: `<path d="M24 7H69V58H24Z M20 11V61H65 M29 18H64 M29 22H64 M29 26H64 M29 31H51V45H29Z M55 31H64 M55 35H64 M55 39H64 M55 43H64 M29 49H64 M29 53H64" /><path d="M29 13H64" stroke-width="3.5"/>`,
}
export function fieldNotes(entries: Set<string>, read: (name: string) => void, close: () => void) {
  const mount = el('book')
  const entry = (
    s: string,
  ) => `<section class="entry"><svg viewBox="0 0 88 66" aria-hidden="true">${engravings[s]}</svg>
 <div><strong>${ids[s]}</strong><p>${notes[s]}</p>${copy[s] ? '<button type="button" data-look="' + s + '">다시 읽기</button>' : ''}</div></section>`
  const leaf = (keys: string[], left: boolean) => {
    const body = keys
      .filter((s) => entries.has(s))
      .map(entry)
      .join('')
    return `<div class="folio"><div class="folio-head"><i>${left ? 'MEMORANDA' : 'OCT. 17, 1894'}</i>
 <h2>${left ? '여행 기록' : '객실에서'}</h2></div>${body || '<p class="yet">' + (left ? '표와 편지에 적힌 내용을 여기 옮겨 두자.' : '눈에 띄는 것이 있으면 적어 두자.') + '</p>'}
 <div class="folio-foot">${left ? '16' : '17'}</div></div>`
  }
  mount.className = 'notebook'
  mount.innerHTML = `<div class="binding">${leaf(['identity', 'ticket', 'letter'], true)}${leaf(['watch', 'clock', 'article'], false)}</div>
 <button id="close">수첩 덮기 <kbd>Esc</kbd></button>`
  mount
    .querySelectorAll<HTMLButtonElement>('[data-look]')
    .forEach((b) => (b.onclick = () => read(b.dataset.look!)))
  el('close').onclick = close
}
