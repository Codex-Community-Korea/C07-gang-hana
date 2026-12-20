import { focusObject } from '../engine/render/contour'
import { bindBack } from './back'
import { command, glyph, pointLabel } from '../presentation/commands'
import { bindKeyboard } from './keyboard'
import type { desk, pocket } from '../scenes/train/desk'
import type { papers } from '../scenes/train/papers'
import type { baggage } from '../scenes/train/baggage'
import type { cabin, door } from '../scenes/train/cabin'
import type { fountain } from '../scenes/train/stationery'
import type { fitCushion } from '../scenes/train/cushion'
import type { memory } from '../scenes/study/memory'

type Study = ReturnType<typeof memory>
export type World = ReturnType<typeof desk> &
  ReturnType<typeof pocket> &
  ReturnType<typeof papers> &
  ReturnType<typeof baggage> &
  ReturnType<typeof fountain> & {
    study: Study
    walk: Study['walk']
    plaid: ReturnType<typeof cabin>['plaid']
    door: typeof door
    cushion: ReturnType<typeof fitCushion>
  }
import * as T from 'three'
import { globals, V, room, scene, group, PI, sin, cos } from '../engine/geometry/kit'
import { el, copy, notes, ids, reading } from '../presentation/ui'
import { fieldNotes } from '../presentation/notebook'
import { ink } from '../presentation/folio/ink'
import { field } from '../gameplay/field'
import { openFolio, prepareFolio } from '../presentation/folio/folio'
import { prepareInterview, visit } from '../presentation/folio/interview'
import { intermission } from '../presentation/folio/intermission'
import { Rail } from '../presentation/audio'
import { recallClue, reminderClock } from '../cases/blake/reminder'
import { chapter } from '../presentation/chapter'
import { narration } from '../presentation/voice'
import { carriageThoughts, studyThoughts, thoughts } from '../cases/blake/dialogue'
import '../presentation/thought.css'
import { stage, eyeCam, held } from '../engine/render/film'
const clamp = T.MathUtils.clamp,
  smooth = (t: number) => T.MathUtils.smoothstep(t, 0, 1)
const extent = {
  pen: 0.128,
  ticket: 0.163,
  letter: 0.36,
  watch: 0.118,
  identity: 0.13,
  article: 0.546,
  bag: 0.86,
  tea: 0.19,
  journal: 0.27,
}
export function play(cam: T.PerspectiveCamera, obj: World) {
  const canvas = document.querySelector('canvas')!,
    snd = new Rail(),
    keys = new Set<string>(),
    ray = new T.Raycaster()
  const names = Object.keys(ids)
  const rayObjects = names.filter((k) => k !== 'identity').map((k) => obj[k])
  const blockers = [
    [0.128, 0.648, 0.029, 1.13, 0.766, 0.759],
    [-1.096, 0.073, 0.046, -0.528, 0.436, 0.838],
    [-1.135, 0.463, 0.046, -0.967, 1.232, 0.85],
    [-1.151, 0.042, -1.696, -0.969, 1.196, -1.061],
    [-1.18, 0.036, -1.707, 1.126, 0.437, -1.05],
    [-1.18, 0.025, 1.071, 1.135, 0.423, 1.685],
  ].map(([x, y, z, a, b, c]) => new T.Box3(new V(x, y, z), new V(a, b, c)))
  const collision = new V()
  const discover = new Set<string>()
  const start = cam.position.clone(),
    eye = start.clone(),
    rot = new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ')
  const initial = rot.clone(),
    over = new URLSearchParams(location.search)
  let freeLook = over.get('controls') !== 'drag'
  const preferences = { muted: false, sensitivity: 1, fullscreen: false }
  let requesting = false,
    wanted = false,
    windowLook = false
  const locked = () => document.pointerLockElement === canvas
  const following = () => locked() || windowLook
  function resumeLook() {
    if (!freeLook || document.hidden || !document.hasFocus()) return
    windowLook = true
    lock()
  }
  const pointerOverlay = document.createElement('i')
  pointerOverlay.id = 'pointer'
  pointerOverlay.hidden = true
  document.body.append(pointerOverlay)
  const walk = obj.walk
  const browsing = () => !walk.active && (!!id || !el('leaf').hidden || state === 'memory')
  function centrePointer() {
    px = innerWidth * 0.5
    py = innerHeight * 0.46
    moved = false
  }
  function unlock() {
    wanted = false
    windowLook = false
    drag = false
    keys.clear()
    pointerOverlay.hidden = true
    if (locked()) document.exitPointerLock()
  }
  function rejected() {
    requesting = false
    if (!locked()) el('resume').textContent = '마우스 잠금 재시도 · 클릭   /   드래그 조작 · L'
  }
  function lock() {
    if (!freeLook || locked() || requesting || document.hidden) return
    wanted = true
    requesting = true
    try {
      canvas.requestPointerLock()?.catch(rejected)
    } catch {
      rejected()
    }
  }
  document.addEventListener('pointerlockerror', rejected)
  document.addEventListener('pointerlockchange', () => {
    requesting = false
    drag = false
    keys.clear()
    px = py = -1
    if (!locked()) {
      windowLook = wanted && freeLook && !document.hidden && document.hasFocus()
      pointerOverlay.hidden = true
      el('resume').textContent = '클릭해서 둘러보기'
    } else if (!wanted || document.hidden) unlock()
    else {
      windowLook = false
      centrePointer()
    }
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) unlock()
  })
  document.addEventListener('mousemove', (e) => {
    if (!freeLook || !following() || !wanted || document.hidden) return
    if (!locked() && (e.target !== canvas || !document.hasFocus())) return
    if (state === 'station') {
      if (!paused && !folio && !openingFolio)
        inquiry.platform?.look(e.movementX * preferences.sensitivity, e.movementY * preferences.sensitivity)
      return
    }
    if (walk.active) {
      if (inquiry.time.selected && !inquiry.time.grip && !paused) {
        if (px < 0) centrePointer()
        px = locked() ? clamp(px + e.movementX, 0, innerWidth) : e.clientX
        py = locked() ? clamp(py + e.movementY, 0, innerHeight) : e.clientY
        inquiry.time.hover(px, py)
        if (py > innerHeight * 0.82) return
      }
      if (
        !inquiry.busy &&
        (!lesson.guided || lesson.seeking) &&
        !folio &&
        !meeting &&
        !paused &&
        !openingFolio &&
        !inquiry.time.move(e.movementX, e.movementY) &&
        !inquiry.time.assist
      )
        walk.look(e.movementX * preferences.sensitivity, e.movementY * preferences.sensitivity)
      return
    }
    if (browsing()) {
      if (!locked()) {
        moveTo(e.clientX, e.clientY)
        return
      }
      if (px < 0) centrePointer()
      moveTo(clamp(px + e.movementX, 1, innerWidth - 2), clamp(py + e.movementY, 1, innerHeight - 2))
    } else if (state === 'room') {
      const gain = 0.00235 * Math.min(zoom, 1) * preferences.sensitivity
      rot.y -= gain * e.movementX
      rot.x = clamp(rot.x - gain * e.movementY, -1.54, 1.48)
    }
  })
  let framing = 0,
    layoutScale = 0
  const anchor = new T.Vector2()
  let state = over.has('cam') || over.get('hud') === '0' ? 'photo' : 'title',
    elapsed = 0,
    standing = false,
    open = false,
    lit = false,
    doorOpen = false
  let id = '',
    hover = '',
    tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    mag = 1,
    zoom = 1,
    returning = false,
    blend = 0,
    handPage = 0,
    translate = true
  let source: T.Object3D,
    home: any,
    heldItem: T.Group,
    projected = new V(),
    lastRead = '',
    timer: any
  const box = group(stage),
    spin = group(box)
  let handoff: null | {
    start: T.Vector3
    end: T.Vector3
    from: T.Quaternion
    to: T.Quaternion
    size: number
    finalSize: number
    rest: typeof home
    card: T.Vector3
    turn: T.Quaternion
    cardSize: number
    angle: number
  } = null
  stage.environment = scene.environment
  stage.environmentIntensity = 0.82
  const key = new T.DirectionalLight(0xffe0b4, 1.51)
  key.position.set(-1.12, 1.66, 1.51)
  key.target.position.set(0, 0, -1)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -0.84, right: 0.84, top: 0.84, bottom: -0.84, near: 0.11, far: 6 })
  key.shadow.normalBias = 0.0012
  key.shadow.bias = -0.00013
  key.shadow.radius = 4
  stage.add(key, key.target)
  const rim = new T.DirectionalLight(0xfff2d9, 3.1)
  rim.position.set(3, 2, -2)
  stage.add(rim)
  const small = () => innerWidth < 901 || innerWidth / innerHeight < 1.4 || innerHeight < 601
  const by = (i: string) => obj[i] as T.Object3D
  const subtitle = document.createElement('p')
  subtitle.id = 'hawthorne-thought'
  subtitle.setAttribute('aria-live', 'polite')
  document.body.append(subtitle)
  const narrator = narration(updateReading, (line: string) => {
    subtitle.textContent = line
  })
  const audio = () => {
    snd.mute()
    if (snd.muted) narrator.stop()
    updateReading()
  }
  const tip = (msg: string, duration = 3200) => {
    clearTimeout(timer)
    el('notice').innerText = msg
    el('notice').style.opacity = '1'
    timer = setTimeout(() => (el('notice').style.opacity = '0'), duration)
  }
  function reflect(cue: number, delay = 320) {
    if (!cue || narrator.active === cue) return
    narrator.say(cue, delay, true, { subtitle: thoughts[cue], muted: snd.muted })
  }
  function readLetter(cue: number, delay = 0) {
    if (snd.muted) return
    narrator.say(cue, delay, false, { onEnd: cue === 1 ? () => reflect(64, 750) : undefined })
  }
  const log = (item: string) => {
    if (notes[item]) discover.add(item)
  }
  let parentNote = false
  let folio: any = null,
    openingFolio = false,
    caseProgress = 0,
    caseDraft: any = null
  const seenEvidence = new Set<string>(),
    traced = new Set<string>(),
    folioCache = {}
  const interviews = new Set<string>()
  const lesson = chapter(el('end'), obj.study, narrator, snd, interviews, traced)
  const reminderTimer = reminderClock()
  const reminder = document.createElement('p')
  reminder.id = 'hawthorne-reminder'
  reminder.setAttribute('role', 'status')
  document.body.append(reminder)
  let hideReminder: ReturnType<typeof setTimeout>
  function remind(report = false) {
    if (inquiry.solved || lesson.opening || lesson.turning) return
    const active = walk.active
    if (!active && state !== 'room') return
    reminder.textContent = active
      ? recallClue({
          phase: lesson.phase, seen: seenEvidence, heard: interviews, traced, progress: caseProgress,
          selected: inquiry.time.selected, rewinding: inquiry.time.active, report,
        })
      : id === 'article' && open
        ? '블레이크 사건 기사에 집중해 보자.'
        : '탁자 위 신문에 무슨 기사가 실렸는지 살펴보자.'
    reminder.classList.toggle('raised', inquiry.time.active || !!id || inquiry.busy || !!folio)
    clearTimeout(hideReminder)
    hideReminder = setTimeout(() => { reminder.textContent = '' }, 5000)
    reminderTimer.reset()
  }
  let meeting = false,
    lastStatement = ''
  let paused = false
  let rolling = 1,
    reveal = 0,
    takingBag = 0,
    towardsDoor = 0
  const luggageOrigin = obj.bag.position.clone()
  let studyItem: {
    id: string
    title: string
    lines?: string[]
    paper: boolean
    action: (key: string) => void
  } | null = null
  const letterCue = () => studyItem ? (studyItem.id === 'L' ? 2 : 0) : id === 'letter' && open ? 1 : 0
  function updateReading() {
    for (const button of document.querySelectorAll<HTMLElement>('[data-narrate]')) {
      button.hidden = snd.muted
      const label = button.querySelector('span')!
      const speaking = narrator.active === Number(button.dataset.narrate)
      label.textContent = speaking ? '낭독 중지' : '편지 듣기'
      button.setAttribute('aria-pressed', String(speaking))
      const icon = button.querySelector('svg')
      if (icon) icon.outerHTML = glyph(speaking ? 'stop' : 'narrate')
    }
  }
  function toggleReading(cue: number) {
    if (snd.muted || !cue) return
    if (narrator.active === cue) narrator.stop()
    else readLetter(cue)
  }
  const inquiry = field({
    narrator,
    lesson,
    inspectTrace: (name: string) => reflect(studyThoughts[name]),
    holdItem(item: typeof studyItem) {
      narrator.stop()
      studyItem = item
      if (item?.id === 'L') readLetter(2, 380)
      else if (item && !(item.id === 'G' && lesson.guided)) reflect(studyThoughts[item.id])
      handPage = 0
      lastRead = ''
      el('game').classList.toggle('study-item', !!item)
      el('hud').hidden = !item
      el('verso').replaceChildren()
      el('recto').replaceChildren()
      if (item) actions()
      else {
        close()
      }
    },
    translating: () => translate,
    turnPage: more,
    toggleTranslation: toggle,
    read: () => book('study'),
    reading: () => !el('leaf').hidden,
    closeReading: close,
    translatePose(_rx: number, ry: number, _rz: number, size: number) {
      translations(ry)
      positionTranslation(held.studyAmount, smooth((size - 1) / 0.26))
    },
    study: obj.study,
    carriage: box,
    aim: () => !freeLook && px >= 0 && py >= 0 ? [px, py] : [innerWidth / 2, innerHeight / 2],
    freeLook: () => freeLook,
    seen: seenEvidence,
    traced,
    lastClue: (clue: string) => { lastStatement = clue },
    heard: interviews,
    snd,
    watch: { watch: obj.watch, cover: obj.cover, needle: obj.needle },
    progress: () => caseProgress,
    locked: following,
    unlock,
    lock: resumeLook,
    keys,
    audio,
    cursor: (label: string) => {
      canvas.style.cursor = freeLook ? 'none' : drag ? 'grabbing' : label ? 'var(--lens) 14 14, zoom-in' : 'grab'
    },
    returnTrain: () => {
      reset()
      reveal = 0.925
      snd.sound('memory')
      doorOpen = false
      standing = false
      rot.copy(initial)
    },
    letterRead: () => discover.has('letter'),
    readLetter: () => inspect('letter'),
    bag: () => {
      narrator.stop()
      snd.sound('luggage')
      takingBag = 0.001
      luggageOrigin.copy(obj.bag.position)
      if (obj.bag.userData.contact) obj.bag.userData.contact.visible = false
    },
    openDoor: () => {
      doorOpen = true
      towardsDoor = 0.001
      if (!standing) {
        standing = true
        eye.set(-0.24, 1.592, 0.687)
        snd.sound('rise')
      }
      snd.sound('door')
      snd.fade(0.19)
    },
    land: () => {
      narrator.stop()
      snd.fade(0)
      rolling = 0
      drag = false
      keys.clear()
      pointerOverlay.hidden = true
      el('game').hidden = true
      state = 'station'
    },
  })
  function pause() {
    if (paused || meeting || openingFolio || folio || !el('leaf').hidden ||
        !(state === 'room' || walk.active || state === 'station'))
      return
    const resume = following(),
      inStudy = walk.active
    paused = true
    narrator.stop()
    inquiry.hide()
    unlock()
    const overlay = el('game'),
      wasHidden = overlay.hidden
    overlay.hidden = true
    const rail = snd.ctx instanceof AudioContext ? snd.ctx : null
    rail?.suspend().catch(() => {})
    intermission({
      study: inStudy,
      muted: snd.muted,
      counts: {
        items: discover.size,
        pages: [...discover].filter((item) => !!copy[item]).length,
        statements: interviews.size,
        inferences: caseProgress,
      },
      toggle: () => {
        audio()
        return snd.muted
      },
      finish: (book: boolean) => {
        paused = false
        overlay.hidden = wasHidden
        keys.clear()
        drag = false
        rail?.resume().catch(() => {})
        if (book && !(inStudy && lesson.guided && !lesson.inscribed)) {
          inquiry.time.lower(true)
          void showFolio(inStudy, resume)
        } else if (resume) resumeLook()
      },
    })
  }
  function corridor(restoreLook = false, who = '') {
    if (!walk.active || meeting || openingFolio || folio) return
    narrator.stop()
    const resume = following() || restoreLook
    inquiry.hide()
    meeting = true
    keys.clear()
    drag = false
    unlock()
    visit(obj.study, who, interviews, seenEvidence, snd.muted, (latest: string, read: boolean) => {
      meeting = false
      keys.clear()
      if (latest) lastStatement = latest
      if (read) void showFolio(true, resume)
      else if (resume) resumeLook()
    })
  }
  async function showFolio(inStudy: boolean, restoreLook = false) {
    if (openingFolio || folio) return
    if (inStudy || narrator.active !== carriageThoughts.journal) narrator.stop()
    let temporal = ''
    inquiry.hide()
    openingFolio = true
    const resume = following() || restoreLook
    unlock()
    const done = () => {
      reminder.textContent = ''
      openingFolio = false
      folio = null
      keys.clear()
      drag = false
      if (inStudy && inquiry.report.sealed) {
        inquiry.replay(resume)
      } else if (temporal) {
        inquiry.time.select(temporal)
        temporal = ''
      }
    }
    try {
      folio = await openFolio({
        narrator,
        remind,
        time: inStudy ? (item: string) => (temporal = item) : null,
        report: inStudy ? inquiry.report : null,
        cache: folioCache,
        muted: snd.muted,
        study: inStudy ? obj.study : null,
        lesson: inStudy ? lesson : null,
        seen: inStudy ? seenEvidence : null,
        traced: inStudy ? traced : null,
        watch: inStudy ? { watch: obj.watch, cover: obj.cover, needle: obj.needle } : null,
        heard: inStudy ? interviews : null,
        latest: inStudy ? lastStatement : '',
        draft: caseDraft,
        onDraft: (draft: any) => {
          caseDraft = draft
        },
        progress: inStudy ? caseProgress : 0,
        onChange: (n: number) => {
          caseProgress = n
        },
        travel: inStudy
          ? null
          : {
              entries: discover,
              ids,
              notes,
              copy,
              read: (name: string) => {
                done()
                book(name, true)
              },
            },
        onDismiss: () => {
          if (resume && !(inStudy && inquiry.report.sealed)) resumeLook()
        },
        onClose: done,
      })
      openingFolio = false
      if (!inStudy) reflect(carriageThoughts.journal)
      lastStatement = ''
    } catch (error) {
      done()
      console.warn('Folio unavailable', error)
      if (inStudy) {
        tip('수첩을 열지 못했습니다. 다시 시도해 주세요.')
        return
      }
      el('leaf').hidden = false
      fieldNotes(
        discover,
        (s) => {
          el('leaf').hidden = true
          book(s, true)
        },
        close,
      )
    }
  }
  function close() {
    if (parentNote) narrator.stop()
    el('leaf').hidden = true
    if (parentNote) {
      parentNote = false
      book('notes')
    }
  }
  function book(what: string, fromNote = false) {
    if (locked()) centrePointer()
    keys.clear()
    drag = false
    if (!el('leaf').hidden) {
      close()
      return
    }
    if (what === 'notes') {
      void showFolio(false)
      return
    }
    parentNote = fromNote
    if (!fromNote && what === id && cos(ty) < -0.35 && copy[id + 'Back']) what = id + 'Back'
    const lines = what === 'study' ? studyItem?.lines : reading[what] || copy[what]
    if (!lines) return
    const cue = what === 'letter' ? 1 : what === 'study' ? letterCue() : 0
    if (what === 'study' && studyItem?.id === 'K') reflect(studyThoughts.medical)
    else if (fromNote && cue) readLetter(cue)
    else if (!cue && (fromNote || what === 'help')) narrator.stop()
    el('leaf').hidden = false
    const issue = what.startsWith('article')
    const sheet = el('book')
    sheet.className = issue ? 'issue' : cue ? 'correspondence' : ''
    sheet.innerHTML =
      (issue ? '<div class="masthead">The Vesper Gazette</div>' : '') +
      '<div class="reader" tabindex="0"><h2>' + lines[0] + '</h2>' +
      lines.slice(1).map((p) => '<p>' + p + '</p>').join('') +
      '</div><footer>' +
      (cue ? command('readingVoice', 'V', '편지 듣기', 'narrate') : '') +
      command('close', '우클릭', '닫기', 'back') + '</footer>'
    if (cue) {
      el('readingVoice').dataset.narrate = String(cue)
      el('readingVoice').onclick = () => toggleReading(cue)
      updateReading()
    }
    el('close').onclick = close
    sheet.querySelector<HTMLElement>('.reader')!.focus({ preventScroll: true })
  }
  if (over.has('audit')) {
    ;(window as any).folioPoint = (id: string) => folio?.project(id)
    const targets: Record<string, number[]> = {
      pen: [0, 0, 0.006],
      bag: [0, 0.19, 0.087],
      article: [0.021, 0.02, 0.01],
      identity: [0, 0, 0],
      tea: [0.01, 0.04, 0],
      door: [0.309, 1.002, 0.095],
      watch: [0, 0, 0.005],
      lamp: [0, 0.36, 0.05],
      journal: [0, 0, 0.02],
      letter: [-0.049, 0.003, 0.004],
      ticket: [0.012, 0, 0.001],
      plaid: [0, 0.08, 0],
      clock: [0, 0, 0],
    }
    ;(window as any).audit = () => ({
      state,
      id,
      open,
      standing,
      tx,
      ty,
      zoom,
      blend,
      doorOpen,
      lit,
      hover,
      returning,
      inquiry: inquiry.audit,
      introduction: walk.active ? lesson.phase : '',
      folio: folio?.state,
      seenEvidence: [...seenEvidence],
      traced: [...traced],
      heard: [...interviews],
      caseProgress,
      seal,
      openedOnce,
      flapAngle: obj.flap.rotation.x,
      pose: cam.position.toArray(),
      look: [rot.x, rot.y],
      notes: [...discover],
      targets: Object.fromEntries(
        names.map((name) => {
          let v = obj[name].localToWorld(new V(...targets[name])).project(cam)
          let X = (v.x + 1) * innerWidth * 0.5,
            Y = (1 - v.y) * innerHeight * 0.5
          return [name, [X, Y, v.z, pick(X, Y)]]
        }),
      ),
    })
  }
  async function fullscreen() {
    try {
      await document.documentElement.requestFullscreen()
    } catch {
      tip('전체 화면을 사용할 수 없습니다.')
    }
  }
  function begin() {
    if (state !== 'title') return
    snd.muted = preferences.muted
    snd.init()
    if (over.has('timeline')) (window as any).takeSound = snd
    if (over.has('record') && snd.ctx instanceof AudioContext) {
      const mix = snd.ctx.createMediaStreamDestination()
      snd.volume.connect(mix)
      ;(window as any).carriageAudio = mix.stream
    }
    lock()
    if (preferences.fullscreen) void fullscreen()
    state = 'wake'
    elapsed = 0
    el('splash').hidden = true
    el('veil').hidden = false
  }
  el('start').textContent = '눈을 뜨다'
  ;(el('start') as HTMLButtonElement).disabled = false
  const full = el('fullStart') as HTMLButtonElement
  full.hidden = !document.fullscreenEnabled || !freeLook
  full.onclick = () => {
    if (state === 'title') {
      begin()
      void fullscreen()
    }
  }
  el('start').onclick = begin
  el('leaf').onclick = (e) => {
    if (e.target === el('leaf')) close()
  }
  function reset() {
    inquiry.time.lower(true)
    ink.chapter = 0
    walk.stop()
    keys.clear()
    drag = false
    if (id) restore()
    state = 'room'
    el('end').hidden = true
    el('hud').hidden = false
    el('veil').hidden = true
    snd.fade(1)
  }
  function enterStudy() {
    if (state !== 'memory' || elapsed < 3.72 || walk.active) return
    el('end').hidden = true
    walk.start()
    lesson.enter()
    drag = false
    if (freeLook && !locked()) lock()
  }
  function translations(angle = y) {
    const l = el('verso'),
      r = el('recto'),
      short = small(),
      reverse = cos(angle) < 0,
      text = studyItem ? studyItem.lines : (reverse && copy[id + 'Back']) || copy[id]
    const ok =
      (state === 'room' || studyItem) &&
      text &&
      translate &&
      Math.abs(cos(angle)) > 0.35 &&
      (studyItem
        ? studyItem.paper && !reverse
        : id === 'ticket' ||
          (id === 'identity' && cos(y) < -0.52) ||
          (id === 'letter' && open) ||
          (id === 'article' && open))
    const article = !studyItem && id === 'article'
    const key = [studyItem?.title || id, !!ok, reverse, handPage, short].join('-')
    if (key === lastRead) return
    lastRead = key
    const page = (part: string[], offset = 0) =>
      part
        .map((p, i) => {
          let tag = i + offset === 0 ? 'h3' : 'p'
          return '<' + tag + ' style="--i:' + i + '">' + p + '</' + tag + '>'
        })
        .join('')
    l.classList.toggle('wide', !article || short)
    l.innerHTML = ''
    r.innerHTML = ''
    if (ok) {
      if (article) {
        if (!short || !handPage) l.innerHTML = page(text.slice(0, 3))
        if (short && handPage) l.innerHTML = page(text.slice(3), 3)
        if (!short) r.innerHTML = page(text.slice(3), 3)
      } else
        l.innerHTML =
          short && (studyItem || id === 'letter')
            ? page(text.slice(handPage * 3, handPage * 3 + 3), handPage * 3)
            : page(text)
    }
  }
  function canRead() {
    if (studyItem) return studyItem.paper
    return (
      id === 'ticket' ||
      (id === 'letter' && open) ||
      (id === 'article' && open) ||
      (id === 'identity' && cos(ty) < -0.4)
    )
  }
  function actions() {
    cursor('')
    let a = el('actions')
    a.hidden = !studyItem && (!id || returning)
    if (a.hidden) return
    const main = {
      pen: open ? '뚜껑 끼우기' : '뚜껑 빼기',
      bag: open ? '명함 꺼내기' : '잠금쇠 열기',
      watch: open ? '뚜껑 닫기' : '뚜껑 열기',
      letter: open ? '편지 접기' : openedOnce ? '편지 꺼내기' : '봉인 열기',
      article:
        open && inquiry.solved
          ? '종결된 사건'
          : open
            ? cos(ty) < 0.4
              ? '기사 면으로 돌리기'
              : '삽화 들여다보기'
            : '신문 펼치기',
      journal: '기록 읽기',
    }[id]
    a.innerHTML =
      '<h2>' +
      (studyItem?.title || ids[id]) +
      '</h2>' +
      (main && !studyItem ? command('primary', 'E', main) : '') +
      command('turn', 'F', id === 'tea' ? '반대쪽 보기' : '뒤집기') +
      (canRead()
        ? command('tr', 'T', translate ? '번역 숨기기' : '번역 보기') +
          command('read', 'R', '크게 읽기') +
          (small() && translate && (studyItem ? (studyItem.lines?.length || 0) > 3 : ['article', 'letter'].includes(id))
            ? command('next', '→', handPage ? '앞 문단' : '다음 문단')
            : '')
        : studyItem?.lines
          ? command('read', 'R', '검시서')
          : '') +
      (studyItem && lesson.introducedTime && ['G', 'K'].includes(studyItem.id) ? command('rewind', 'Q', '시간 조사', 'clock') : '') +
      command('back', '우클릭', '내려놓기')
    el('tr')?.setAttribute('aria-pressed', String(translate))
    const cue = letterCue()
    if (cue) {
      el('read').insertAdjacentHTML('afterend', command('narrate', 'V', '편지 듣기'))
      el('narrate').dataset.narrate = String(cue)
      el('narrate').onclick = () => toggleReading(cue)
      updateReading()
    }
    for (let [k, fn] of Object.entries({
      primary: act,
      rewind: () => studyItem?.action('watch'),
      turn: studyItem ? () => studyItem?.action('start') : flip,
      back: studyItem ? () => studyItem?.action('back') : back,
      tr: toggle,
      read: () => book(studyItem ? 'study' : id),
      next: more,
    }))
      if (el(k)) el(k).onclick = fn
  }
  window.addEventListener('resize', () => {
    handPage = 0
    lastRead = ''
    drag = false
    px = py = -1
    if (id || studyItem) {
      actions()
      if (!studyItem) translations()
    }
  })
  function more() {
    if (!small() || !translate || !el('next')) return
    handPage = 1 - handPage
    actions()
  }
  function toggle() {
    if (studyItem) studyItem.action('resetZoom')
    else mag = 1
    translate = !translate
    actions()
  }
  function handlingSound(item: string, delay = 0) {
    if (!snd.muted) snd.sound(item, delay)
  }
  function flip() {
    mag = 1
    ty = Math.round(ty / PI) * PI + PI
    tx = id === 'tea' ? 0.35 : 0
    handlingSound(id)
    actions()
  }
  function orient() {
    ty = 2 * PI * Math.round(y / (2 * PI))
    tx =
      id === 'bag'
        ? open
          ? 0.976
          : 0.32
        : id === 'tea'
          ? 0.62
          : id === 'watch'
            ? 0.19
            : id === 'article'
              ? 0.085
              : id === 'letter'
                ? 0.089
                : 0
  }
  function inspect(item: string) {
    if (!item || id || state !== 'room') return
    if (
      inquiry.solved &&
      ((item === 'bag' && inquiry.phase === 'return' && discover.has('letter')) ||
        (item === 'door' && ['bag', 'door'].includes(inquiry.phase)))
    ) {
      inquiry.key('KeyE', false, true)
      return
    }
    if (item === 'bag' && (!obj.bag.visible || takingBag)) return
    narrator.stop()
    handlingSound(item)
    keys.clear()
    if (item === 'lamp') {
      lit = !lit
      if (lit) reflect(63)
      globals.bulbGI.value = Number(lit)
      obj.light.intensity = lit ? 0.4 : 0
      obj.glass.emissiveIntensity = lit ? 2.8 : 0.48
      obj.bulb.emissiveIntensity = lit ? 4 : 0.38
      return
    }
    if (item === 'door') {
      doorOpen = inquiry.solved || !doorOpen
      if (doorOpen && !inquiry.solved) reflect(65)
      return
    }
    if (item === 'clock') {
      const first = !discover.has('clock')
      log(item)
      if (first) reflect(discover.has('watch') ? 50 : 49)
      else tip(notes.clock)
      return
    }
    if (carriageThoughts[item]) reflect(carriageThoughts[item])
    if (!extent[item]) return
    if (locked()) centrePointer()
    id = item
    source = by(id)
    home = {
      pos: source.position.clone(),
      rot: source.quaternion.clone(),
      s: source.scale.clone(),
      parent: source.parent,
    }
    const origin = source.getWorldPosition(new V())
    home.rotation = cam.quaternion.clone().invert().multiply(source.getWorldQuaternion(new T.Quaternion()))
    home.scale =
      Math.tan(PI / 10) /
      Math.tan((cam.fov * PI) / 360) /
      Math.max(0.03, -origin.clone().applyMatrix4(cam.matrixWorldInverse).z)
    projected.copy(origin).project(cam)
    open = id === 'watch'
    mag = zoom = 1
    handPage = 0
    returning = false
    blend = 0
    y = 0
    orient()
    x = tx
    y = ty
    framing = layoutScale = 0
    anchor.set(0, 0)
    heldItem = group(spin)
    heldItem.add(source)
    source.position.set(0, 0, 0)
    source.rotation.set(0, 0, 0)
    source.scale.setScalar(1)
    if (source.userData.contact) source.userData.contact.visible = false
    if (id === 'letter') obj.envelopeUnderWatch(false)
    if (id === 'watch') {
      obj.contact.visible = false
      obj.links.visible = false
    }
    if (id === 'bag') {
      obj.identity.visible = false
      source.add(obj.identity)
      obj.identity.position.set(0.003, 0.1898, 0.005)
      obj.identity.rotation.set(-PI / 2, 0, 0)
    }
    if (id === 'watch' && !discover.has('watch')) reflect(discover.has('clock') ? 51 : 61)
    if (id === 'ticket' || id === 'watch') log(id)
    actions()
  }
  function seatCase() {
    if (!handoff) return
    const rest = handoff.rest,
      bag = obj.bag
    rest.parent.add(bag)
    bag.position.copy(rest.pos)
    bag.quaternion.copy(rest.rot)
    bag.scale.copy(rest.s)
    obj.lid.rotation.x = 0
    handoff = null
  }
  function takeCard() {
    const rest = home,
      bag = obj.bag,
      card = obj.identity
    const start = bag.getWorldPosition(new V()),
      from = bag.getWorldQuaternion(new T.Quaternion())
    const size = bag.getWorldScale(new V()).x
    const end = new V(projected.x * eyeCam.aspect * 0.325, projected.y * 0.325, -1)
    const place = card.getWorldPosition(new V()),
      turn = card.getWorldQuaternion(new T.Quaternion())
    const angle = obj.lid.rotation.x
    restore()
    obj.identity.visible = true
    inspect('identity')
    stage.add(bag)
    bag.position.copy(start)
    bag.scale.setScalar(size)
    bag.quaternion.copy(from)
    obj.lid.rotation.x = angle
    handoff = {
      start,
      end,
      from,
      to: rest.rotation,
      size,
      finalSize: rest.scale,
      rest,
      card: place,
      turn,
      cardSize: size,
      angle,
    }
  }
  function restore() {
    if (!id) return
    seatCase()
    if (id === 'identity') obj.identity.visible = false
    if (id === 'bag') {
      obj.identity.visible = false
      room.add(obj.identity)
      obj.identity.position.set(-0.36, 0.738, -1.232)
      obj.identity.rotation.set(-PI / 2, -0.29, 0, 'YXZ')
      obj.lid.rotation.x = 0
    }
    if (id === 'watch') {
      obj.contact.visible = obj.links.visible = true
      obj.cover.rotation.y = -1.88
    }
    if (source.userData.contact) source.userData.contact.visible = true
    if (id === 'pen') {
      obj.stopper.position.x = 0
      obj.stopper.rotation.y = 0
    }
    if (id === 'letter') {
      obj.envelopeUnderWatch(true)
      unseal(0)
    }
    obj.flexPaper(id, 0, 0)
    if (id === 'article') obj.turnPage(-PI)
    if (id === 'letter') obj.flap.rotation.x = 0
    home.parent.add(source)
    source.position.copy(home.pos)
    source.quaternion.copy(home.rot)
    source.scale.copy(home.s)
    spin.remove(heldItem)
    id = ''
    zoom = 1
    held.amount = 0
    blend = 0
    returning = false
    actions()
    translations()
  }
  function act() {
    if (!id || returning) return
    if (id === 'bag' && open) {
      handlingSound('bagClose', 0.36)
      takeCard()
      return
    }
    if (id === 'journal') {
      book('notes')
      return
    }
    if (id === 'article' && open) {
      if (cos(ty) < 0.4) {
        handlingSound(id)
        orient()
        mag = 1
        handPage = 0
        actions()
        return
      }
      if (inquiry.solved) {
        reflect(53)
        return
      }
      narrator.stop()
      state = 'memory'
      translations()
      mag = 1
      ty = Math.round(y / (2 * PI)) * 2 * PI
      tx = 0
      elapsed = 0
      el('hud').hidden = true
      close()
      snd.fade(0.02)
      snd.sound('memory')
      return
    }
    if (!['bag', 'article', 'letter', 'watch', 'pen'].includes(id)) {
      flip()
      return
    }
    open = !open
    if (id === 'bag') handlingSound('bagOpen')
    else if (id === 'pen') handlingSound(open ? 'uncap' : 'recap')
    else if (id !== 'letter' || !open) handlingSound(id)
    if (id === 'article') {
      if (open && !inquiry.solved) reflect(62, 780)
      else narrator.stop()
    }
    if (id === 'letter') {
      if (open) readLetter(1, 920)
      else narrator.stop()
    }
    orient()
    handPage = 0
    mag = 1
    if (open) log(id)
    actions()
  }
  function back() {
    if (!el('leaf').hidden) {
      close()
      return
    }
    if (state === 'memory') {
      if (walk.active && lesson.guided) return
      if (inquiry.time.active) {
        inquiry.time.key('Escape')
        return
      }
      reset()
      return
    }
    if (id) {
      if (returning) return
      drag = false
      returning = true
      narrator.stop()
      if (id === 'bag' && open) handlingSound('bagClose', 0.28)
      else if (id === 'pen' && open) handlingSound('recap')
      else handlingSound(id)
      open = id === 'watch'
      actions()
    } else {
      if (standing) snd.sound('rise')
      standing = false
      keys.clear()
      rot.copy(initial)
      zoom = 1
    }
  }
  let drag = false,
    moved = false,
    px = -1,
    py = -1,
    sx = 0,
    sy = 0
  const pointer = new T.Vector2()
  function surfaceAction(a: number, b: number) {
    if (!id || blend < 0.96 || returning || drag || a < 0 || state !== 'room' || !el('leaf').hidden) return ''
    ray.setFromCamera(pointer.set((a / innerWidth) * 2 - 1, 1 - (b / innerHeight) * 2), eyeCam)
    source.updateWorldMatrix(true, false)

    if (id === 'article' && open && cos(y) > 0.4) {
      const hit = ray.intersectObject(obj.printedFace)[0]?.uv
      if (!hit) return ''
      const u = hit.x * 1600,
        v = (1 - hit.y) * 2144
      return u >= 53 && u <= 1173 && v >= 1125 && v <= 1830 ? '삽화 들여다보기' : ''
    }
    if (!['ticket', 'letter', 'identity', 'journal', 'watch', 'article', 'bag', 'pen'].includes(id)) return ''
    if (id === 'bag' && open) {
      return ray.intersectObject(obj.identity, true).length ? '명함 꺼내기' : ''
    }
    if (!ray.intersectObject(source, true).length) return ''
    if (id === 'pen') return open ? '뚜껑 끼우기' : '뚜껑 빼기'
    if (id === 'watch') return open ? '뚜껑 닫기' : '뚜껑 열기'
    if (id === 'letter') return open ? '편지 접기' : openedOnce ? '편지 꺼내기' : '봉인 열기'
    if (id === 'bag') return '잠금쇠 열기'
    if (id === 'article') return open ? '기사 면으로 돌리기' : '신문 펼치기'
    if (id === 'journal') return '기록 읽기'
    return '뒤집기'
  }
  let pointed: HTMLElement | null = null
  let activeButton: HTMLElement | null = null
  function cursor(text: string) {
    const tag = el('tag')
    const button = id && text ? el(text === '뒤집기' ? 'turn' : 'primary') : null
    if (button !== activeButton) {
      activeButton?.classList.remove('targeted')
      button?.classList.add('targeted')
      activeButton = button
    }
    tag.hidden = !!id || !text
    el('aim').classList.toggle('inspectable', !!text && !id)
    const lens = !drag && (text || (walk.active && inquiry.inspectable))
    canvas.style.cursor = drag ? 'grabbing' : lens ? 'var(--lens) 14 14, zoom-in' : 'grab'
    if (!id && text) pointLabel(tag, text, px, py)
  }
  function pick(a: number, b: number) {
    if (a < 0 || id || state !== 'room' || drag || !el('leaf').hidden) return ''
    ray.setFromCamera(new T.Vector2((a / innerWidth) * 2 - 1, 1 - (b / innerHeight) * 2), cam)
    const h = ray.intersectObjects(rayObjects, true)[0]
    if (!h) return ''
    for (const volume of blockers) {
      if (ray.ray.intersectBox(volume, collision) && collision.distanceTo(ray.ray.origin) < h.distance - 0.003)
        return ''
    }
    let o: any = h.object
    while (o) {
      let match = names.find((k) => obj[k] === o)
      if (match) {
        if (match === 'bag' && (!obj.bag.visible || takingBag)) return ''
        if (match === 'door') {
          const { origin, direction } = ray.ray
          const z = origin.z + ((-1.13 - origin.x) * direction.z) / direction.x
          if (z < -0.932 || z > -0.295) return ''
        }
        return match
      }
      o = o.parent
    }
    return ''
  }
  function widget() {
    const node = document.elementFromPoint(px, py)
    return node?.closest('button') as HTMLButtonElement | null
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || (inquiry.busy && state !== 'station') || paused || meeting || openingFolio || folio) return
    if (walk.active || state === 'station') {
      if (!locked() && inquiry.time.selected) inquiry.time.hover(e.clientX, e.clientY)
      if (inquiry.time.active && inquiry.time.down()) {
        if (!locked()) canvas.setPointerCapture(e.pointerId)
        return
      }
      if (freeLook) {
        if (!following()) lock()
        else inquiry.pick()
        return
      }
      sx = px = e.clientX
      sy = py = e.clientY
      moved = false
      drag = true
      canvas.setPointerCapture(e.pointerId)
      return
    }
    if (freeLook && !locked()) {
      if (state === 'room') lock()
      return
    }
    if (locked() && browsing()) {
      const button = widget()
      if (button) {
        button.click()
        return
      }
      if (!el('leaf').hidden) {
        if (document.elementFromPoint(px, py) === el('leaf')) close()
        return
      }
    }
    if (state !== 'room' || !el('leaf').hidden || returning) return
    if (!id && freeLook) {
      inspect(pick(innerWidth / 2, innerHeight / 2))
      return
    }
    if (!locked()) {
      px = e.clientX
      py = e.clientY
      canvas.setPointerCapture(e.pointerId)
    }
    drag = true
    moved = false
    sx = px
    sy = py
  }
  canvas.onpointermove = (e) => {
    if (!freeLook && inquiry.time.grip) {
      inquiry.time.move(e.movementX, e.movementY)
      px = e.clientX
      py = e.clientY
      return
    }
    if (!freeLook) {
      if (inquiry.time.selected) inquiry.time.hover(e.clientX, e.clientY)
      moveTo(e.clientX, e.clientY)
    }
  }
  function moveTo(a: number, b: number) {
    let dx = a - px,
      dy = b - py
    px = a
    py = b
    if (walk.active || state === 'station') {
      if (drag && (state === 'station' || !lesson.guided || lesson.seeking)) {
        if (Math.hypot(px - sx, py - sy) > 4) moved = true
        const stage = state === 'station' ? inquiry.platform : walk
        stage.look(dx * preferences.sensitivity, dy * preferences.sensitivity)
      }
      return
    }
    if (!drag) {
      moved = false
      if (id) cursor(surfaceAction(px, py))
      return
    }
    if (Math.hypot(px - sx, py - sy) > 4) moved = true
    if (id) {
      const was = canRead(),
        front = cos(ty) >= 0.4
      ty += dx * 0.009
      tx = id === 'tea' ? clamp(tx + dy * 0.009, -0.12, 1.27) : clamp(tx + dy * 0.009, -1.53, 1.53)
      if ((id === 'identity' && was !== canRead()) || (id === 'article' && front !== cos(ty) >= 0.4)) actions()
    } else {
      const gain = 0.0033 * preferences.sensitivity
      rot.y -= dx * gain
      rot.x = clamp(rot.x - dy * gain, -1.54, 1.48)
    }
  }
  canvas.onpointerup = (e) => {
    if (e.button !== 0) return
    if (inquiry.time.grip) {
      inquiry.time.up()
      return
    }
    if (!drag) return
    drag = false
    if (walk.active || state === 'station') {
      if (!moved && (state === 'station' || !inquiry.busy)) inquiry.pick(e.clientX, e.clientY)
      return
    }
    if (!moved && !id) inspect(pick(e.clientX, e.clientY))
    else if (!moved && surfaceAction(locked() ? px : e.clientX, locked() ? py : e.clientY)) {
      cursor('')
      act()
    }
  }
  canvas.onpointercancel = () => {
    drag = false
    inquiry.time.cancel()
  }
  window.addEventListener('contextmenu', (e) => e.preventDefault())
  bindBack(window, () => {
    if (meeting || paused || folio || openingFolio) return
    if (state === 'wake') {
      elapsed = 5
      return
    }
    if (state !== 'room' && state !== 'memory' && state !== 'station') return
    if (inquiry.busy || inquiry.time.active) {
      inquiry.key('Escape', walk.active, false)
      return
    }
    back()
  })
  canvas.onwheel = (e) => {
    if (inquiry.busy || meeting || paused || folio || openingFolio) return
    if (walk.active) {
      e.preventDefault()
      if (!inquiry.time.wheel(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1)))
        walk.focus(e.deltaY)
      return
    }
    if (locked() && !el('leaf').hidden) {
      e.preventDefault()
      const scroller = el('book').querySelector('.reader') || el('book')
      scroller.scrollTop += e.deltaY
      return
    }
    if (state !== 'room' || !el('leaf').hidden || returning) return
    if (!id) {
      zoom = clamp(zoom + e.deltaY * 0.001, 0.5, 1.2)
      return
    }
    const paper = ['article', 'ticket', 'identity', 'letter'].includes(id)
    if (mag <= 1.01 && e.deltaY < 0) {
      const u = (((locked() ? px : e.clientX) / innerWidth) * 2 - 1) * cam.aspect,
        v = 1 - (2 * (locked() ? py : e.clientY)) / innerHeight
      anchor.set(clamp(u - box.position.x / 0.325, -0.58, 0.58), clamp(v - box.position.y / 0.325, -0.64, 0.64))
      if (!paper) anchor.set(0, 0)
    }
    mag = clamp(mag * Math.exp(-e.deltaY * 0.001), 0.7, paper ? 2.46 : 1.84)
  }
  bindKeyboard({
    blocked: () => !!(openingFolio || folio || paused || meeting),
    stage: () => state,
    full,
    begin,
    skipWake: () => {
      elapsed = 5
    },
    inquiry: (k) => {
      if (k === 'KeyH' && !inquiry.solved && el('leaf').hidden) {
        remind()
        return true
      }
      const cue = el('leaf').hidden ? letterCue() : Number(el('book').querySelector<HTMLElement>('[data-narrate]')?.dataset.narrate)
      if (cue && (k === 'KeyV' || k === 'KeyM')) {
        if (k === 'KeyM') audio()
        else toggleReading(cue)
        return true
      }
      return inquiry.key(k, walk.active, !id && state === 'room' && el('leaf').hidden)
    },
    pause,
    canBack: () => state === 'memory' || !!id || !el('leaf').hidden,
    back,
    studyReady: () => walk.active,
    walking: () => walk.active,
    leaveLook() {
      if (!freeLook || locked() || requesting) return false
      freeLook = false
      wanted = false
      windowLook = false
      return true
    },
    interview: () => corridor(false, lesson.guided ? 'M' : ''),
    journal: () => void showFolio(true),
    enterStudy,
    pressed: keys,
    reading: () => !el('leaf').hidden,
    dismiss(clear) {
      if (clear) parentNote = false
      close()
    },
    audio,
    book,
    toggleHud: () => {
      el('hud').hidden = !el('hud').hidden
    },
    item: () => id,
    use: () => (id ? act() : inspect(hover)),
    returning: () => returning,
    flip,
    canRead,
    translate: toggle,
    more: () => {
      if (small()) more()
    },
    blur() {
      inquiry.time.cancel()
      unlock()
      drag = false
      hover = ''
      px = py = -1
    },
  })
  canvas.onpointerenter = (e) => {
    if (walk.active && !freeLook && !drag) {
      px = e.clientX
      py = e.clientY
    }
  }
  canvas.onpointerleave = () => {
    if (!locked() && !drag && !walk.active) {
      px = py = -1
      cursor('')
    }
  }
  let seal = 0,
    openedOnce = false
  function unseal(t: number) {
    const intact = !openedOnce
    const drawing = seal < 0.31 && t >= 0.31
    seal = t
    openedOnce = obj.breakSeal(t)
    if (intact && openedOnce) handlingSound('wax')
    if (drawing) handlingSound('extract')
    const a = smooth(t / 0.245),
      out = smooth((t - 0.31) / 0.3),
      raised = smooth((t - 0.66) / 0.34)
    const away = out - raised
    obj.flap.rotation.x = -a * (PI + 0.162)
    obj.flap.position.z = 0.00283 - 0.00286 * smooth((a - 0.4) / 0.55)
    obj.envelope.position.set(-0.042 * raised, -away * 0.115 - raised * 0.062, -raised * 0.028)
    obj.envelope.rotation.z = 0.216 * raised
    obj.insert.position.set(0, 0.167 * away, 0.001 + 0.006 * smooth((t - 0.61) / 0.05))
    obj.insert.rotation.x = 0.047 * raised
  }
  function lift(dt: number, t: number) {
    blend = clamp(blend + (returning && !handoff ? -2.84 : 2.32) * dt, 0, 1)
    if (returning && blend === 0) {
      restore()
      return
    }
    const b = (held.amount = smooth(blend)),
      lerp = 1 - Math.exp(-dt * 12)
    zoom += (mag - zoom) * lerp
    x += (tx - x) * lerp
    y += (ty - y) * lerp
    if (id === 'identity' && cos(y) < -0.67) log(id)
    let isArticle = id === 'article',
      isDoc = id === 'letter' || id === 'ticket' || id === 'identity'
    const split = small(),
      wide = !!(isDoc || (isArticle && split)),
      onSide = wide && translate && innerWidth / innerHeight > 0.89
    const detail = smooth((zoom - 1) / 0.26)
    framing += ((onSide ? 1 : 0) - framing) * (blend < 0.1 ? 1 : lerp)
    const asp = cam.aspect,
      k = 0.325,
      tx0 = framing * 0.399 * (1 - detail)
    let scale =
      ((id === 'letter' && open
        ? 0.728
        : id === 'article' && open
          ? 0.84
          : id === 'ticket' || id === 'identity'
            ? 0.59
            : 0.756) *
        k *
        2) /
      extent[id]
    if (isArticle && open && translate) scale = Math.min(scale, (k * (split ? 0.91 : 0.704) * asp) / 0.624)
    if (isDoc && translate)
      scale = Math.min(scale, (k * 0.91 * asp) / (id === 'ticket' ? 0.16 : id === 'letter' ? 0.2 : 0.116))
    if (id === 'letter')
      scale *= 1 - 0.365 * smooth((seal - 0.012) / 0.205) * (1 - smooth((seal - 0.62) / 0.38))
    if (id === 'pen') scale = Math.min(scale, (k * asp * 1.61) / 0.213)
    layoutScale = layoutScale ? T.MathUtils.lerp(layoutScale, scale, lerp) : scale
    scale = layoutScale * zoom
    const dest = state === 'memory' ? smooth(elapsed / 2.46) : 0
    scale = T.MathUtils.lerp(scale, (0.651 * Math.max(asp, 16 / 9)) / 0.212, dest)
    const fold = (1 + cos(obj.fold.rotation.y)) * 0.5
    const offset =
      id === 'pen'
        ? [-0.5 * obj.stopper.position.x, 0, 0]
        : id === 'bag'
          ? [0, -0.201 + 0.00833 * obj.lid.rotation.x, 0]
          : id === 'watch'
            ? [-obj.cover.rotation.y * 0.00957, -0.004, 0]
            : id === 'article'
              ? [0.156 * fold - 0.1182 * dest, 0.075 * dest, 0]
              : id === 'tea'
                ? [0, -0.044, 0]
                : id === 'letter'
                  ? [
                      0,
                      -0.012 * smooth(seal / 0.24) -
                        0.047 * smooth(seal / 0.21) * (1 - smooth((seal - 0.25) / 0.26)),
                      0,
                    ]
                  : [0, 0, 0]
    heldItem.position.set(...(offset as [number, number, number])).multiplyScalar(b)
    const arc = Math.sin(b * PI)
    spin.rotation.set(
      x - 0.113 * arc,
      y + arc * 0.096,
      (0.009 - 0.082 * framing) * (1 - dest) - 0.045 * arc,
      'XYZ',
    )
    if (isArticle || id === 'letter') {
      const hold = smooth(b) * (1 - dest)
      spin.rotation.y += (0.096 + 0.007 * sin(t * 1.7)) * hold
      spin.rotation.x += 0.009 * cos(t * 1.38) * hold
      spin.rotation.z += ((isArticle ? -0.041 : 0.023) + 0.004 * sin(t * 2.3)) * hold
    }
    if (b < 1) spin.quaternion.slerp(home.rotation, 1 - b)
    box.position.set(
      k * asp * T.MathUtils.lerp(projected.x, tx0 * (1 - dest), b),
      k * T.MathUtils.lerp(projected.y, 0.104 * (1 - dest), b),
      -1,
    )
    box.position.y += arc * 0.032
    const pan = k * b * Math.max(0, zoom - 1) * (1 - dest)
    box.position.x -= pan * anchor.x
    box.position.y -= pan * anchor.y
    box.scale.setScalar(T.MathUtils.lerp(home.scale, scale, b))
    obj.lid.rotation.x += ((open && id === 'bag' ? -1.92 : 0) - obj.lid.rotation.x) * lerp * 0.72
    if (handoff) {
      const h = handoff,
        bag = obj.bag
      const f = smooth((blend - 0.18) / 0.82)
      bag.position.lerpVectors(h.start, h.end, f)
      bag.position.z -= 0.19 * Math.sin(f * PI)
      bag.quaternion.slerpQuaternions(h.from, h.to, f)
      const recession = 1 + 0.95 * f
      bag.position.multiplyScalar(recession)
      bag.scale.setScalar(T.MathUtils.lerp(h.size, h.finalSize, f) * recession)
      obj.lid.rotation.x = h.angle * (1 - smooth((blend - 0.28) / 0.66))
      if (f === 1) seatCase()
      else {
        held.amount = 1
        box.position.lerpVectors(h.card, box.position, b)
        box.position.y += 0.084 * arc
        box.position.z += 0.096 * arc
        box.scale.setScalar(T.MathUtils.lerp(h.cardSize, scale, b))
        spin.rotation.set(x, y, 0.009 - 0.082 * framing, 'XYZ')
        spin.quaternion.slerp(h.turn, 1 - b)
      }
    }
    if (id === 'bag') obj.identity.visible = open || obj.lid.rotation.x < -0.04
    if (id === 'watch') obj.cover.rotation.y += ((open ? -1.88 : 0) - obj.cover.rotation.y) * lerp
    if (id === 'article') {
      const goal = open ? 0 : -PI,
        angle = obj.fold.rotation.y
      if (angle !== goal)
        obj.turnPage(Math.abs(goal - angle) < 0.0001 ? goal : angle + (goal - angle) * lerp * 0.59)
    }
    if (id === 'pen') {
      obj.stopper.rotation.y += ((open ? -3.75 : 0) - obj.stopper.rotation.y) * lerp * 0.75
      obj.stopper.position.x += ((open ? -0.069 : 0) - obj.stopper.position.x) * lerp * 0.49
    }
    if (id === 'letter') {
      unseal(clamp(seal + (open ? 0.925 : returning ? -3.8 : -1.29) * dt, 0, 1))
    }
    obj.flexPaper(
      id,
      b * (isArticle ? fold : id === 'letter' ? smooth((seal - 0.54) / 0.46) : 1),
      y + 0.4 * x + 2 * (ty - y) + 0.42 * sin(t * 2.4) + 0.2 * sin(t * 4.9),
    )
    translations()
    positionTranslation(
      blend,
      detail,
      id === 'letter' ? smooth((seal - 0.66) / 0.33) : 1,
    )
  }
  function positionTranslation(amount: number, detail: number, reveal = 1) {
    for (let side of ['verso', 'recto']) {
      let a = el(side)
      a.style.opacity = String(smooth((amount - 0.64) * 3.3) * (1 - detail) * reveal)
    }
  }
  const step = new V(),
    up = new V(0, 1, 0)
  let travelled = 0,
    stride = 0,
    lastDist = 0,
    walkMix = 0
  const walkTarget = new V()
  function update(dt: number, t: number, distance: number) {
    let eyeBlur = 0
    if (state === 'photo') return 0
    focusObject.current = null
    inquiry.tick(
      dt,
      !paused && !folio && !meeting && !openingFolio,
      walk.active,
      !id && state === 'room' && el('leaf').hidden,
    )
    if (studyItem?.id === 'G') el('turn')?.classList.toggle('guided', lesson.seeking)
    if (reminder.textContent && (paused || meeting || inquiry.solved || openingFolio)) reminder.textContent = ''
    const exploring = (state === 'room' && !id || walk.active && !lesson.guided) &&
      !paused && !folio && !meeting && !openingFolio && !inquiry.busy && !inquiry.solved &&
      !inquiry.time.active && !narrator.active && el('leaf').hidden && !document.hidden
    const showRecall = reminderTimer.tick(dt, discover.size + seenEvidence.size + traced.size + interviews.size + caseProgress, exploring)
    el('hint').lastElementChild!.toggleAttribute('hidden', !showRecall)
    inquiry.offerHint(showRecall)
    if (inquiry.phase === 'bag' || inquiry.phase === 'door')
      rolling = Math.max(0, rolling - dt * (inquiry.phase === 'door' ? 1.4 : 0.43))
    if (state === 'station') return 0
    if (state === 'room' && reveal > 0) {
      reveal = Math.max(0, reveal - dt)
      ink.chapter = smooth(reveal / 0.925)
    }
    elapsed += dt
    if (state === 'wake') {
      const a = smooth((elapsed - 1.44) / 1.85)
      eyeBlur = 1 - smooth((elapsed - 1.95) / 1.88)
      el('veil').style.opacity = String(1 - a)
      el('veil').style.clipPath = 'inset(0)'
      if (elapsed > 3.89) {
        el('veil').hidden = true
        state = 'room'
        reflect(54, 100)
        elapsed = 0
        el('hud').hidden = false
      }
    }
    if (state === 'memory') {
      ink.chapter = Math.max(
        smooth((elapsed - 1.63) / 0.83) * (1 - smooth((elapsed - 2.46) / 1.08)),
        inquiry.reveal,
      )
      el('veil').hidden = true
      if (!walk.active && elapsed >= 3.72) enterStudy()
      if (walk.active) {
        const { position } = obj.study.lens
        const { x, z } = position
        if ((!lesson.guided || lesson.seeking) && !folio && !openingFolio && !meeting && !inquiry.busy && !inquiry.time.assist)
          walk.move(keys, dt, cam.aspect)
        snd.journey('study', dt, position.x !== x || position.z !== z)
      }
    }
    if (state === 'room' || state === 'wake') {
      if (dt > 0) {
        snd.listen(doorOpen, clamp(-eye.x, 0, 1), (distance - lastDist) / dt)
        snd.tick(t, eye.distanceTo(obj.clock.position), id === 'watch', rot.y)
      }
      snd.roll(distance)
    }
    lastDist = distance
    const aiming = freeLook && !id && state === 'room' && !inquiry.busy && el('leaf').hidden
    el('hint').hidden = !!id || state !== 'room' || inquiry.solved || paused || !!folio || openingFolio
    el('aim').hidden = !aiming || !following()
    canvas.classList.toggle('window-look', windowLook && !!(aiming || walk.active))
    el('resume').hidden =
      inquiry.busy ||
      meeting ||
      !!folio ||
      openingFolio ||
      !freeLook ||
      (state !== 'room' && !walk.active) ||
      following() ||
      !el('leaf').hidden
    const timelineCursor = inquiry.time.selected && (inquiry.time.assist || py > innerHeight * 0.82)
    const virtual = ((locked() && browsing()) || (following() && timelineCursor)) && !returning && !paused
    pointerOverlay.hidden = !virtual
    if (virtual) {
      if (px < 0) centrePointer()
      pointerOverlay.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)'
    }
    const target = virtual ? widget() : null
    if (pointed !== target) {
      pointed?.classList.remove('pointed')
      pointed = target
      pointed?.classList.add('pointed')
    }
    if (virtual) pointerOverlay.classList.toggle('hot', !!target || inquiry.time.overEvent)
    let movedDistance = 0
    if (id && !walk.active) lift(dt, t)
    if (takingBag) {
      if (obj.bag.visible) {
        takingBag += dt
        const lift = smooth(takingBag / 0.46),
          lower = smooth((takingBag - 0.36) / 0.57)
        obj.bag.position.copy(luggageOrigin)
        obj.bag.position.x -= 0.15 * lift
        obj.bag.position.y += 0.34 * lift - 1.57 * lower
        obj.bag.position.z += 0.59 * lift + 0.74 * lower
        obj.bag.rotation.z = -0.11 * Math.sin(lift * PI)
        obj.bag.visible = takingBag < 0.94
      }
      obj.cushion.step(dt, true, takingBag, false)
    } else if (handoff) obj.cushion.step(dt, true, 1 - blend, true)
    else obj.cushion.step(dt, id === 'bag', blend, returning)
    if (!id && state === 'room' && el('leaf').hidden) {
      const z = Number(keys.has('KeyS')) - Number(keys.has('KeyW')),
        x = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
      if ((x || z) && !standing) {
        standing = true
        snd.sound('rise')
        eye.set(-0.24, 1.592, 0.687)
      }
      if (standing) {
        step
          .set(x, 0, z)
          .normalize()
          .applyAxisAngle(up, rot.y)
          .multiplyScalar(dt * 0.91)
        let a = clamp(eye.x + step.x, -0.99, 0.91),
          b = clamp(eye.z + step.z, -0.817, 0.836)
        if (eye.z > -0.14) a = Math.min(a, -0.08)
        if (eye.z > -0.085) a = Math.max(a, -0.4)
        if (a > -0.08) b = Math.min(b, -0.14)
        if (a < -0.4) b = Math.min(b, -0.085)
        movedDistance = Math.hypot(a - eye.x, b - eye.z)
        travelled += movedDistance
        if (travelled > stride) {
          snd.step(a > -0.63 && a < 0.63)
          stride = travelled + 0.399
        }
        eye.set(a, 1.595, b)
      } else eye.copy(start)
      if (towardsDoor && standing) {
        towardsDoor += dt
        const gain = (1 - Math.exp(-dt * 7)) * smooth(towardsDoor / 0.44)
        rot.y += Math.atan2(cos(rot.y), sin(rot.y)) * gain
        rot.x += (-0.16 - rot.x) * gain
        eye.x += (-0.29 - eye.x) * gain
        eye.z += (-0.591 - eye.z) * gain
        if (towardsDoor >= 0.86 || x || z) towardsDoor = 0
      }
      if (freeLook) {
        px = following() ? innerWidth / 2 : -1
        py = innerHeight / 2
      }
      hover = paused || meeting || folio || openingFolio ? '' : pick(px, py)
      if (hover) focusObject.current = obj[hover]
      cursor(hover ? ids[hover] : '')
    } else if (!id || returning || drag || blend < 0.95 || !el('leaf').hidden || state !== 'room') cursor('')
    else if (px >= 0 && (!moved || Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(zoom - mag) > 0.001))
      cursor(surfaceAction(px, py))
    if (virtual) pointerOverlay.classList.toggle('inspectable', !target && !!activeButton && !drag)
    const follow = 1 - Math.exp(-dt * 8)
    walkMix += ((movedDistance > 0.0001 ? 1 : 0) - walkMix) * follow
    const gait = (travelled * 2 * PI) / 0.399
    walkTarget.copy(eye)
    walkTarget.y += walkMix * (0.012 * sin(gait - 0.4) - 0.002)
    walkTarget.x += walkMix * 0.012 * cos(gait * 0.5)
    cam.position.lerp(walkTarget, follow)
    cam.rotation.copy(rot)
    if (!id) {
      cam.rotation.z += 0.0017 * sin(t * 3.4) + 0.0038 * walkMix * sin(gait * 0.5)
      cam.rotation.x += 0.0011 * sin(t * 4.1) - eyeBlur * 0.08
    }
    cam.fov += ((id ? 66 : 66 * zoom) - cam.fov) * follow
    cam.updateProjectionMatrix()
    obj.door.position.z += ((doorOpen ? -0.059 : -0.615) - obj.door.position.z) * follow
    return eyeBlur
  }
  return {
    update,
    prepareTools(stock: unknown) {
      return Promise.allSettled([
        prepareFolio({
          cache: folioCache,
          report: inquiry.report,
          heard: interviews,
          seen: seenEvidence,
          traced,
          study: obj.study,
          narrator,
          muted: snd.muted,
        }, stock),
        inquiry.time.warmup(),
        Promise.resolve().then(() => prepareInterview(stock)),
      ])
    },
    preferences,
    get platform() {
      return inquiry.platform
    },
    get rolling() {
      return rolling
    },
    get paused() {
      return paused
    },
    get onTitle() {
      return state === 'title'
    },
    get folioCovered() {
      return !!folio && !folio.inspecting && folio.state.angle > 0.18
    },
    get recallTime() {
      return Math.max(0, elapsed - 3.47)
    },
    get dissolve() {
      return 1 - smooth((elapsed - 2.46) / 1.25)
    },
    get inStudy() {
      return state === 'memory' && elapsed >= 2.46
    },
    photo() {
      if (id) restore()
      state = 'photo'
      el('game').hidden = true
    },
  }
}
