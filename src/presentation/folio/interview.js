import * as T from 'three'
import { witnesses } from '../../cases/blake/witnesses.js'
import { speech, painted } from './materials'

import css from './parlour.css?inline'
import { stock } from './materials'
import { folioAudio } from './sound'
import { cabinet, stamped, exhibit, choiceInk } from './engraving'
import { presentGlasses } from './exhibit'

const glyphs = {
  leave: 'M6 6L18 18M6 18L18 6',
  list: 'M12 19c0-5 2-6 5-6s5 1 5 6M20 8a3 3 0 1 0-6 0 3 3 0 1 0 6 0M2 19c0-5 2-6 5-6s5 1 5 6M10 8a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  log: 'M12 6C8 3 6 4 2 4v14q5-1 10 2 5-3 10-2V4q-6-1-10 2V20M16 5v6l1.6-1.8L19 11V4',
  locked: 'M6 10H18V21H6ZM8 10V7a4 4 0 1 1 8 0v3M12 14V17',
  heard: 'M3 17L5 12 16 1 20 5 9 16 3 17 6 14M5 12L9 16M3 21H21',
  glass:
    'M1 14a4.5 4.5 0 1 1 9 0 4.5 4.5 0 1 1-9 0M14 14a4.5 4.5 0 1 1 9 0 4.5 4.5 0 1 1-9 0M10 14q2-3 4 0M1 14 5 5Q6 3 7 5M23 14 19 5Q18 3 17 5',
  speak: 'M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
  pause: 'M8 6V18M16 6V18',
}
const icon = (id) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + glyphs[id] + '"/></svg>'
const command = (id, title) =>
  '<button id="' +
  id +
  '" aria-label="' +
  title +
  '">' +
  '<kbd>' +
  title.split('　')[1] +
  '</kbd><span>' +
  title.split('　')[0] +
  '</span></button>'
const greetings = {
  M: '탐정님, 제가 본 걸 그대로 말씀드리겠습니다.',
  R: '다들 제가 한 짓이라고 하겠죠. 하지만 제 얘기도 들어 주세요.',
  B: '그날 저녁엔 줄곧 식당에 있었습니다. 무엇이 궁금하신지요?',
}
const keyPhrases = [
  '양탄자에 누워',
  '손잡이만',
  '가슴을 찔렀습니다',
  '칼을 빼앗으려다',
  '칼을 쥐고',
  '로즈 아가씨뿐이에요',
]
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function entrance(el, from, ms = 280, delay = 0) {
  if (!reduce())
    el.animate(
      [
        { opacity: 0, translate: from },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: ms, delay, fill: 'backwards', easing: 'cubic-bezier(.22,.62,.3,1)' },
    )
}
export function visit(study, initial, heard, seen, muted, complete) {
  const { lens } = study,
    restore = lens.clone()
  const panel = document.createElement('div')
  panel.style.setProperty('--choice-ink', choiceInk())
  panel.dataset.vestigeInterview = ''
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-modal', 'true')
  panel.setAttribute('aria-label', '서재 앞 복도')
  const root = panel.attachShadow({ mode: 'open' })
  root.innerHTML =
    '<style>' +
    css +
    '</style>' +
    '<section hidden><h1>서재 앞 복도</h1><div class="cast"></div><p>누구와 이야기할까?</p></section>' +
    '<div id="stage" hidden><figure><img alt="" draggable="false"></figure>' +
    '<div id="questions" role="group" aria-label="질문"><div id="options"></div><output aria-live="polite"></output></div>' +
    '<div id="speech"><div id="name"></div><div id="advance" aria-live="polite"><span></span></div><button id="replay" hidden></button><div id="record" role="status"></div></div><div id="proof" hidden></div></div>' +
    '<aside>' +
    command('list', '관계자　I') +
    command('log', '수첩　N') +
    command('leave', '돌아가기　Esc') +
    '</aside>'
  const q = (s) => root.querySelector(s),
    cast = q('.cast'),
    menu = q('#options'),
    voice = q('#replay'),
    proof = q('#proof'),
    caption = q('#advance span')
  const events = new AbortController(),
    signal = events.signal
  const fx = folioAudio(muted, () => {})
  let who,
    active = -1,
    point = 0,
    sound,
    last = '',
    ended = false,
    prints = null
  let display
  const eye = new T.Vector3(4.93, 1.545, 0.542),
    target = new T.Vector3(1.28, 1.112, 0.016)
  const light = new T.PointLight(0xffc47d, 1.07, 3.14, 1.8)
  light.position.set(4.24, 2.133, -0.48)
  study.study.add(light)
  function position() {
    const wide = innerWidth > innerHeight
    lens.position.copy(eye)
    lens.aspect = innerWidth / innerHeight
    lens.fov = wide ? 53 : 63
    target.z = wide ? (who?.id ? -0.29 : -0.39) : 0.07
    lens.lookAt(target)
    lens.updateProjectionMatrix()
    lens.updateMatrixWorld()
  }
  function stop() {
    if (sound) {
      sound.pause()
      sound = null
    }
    voice.hidden = true
  }
  function label(id, t) {
    voice.innerHTML = icon(id)
    voice.title = t + '　Space'
    voice.setAttribute('aria-label', t)
  }
  function play() {
    if (!who || active < 0 || muted) return
    if (!sound) {
      const clip = (sound = new Audio(speech[who.id + active]))
      clip.volume = 0.74
      clip.onended = () => {
        if (clip === sound) label('speak', '다시 듣기')
      }
    }
    if (!sound.paused) {
      sound.pause()
      label('speak', '계속 듣기')
      return
    }
    voice.hidden = false
    label('pause', '잠시 멈춤')
    const clip = sound
    sound.play().catch(() => {
      if (clip === sound) label('speak', '다시 듣기')
    })
  }
  function locked(i) {
    return who?.id === 'M' && i === 1 && !seen.has('G')
  }
  function stamp(i) {
    const b = menu.children[i]
    b.querySelector('svg')?.remove()
    if (locked(i)) b.insertAdjacentHTML('beforeend', icon('locked'))
    else if (heard.has(who.id + i)) b.insertAdjacentHTML('beforeend', icon('heard'))
    else if (who.id === 'M' && i === 1) b.insertAdjacentHTML('beforeend', icon('glass'))
  }
  function select(i) {
    point = i
    const buttons = who ? menu : cast
    for (const [k, b] of [...buttons.children].entries()) b.classList.toggle('focus', k === i)
    if (who) {
      q('output').textContent = locked(i) ? '수첩에서 금테 안경을 먼저 되감아 보자.' : ''
      const up = who.id === 'M' && active === 1
      const preview = who.id === 'M' && point === 1 && seen.has('G')
      const was = proof.hidden
      proof.hidden = !(up || preview)
      proof.classList.toggle('raised', up)
      if (up && !display && study.props?.glasses) {
        try {
          display = presentGlasses(study.props.glasses, proof)
        } catch {}
      }
      display?.show(up)
      if (was && !proof.hidden) entrance(proof, '1.5em 1em')
    }
  }
  function ask(i) {
    if (!who || i < 0 || i > 1) return
    if (locked(i)) {
      select(i)
      fx.foley('snap')
      return
    }
    stop()
    active = i
    const token = who.id + i,
      fresh = !heard.has(token)
    heard.add(token)
    if (i === 1 && who.id !== 'R') {
      seen.add(who.id)
      last = who.id
    }
    stamp(i)
    q('#record').textContent = fresh ? '진술을 기록했습니다' : ''
    caption.replaceChildren()
    const line = who.lines[i],
      word = keyPhrases.find((t) => line.includes(t))
    if (word) {
      const [head, tail] = line.split(word),
        mark = document.createElement('mark')
      mark.textContent = word
      caption.append(head, mark, tail)
    } else caption.textContent = line
    entrance(caption, '0 .36em')
    if (fresh) {
      q('#record')
        .getAnimations()
        .forEach((a) => {
          a.cancel()
          a.play()
        })
      fx.foley('write')
    }
    select(i)
    play()
  }
  function present(id) {
    stop()
    active = -1
    who = witnesses.find((w) => w.id === id)
    panel.dataset.vestigeInterview = who?.id || 'hall'
    q('section').hidden = !!who
    q('#stage').hidden = q('#list').hidden = !who
    q('#record').textContent = ''
    q('output').textContent = ''
    menu.replaceChildren()
    cast.replaceChildren()
    if (who) {
      q('img').src = painted[id]
      q('img').alt = who.title
      q('figure').style.setProperty('--silhouette', 'url("' + painted[id] + '")')
      q('#name').textContent = who.title
      const role = document.createElement('small')
      role.textContent = who.role
      q('#name').append(role)
      caption.textContent = greetings[id]
      entrance(q('figure'), '-2vw 0', 500)
      entrance(q('#speech'), '0 1.75em', 380)
    }
    const items = who ? who.questions : witnesses.map((w) => w.title)
    items.forEach((t, i) => {
      const b = document.createElement('button')
      b.className = who ? 'strip' : 'card'
      const w = witnesses[i]
      if (who) {
        const text = locked(i) ? '금테 안경에 관해 묻는다' : t
        b.innerHTML = '<i aria-hidden="true">' + (i + 1) + '</i><span>' + text + '</span>'
        if (locked(i)) b.setAttribute('aria-disabled', 'true')
        menu.append(b)
        stamp(i)
      } else {
        b.style.setProperty('--tilt', ['-4.1deg', '.75deg', '4.6deg'][i])
        b.innerHTML = '<span class="who">' + t + '</span><span class="role">' + w.role + '</span>'
        if (prints) b.prepend(prints.cards[i])
        if (heard.has(w.id + '0') && heard.has(w.id + '1')) {
          const seal = stamped()
          seal.className = 'noted'
          seal.setAttribute('aria-label', '면담 완료')
          b.append(seal)
        }
        cast.append(b)
      }
      b.onclick = () => {
        if (who) ask(i)
        else {
          fx.foley('turn')
          present(w.id)
        }
      }
      b.onpointerenter = () => {
        if (point !== i) fx.foley('tick')
        select(i)
      }
      b.onfocus = () => select(i)
      entrance(b, who ? '1.85em 0' : '0 2.8em', who ? 270 : 470, 65 * i)
    })
    position()
    select(who && heard.has(id + '0') && !heard.has(id + '1') && !locked(1) ? 1 : 0)
  }
  function leave(open = false) {
    if (ended) return
    ended = true
    stop()
    events.abort()
    panel.remove()
    fx.dispose()
    display?.dispose()
    study.study.remove(light)
    light.dispose()
    lens.copy(restore)
    lens.updateMatrixWorld()
    complete(last, open)
  }
  q('#list').onclick = () => present('')
  q('#leave').onclick = () => leave()
  q('#log').onclick = () => leave(true)
  voice.onclick = play
  window.addEventListener('resize', position, { signal })
  window.addEventListener(
    'keydown',
    (e) => {
      e.stopImmediatePropagation()
      if (e.metaKey || e.ctrlKey || e.altKey) return
      e.preventDefault()
      if (e.repeat) return
      const group = who ? menu : cast,
        buttons = [...group.children]
      if (e.code === 'Escape') leave()
      else if (e.code === 'KeyN') leave(true)
      else if (e.code === 'KeyI') who ? present('') : leave()
      else if (e.code === 'KeyZ' && who?.id === 'M' && active === 1) display?.zoom()
      else if (e.code === 'Space' && active !== -1) play()
      else if (e.code.startsWith('Digit')) buttons[Number(e.code.slice(5)) - 1]?.click()
      else if (e.code === 'Tab') {
        const all = Array.from(root.querySelectorAll('button')).filter((x) => x.getClientRects().length)
        const index = all.indexOf(root.activeElement)
        all[(index + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus()
      } else if (e.code.startsWith('Arrow')) {
        const step = ['ArrowUp', 'ArrowLeft'].includes(e.code) ? -1 : 1
        buttons[(point + step + buttons.length) % buttons.length].focus()
      } else if (e.code === 'Enter' || e.code === 'Space') {
        const current = root.activeElement
        if (current?.closest('aside') || current === voice) current.click()
        else buttons[point]?.click()
      }
    },
    { signal, capture: true },
  )
  panel.oncontextmenu = (e) => {
    e.preventDefault()
    if (who) present('')
    else leave()
  }
  document.body.append(panel)
  present(initial)
  stock().then((images) => {
    if (ended) return
    prints = { cards: witnesses.map((w, i) => cabinet(images, w, i)) }
    const photo = exhibit(images)
    photo.hidden = proof.classList.contains('model')
    proof.prepend(photo)
    if (!who) Array.from(cast.children).forEach((b, i) => b.prepend(prints.cards[i]))
  })
  return leave
}
