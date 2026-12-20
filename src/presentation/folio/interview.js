import { bindBack } from '../../app/back'
import * as T from 'three'
import { witnesses } from '../../cases/blake/witnesses.js'
import { painted, stock } from './materials'
import { answers, greetings as greetingCues, questions } from '../../cases/blake/dialogue.js'
import { voiceUrl } from '../voice'

import css from './parlour.css?inline'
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
  icon(id) + '<kbd>' +
  title.split('　')[1] +
  '</kbd><span>' +
  title.split('　')[0] +
  '</span></button>'
const greetings = {
  M: '탐정님, 제가 본 걸 그대로 말씀드리겠습니다.',
  R: '다들 제가 한 짓이라고 하겠죠. 하지만 제 얘기도 들어 주세요.',
  B: '그날 저녁엔 줄곧 식당에 있었습니다. 무엇이 궁금하신지요?',
}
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
let prepared
export function prepareInterview(images) {
  choiceInk()
  prepared = {
    cards: witnesses.map((w, i) => cabinet(images, w, i)),
    photo: exhibit(images),
  }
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
    '<section hidden><h1>서재 앞 복도</h1><div class="cast"></div></section>' +
    '<div id="stage" hidden><figure><img alt="" draggable="false"></figure>' +
    '<div id="questions" role="group" aria-label="질문"><div id="options"></div><output aria-live="polite"></output></div>' +
    '<div id="speech"><div id="name"></div><div id="advance" aria-live="polite"><span></span></div><button id="replay" hidden></button></div><div id="proof" hidden></div></div>' +
    '<aside>' +
    command('list', '관계자　I') +
    command('log', '수첩　N') +
    command('leave', '돌아가기　우클릭') +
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
    ended = false
  let display
  const eye = new T.Vector3(4.93, 1.545, 0.542),
    target = new T.Vector3(1.28, 1.112, 0.016)
  const light = study.inquiryLight
  const priorLight = light.clone()
  light.color.setHex(0xffc47d)
  light.intensity = 1.07
  light.distance = 3.14
  light.decay = 1.8
  light.position.set(4.24, 2.133, -0.48)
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
    fx.speech(false)
    voice.hidden = true
  }
  function label(id, t) {
    voice.innerHTML = icon(id)
    voice.title = t + '　Space'
    voice.setAttribute('aria-label', t)
  }
  function say(cue, next) {
    stop()
    if (muted) return
    const clip = (sound = new Audio(voiceUrl(cue)))
    clip.volume = 0.74
    clip.onended = clip.onerror = () => {
      if (clip !== sound) return
      sound = null
      if (next) next()
      else {
        fx.speech(false)
        label('speak', '다시 듣기')
      }
    }
    play()
  }
  function play() {
    if (!who || muted) return
    if (!sound) return say(active < 0 ? greetingCues[who.id] : answers[who.id + active])
    if (!sound.paused) {
      sound.pause()
      fx.speech(false)
      label('speak', '계속 듣기')
      return
    }
    fx.speech(true)
    voice.hidden = false
    label('pause', '잠시 멈춤')
    const clip = sound
    sound.play().catch(clip.onerror)
  }
  function subtitle(question = false) {
    q('#name').textContent = question ? 'E. 호손' : who.title
    const role = document.createElement('small')
    role.textContent = question ? '사립탐정' : who.role
    q('#name').append(role)
    caption.textContent = active < 0 ? greetings[who.id] : question ? who.questions[active] : who.lines[active]
    entrance(caption, '0 .36em')
  }
  function locked(i) {
    return who?.id === 'M' && i === 1 && !seen.has('G')
  }
  function stamp(i) {
    const b = menu.children[i]
    b.classList.toggle('guided', who.id === 'M' && i === 1 && !locked(i) && !heard.has('M1'))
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
      q('output').textContent = locked(i) ? '아직 물어볼 수 없다.' : ''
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
    fx.foley(fresh ? 'write' : 'rustle')
    select(i)
    if (muted) return subtitle()
    subtitle(true)
    say(questions[token], () => {
      subtitle()
      say(answers[token])
    })
  }
  function present(id) {
    stop()
    active = -1
    who = witnesses.find((w) => w.id === id)
    fx.foley(who ? 'lift' : 'rustle')
    panel.dataset.vestigeInterview = who?.id || 'hall'
    q('section').hidden = !!who
    q('#stage').hidden = q('#list').hidden = !who
    q('output').textContent = ''
    menu.replaceChildren()
    cast.replaceChildren()
    if (who) {
      q('img').src = painted[id]
      q('img').alt = who.title
      q('figure').style.setProperty('--silhouette', 'url("' + painted[id] + '")')
      subtitle()
      say(greetingCues[id])
      entrance(q('figure'), '-2vw 0', 500)
      entrance(q('#speech'), '0 1.75em', 380)
    }
    const items = who ? who.questions : witnesses.map((w) => w.title)
    items.forEach((t, i) => {
      const b = document.createElement('button')
      b.className = who ? 'strip' : 'card'
      const w = witnesses[i]
      if (who) {
        const text = locked(i) ? '다른 질문' : t
        b.innerHTML = '<i aria-hidden="true">' + (i + 1) + '</i><span>' + text + '</span>'
        if (locked(i)) b.setAttribute('aria-disabled', 'true')
        menu.append(b)
        stamp(i)
      } else {
        b.style.setProperty('--tilt', ['-4.1deg', '.75deg', '4.6deg'][i])
        b.innerHTML = '<span class="who">' + t + '</span><span class="role">' + w.role + '</span>'
        if (prepared) b.prepend(prepared.cards[i])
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
        else present(w.id)
      }
      b.onpointerenter = b.onfocus = () => {
        if (point !== i) fx.foley('tick')
        select(i)
      }
      entrance(b, who ? '1.85em 0' : '0 2.8em', who ? 270 : 470, 65 * i)
    })
    position()
    select(who && (id === 'M' || heard.has(id + '0')) && !heard.has(id + '1') && !locked(1) ? 1 : 0)
  }
  function leave(open = false) {
    if (ended) return
    ended = true
    stop()
    events.abort()
    panel.remove()
    fx.dispose()
    display?.dispose()
    light.copy(priorLight)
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
      if (e.code === 'Escape' || e.code === 'Backspace') who ? present('') : leave()
      else if (e.code === 'KeyN') leave(true)
      else if (e.code === 'KeyI') who ? present('') : leave()
      else if (e.code === 'KeyZ' && who?.id === 'M' && active === 1) display?.zoom()
      else if (e.code === 'Space' && who && !muted) play()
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
  bindBack(panel, () => who ? present('') : leave(), signal)
  document.body.append(panel)
  function attachPhoto() {
    prepared.photo.hidden = proof.classList.contains('model')
    proof.prepend(prepared.photo)
  }
  if (prepared) attachPhoto()
  else stock().then((images) => {
    if (ended) return
    prepareInterview(images)
    attachPhoto()
    if (!who) Array.from(cast.children).forEach((b, i) => b.prepend(prepared.cards[i]))
  })
  present(initial)
  return leave
}
