import { pointLabel, glyph, legend } from '../presentation/commands'
import { focusObject } from '../engine/render/contour'
import callout from '../presentation/callout.css?inline'
import { findings } from '../cases/blake/conclusion.js'
import { createReport } from './report.js'
import * as T from 'three'
import css from './field.css?inline'
import fibre from '../presentation/folio/assets/letterpress.webp?inline'
import { evidenceMarkers } from '../scenes/study/markers'
import { knifeStand } from './trace'
import { handleInspection, inHand } from './inspection'
import { temporal } from './time'
import { studySound } from './studySound'
import { folioAudio } from '../presentation/folio/sound'
import { text, exhibits } from '../cases/blake/proof'
import { reconstruction } from './resolution'
import { prepareCorridor, journey } from './journey'
import journeyStyle from './journey.css?inline'
const { smoothstep, clamp } = T.MathUtils
const btn = (id, label, cls = '') =>
  '<button data-act="' + id + '" class="' + cls + '">' + label + '</button>'
export function field(ctx) {
  const { study, seen, heard, snd } = ctx,
    { lens, props, personal } = study
  const tray = knifeStand(study)
  const { lesson } = ctx
  const markers = evidenceMarkers(study.study)
  markers.stand.visible = false
  const host = document.createElement('div'),
    root = host.attachShadow({ mode: 'open' })
  host.dataset.inquiry = ''
  host.style.setProperty('--paper', 'url(' + fibre + ')')
  root.innerHTML =
    '<style>' +
    css + callout + journeyStyle +
    '</style><div id="hud" hidden><i id="sight"></i><div class="callout" id="hit"></div><div id="objective"></div><footer id="tools" class="controls">' +
    legend([
      ['mouse', 'E', '조사'],
      ['clock', 'Q', '시간 조사'],
      ['witness', 'I', '심문'],
      ['notes', 'N', '수첩'],
      ['pause', 'P', '일시정지'],
      ['recall', 'H', '단서 떠올리기'],
    ]) +
    '</footer></div><div id="time" hidden><figure></figure><strong></strong><output class="callout"></output><footer class="controls"></footer></div><div id="modal"></div>'
  document.body.append(host)
  const get = (id) => root.getElementById(id),
    hud = get('hud'),
    modal = get('modal')
  const hit = get('hit'),
    objective = get('objective'),
    tools = get('tools'),
    timeLabel = get('time').querySelector('output')
  const sounds = studySound(snd)
  const fx = folioAudio(snd.muted, () => {})
  let muted = snd.muted
  let mode = '',
    resume = false,
    cleanup,
    update,
    clock,
    view,
    hand,
    solved = false,
    sceneTime = 0,
    arrived = false,
    finishCount = 0,
    phase = '',
    life = 0
  const reportSheet = createReport(seen, heard, ctx.progress, ctx.traced),
    v = new T.Vector3()
  const show = (node, value) => {
    if (node.textContent !== value) node.textContent = value
  }
  const title = (s, t) => '<em>' + s + '</em><h2>' + t + '</h2>'
  const pages = (l, r) => '<div class="pages"><section>' + l + '</section><section>' + r + '</section></div>'
  const medical = ['medical', '검시서']
  const note = (id) => (id === 'medical' ? medical : exhibits.find((x) => x[0] === id))
  function change(m) {
    if (m) time.lower(true)
    if (!mode) {
      resume = ctx.locked()
      ctx.unlock()
      hud.hidden = true
    }
    cleanup?.()
    cleanup = update = null
    mode = m
    host.dataset.inquiry = m
    modal.replaceChildren()
    modal.scrollTop = 0
  }
  function leave() {
    const relock = resume
    change('')
    if (relock) ctx.lock()
  }
  function record(id, rewind = false) {
    const fresh = !seen.has(id) || (rewind && !ctx.traced.has(id))
    if (rewind) ctx.traced.add(id)
    seen.add(id)
    if (id === 'G' || id === 'D') ctx.lastClue(id)
    if (fresh) fx.foley('write')
  }
  function timepiece() {
    if (!clock) {
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
      document.createDocumentFragment().append(renderer.domElement)
      clock = { renderer, source: ctx.watch, env: study.study.environment, audio: fx, field: true }
    }
    return clock
  }
  let opening = 1, destination = 1
  const marks = {
    ...personal.marks,
    G: props.glasses, D: props.plate, handle: props.handle, K: props.knife, F: props.stains,
    medical: tray.report, A: study.study.getObjectByName('transfer'), L: study.study.getObjectByName('letterToPolice'),
  }
  const handle = ['handle', '문손잡이']
  const plate = ['D', '황동판']
  const lamp = new T.PointLight(0xffecca, 0, 2.12)
  study.study.add(lamp)
  const time = temporal(ctx, root, tray, timepiece, record, fx, target, lamp)
  let hingeMoving = false
  const doorPan = () => clamp(props.door.localToWorld(v.set(0, 1.085, 1.05)).project(lens).x, -0.72, 0.72)
  function swing(dt) {
    if (opening === destination) return
    const next = T.MathUtils.damp(opening, destination, 5, Math.min(dt, 0.045))
    const amount = Math.abs(next - destination) < 0.002 ? destination : next
    if (!study.walk.clearDoor(amount)) return
    if (!hingeMoving && amount !== opening) {
      hingeMoving = true
      sounds.play('open', !destination, doorPan())
    }
    if (opening > 0.027 && amount <= 0.027) sounds.play('latch', false, doorPan())
    opening = amount
    props.poseDoor(opening)
    props.door.updateMatrixWorld()
  }
  function inspect(id) {
    const keepsake = personal.items[id]
    if ((!keepsake && !note(id)) || solved) return
    lesson.inspect(id)
    change(id)
    const saved = lens.clone()
    const bank = id === 'A'
    const exam = id === 'medical'
    const paper = bank || id === 'L' || exam || !!keepsake?.lines
    const lines = keepsake?.lines ?? (exam ? text.K : text[id])?.slice(1)
    const fixed = id === 'D' || id === 'F'
    if (paper) fx.foley('rustle')
    else if (!fixed) sounds.play(id)
    const source = marks[id]
    const closeUp = saved.clone()
    let approach = 0
    const origin = bank && source.position.clone()
    const edges = bank ? source.parent.children.filter((o) => o.name === 'transferEdge') : []
    let pulling = false,
      elapsed = 0,
      zoom = 1,
      pitch = 0,
      yaw = 0
    modal.innerHTML =
      '<div class="caption">' +
      (bank ? btn('start', '전표 꺼내기 <kbd>E</kbd>') : '') +
      (fixed ? btn('watch', glyph('clock') + '시간 조사 <kbd>Q</kbd>') : '') +
      btn('back', glyph('back') + '<kbd>우클릭</kbd>') +
      '</div>'
    const start = modal.querySelector('[data-act=start]')
    function take() {
      if (bank) {
        source.position.copy(origin)
        edges.forEach((o) => (o.visible = true))
      }
      hand = inHand(source, id, ctx.carriage, paper)
      modal.querySelector('.caption').hidden = true
      const label = keepsake?.title ?? (bank ? '은행 이체 전표' : id === 'K' ? '단검' : note(id)[1])
      ctx.holdItem({
        id,
        title: label,
        lines: lines && [id === 'K' ? '검시서' : label, ...lines],
        paper,
        action: view,
      })
    }
    view = (k) => {
      if (k === 'back' || (k === 'save' && (hand || fixed))) {
        if (paper && hand && !exam && !keepsake) record(id)
        leave()
      } else if (k === 'watch' && lesson.allowTime) {
        leave()
        time.select(id)
      } else if (k === 'read' && hand && lines) ctx.read()
      else if (k === 'translate' && hand && paper) ctx.toggleTranslation()
      else if (k === 'resetZoom') hand.resetZoom()
      else if (k === 'start' || k === 'save') {
        if (hand) {
          hand.flip()
          if (paper) fx.foley('turn')
          else sounds.play(id, false, 0, true)
        } else if (bank && !pulling) {
          pulling = true
          start.hidden = true
          edges.forEach((o) => (o.visible = false))
          fx.foley('turn')
        }
      }
    }
    if (!fixed && !bank) take()
    if (fixed) ctx.inspectTrace(id)
    if (id === 'G' || id === 'D') record(id)
    const detach = handleInspection(
      modal,
      (dx, dy) => {
        if (hand) hand.drag(dx, dy)
        else if (fixed) {
          pitch = clamp(pitch - dy * 0.002, -0.22, 0.22)
          yaw = clamp(yaw - dx * 0.002, -0.4, 0.4)
        }
      },
      (d, x, y) => {
        if (hand) hand.wheel(d, x, y)
        else if (fixed) zoom = clamp(zoom * Math.exp(-d * 0.001), 0.8, 2)
      },
      () => view('start'),
    )
    cleanup = () => {
      detach()
      if (fixed) ctx.narrator.stop()
      if (hand) ctx.holdItem(null)
      hand?.dispose()
      hand = null
      if (bank) {
        source.position.copy(origin)
        edges.forEach((o) => (o.visible = true))
      }
      if (fixed) lamp.intensity = 0
      lens.copy(saved)
      lens.updateMatrixWorld()
      view = null
    }
    update = (dt) => {
      if (hand) return hand.tick(dt, paper && ctx.translating(), ctx.translatePose)
      lens.aspect = innerWidth / innerHeight
      if (bank) {
        if (pulling) elapsed += dt
        if (elapsed >= 0.48) {
          lens.copy(saved)
          lens.updateMatrixWorld()
          take()
          hand.tick(dt, ctx.translating(), ctx.translatePose)
          return
        }
        const centre = source.parent.localToWorld(v.copy(origin))
        source.position.z = origin.z - 0.339 * smoothstep(elapsed, 0, 0.37)
        source.position.y = origin.y + 0.12 * smoothstep(elapsed, 0.32, 0.48)
        lens.position.set(centre.x + 0.357, centre.y + 0.456, centre.z + 0.025)
        lens.lookAt(centre.x + 0.028, centre.y, centre.z)
        lens.fov = lens.aspect > 1.2 ? 43 : 59
      } else {
        approach += dt
        const t = smoothstep(approach, 0, 0.62)
        if (id === 'D') {
          const local = (x, y, z) => props.door.localToWorld(v.set(x, y, z))
          closeUp.position.copy(local(-0.308, 0.148, 0.706))
          closeUp.lookAt(local(-0.062, 0.049, 0.868))
        } else {
          const a = props.trace(0.074)
          closeUp.position.set(a.x - 0.113, 0.218, a.z - 0.165)
          closeUp.lookAt(a.x, 0, a.z)
        }
        lamp.position.copy(closeUp.position)
        lamp.position.y += 0.085
        lamp.intensity = (id === 'F' ? 0.53 : 0.18) * t
        closeUp.rotateY(yaw)
        closeUp.rotateX(pitch)
        lens.position.lerpVectors(saved.position, closeUp.position, t)
        lens.quaternion.slerpQuaternions(saved.quaternion, closeUp.quaternion, t)
        lens.fov = T.MathUtils.lerp(saved.fov, (id === 'D' ? 41 : 36) / zoom, t)
      }
      lens.updateProjectionMatrix()
      lens.updateMatrixWorld()
    }
    update(0)
  }
  function act(k) {
    if (mode === 'replay') return
    if (mode === 'closing') {
      if (k === 'return') {
        if (!phase) phase = 'return'
        change('')
        ctx.returnTrain()
        if (resume) ctx.lock()
      }
      return
    }
    if (view) {
      view(k)
      return
    }
  }
  modal.onclick = (e) => {
    const b = e.target.closest('button')
    if (b) act(b.dataset.act)
  }
  function replay(relock) {
    if (!reportSheet.sealed || solved) return
    solved = true
    finishCount++
    change('replay')
    resume = relock
    sceneTime = 0
    modal.innerHTML =
      '<div id="sceneText"><div class="caption"><strong></strong></div></div>'
    const line = modal.querySelector('strong')
    tray.tray.visible = false
    const scene = reconstruction(study, snd, reportSheet.sealed, tray.drop)
    cleanup = () => {
      scene.dispose()
      tray.reset()
    }
    let index = 0, elapsed = 0
    update = (dt) => {
      const [end, cue, seconds, subtitle] = scene.lines[index]
      const from = index ? scene.lines[index - 1][0] : 0
      if (!elapsed) {
        show(line, subtitle)
        if (!snd.muted) ctx.narrator.say(cue)
      }
      elapsed += dt
      sceneTime = from + (end - from) * Math.min(1, elapsed / seconds)
      scene.step(sceneTime)
      if (elapsed < seconds || (ctx.narrator.active === cue && elapsed < seconds + 2)) return
      elapsed = 0
      if (++index === scene.lines.length) conclusion()
    }
  }
  function conclusion() {
    change('closing')
    const { before, after } = findings(reportSheet.sealed)
    const paragraphs = (items) => items.map((item) => '<p>' + item + '</p>').join('')
    modal.innerHTML = pages(
      title('14 SEPTEMBER', '문이 열리기 전') + paragraphs(before),
      title('E. HAWTHORNE', '사건 종결') +
        paragraphs(after) +
        '<hr><p>경찰은 마틴 베일을 체포했다. 로즈는 그날 저녁 풀려났다.</p><nav>' +
        btn('return', 'Enter　열차로 돌아가기', 'primary') +
        '</nav>',
    )
  }
  let route, enterCorridor
  function arrive() {
    arrived = true
    mode = host.dataset.inquiry = 'arrival'
    hud.hidden = true
    ctx.land()
    route = journey(ctx, modal, enterCorridor)
    enterCorridor = null
    route.step(0, true)
  }
  const ray = new T.Raycaster()
  const screen = new T.Vector2()
  function target(x, y, temporalOnly = false) {
    if (x == null) [x, y] = ctx.aim()
    screen.set((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight)
    ray.setFromCamera(screen, lens)
    const door = ray.intersectObject(props.door, true)[0]
    if (!temporalOnly) {
      const clue = markers.pick(ray, door?.distance ?? Infinity)
      if (clue) return clue === 'D' ? plate : note(clue)
      const page = ray.intersectObject(tray.report, false)[0]
      if (page && (!door || page.distance < door.distance)) return medical
    }
    if (door) {
      const glasses = ray.intersectObject(props.glasses, true)[0]
      if (glasses && glasses.distance < door.distance) return note('G')
      const local = props.door.worldToLocal(v.copy(door.point))
      if (local.y <= 0.192 && local.z > 0.015 && local.z < 1.106) return plate
      if (!temporalOnly && local.y >= 0.907 && local.y <= 1.18 && Math.abs(local.z - 1.05) < 0.074)
        return handle
      return null
    }
    if (!temporalOnly) {
      const object = personal.pick(ray)
      if (object) return object
    }
    let found = null
    let best = Infinity
    const scale = innerHeight / (2 * Math.tan((lens.fov * Math.PI) / 360))
    for (const item of exhibits) {
      const [id, , , position, radius] = item
      if (id === 'D' || (temporalOnly && !'GDFK'.includes(id))) continue
      v.fromArray(position)
      if (id === 'K') v.copy(props.knife.position)
      if (id === 'G') v.copy(props.glasses.position)
      const distance = v.distanceTo(lens.position)
      v.project(lens)
      if (v.z > 1 || v.z < 0) continue
      const diff = Math.hypot((v.x - screen.x) * innerWidth, (v.y - screen.y) * innerHeight) / 2
      const range = innerHeight * 0.024 + (radius * 0.68 * scale) / distance
      if (diff < range && diff < best) {
        best = diff
        found = item
      }
    }
    return found
  }
  function revealGlasses() {
    destination = 0
    hingeMoving = false
    lesson.reveal()
  }
  function pick(x, y) {
    if (route) return route.act(x, y)
    if (time.active) {
      time.click(x, y)
      return
    }
    if (mode) return
    if (lesson.opening) return lesson.next()
    if (lesson.turning) return
    const item = target(x, y)
    if (lesson.phase === 'door') {
      if (item === handle) revealGlasses()
      return
    }
    if (lesson.guided && item?.[0] !== 'G') return
    if (item === personal.drawer) {
      personal.toggle()
      if (!snd.muted) snd.sound('drawer')
    } else if (item === handle) {
      destination = 1 - destination
      hingeMoving = false
    } else if (item) inspect(item[0])
  }
  function key(k, active, room) {
    if (active && lesson.guided && k !== 'KeyP') {
      if (lesson.opening || lesson.turning) {
        if (['KeyE', 'Enter', 'Space'].includes(k)) lesson.next()
        return true
      }
      if (lesson.phase === 'door') {
        if (k === 'KeyE') revealGlasses()
        return true
      }
      if (k === 'KeyQ' || /^Digit[2-6]$/.test(k)) return true
      if (k === 'KeyI' && !lesson.owner) return true
      if (k === 'KeyN') {
        if (!lesson.inscribed) return true
        if (mode === 'G') leave()
        return false
      }
      if (!mode && k === 'KeyE' && lesson.seeking) {
        inspect('G')
        return true
      }
    }
    if (hand && ctx.reading()) {
      if (k === 'Escape' || k === 'KeyR') ctx.closeReading()
      return true
    }
    if (active && time.key(k)) return true
    if (active && k === 'KeyQ') {
      if (mode && 'GDFK'.includes(mode)) view?.('watch')
      else if (!mode) time.lift()
      return true
    }
    if (route) return route.key(k)
    if (mode === 'replay') return true
    if (mode === 'closing') {
      if (k === 'Enter') act('return')
      return true
    }
    if (view) {
      if (k === 'Escape') act('back')
      if (k === 'KeyT') view('translate')
      if (k === 'KeyR') view('read')
      const paper = personal.items[mode]?.lines || ['A', 'L', 'medical'].includes(mode)
      if (hand && paper && ['ArrowRight', 'ArrowLeft'].includes(k))
        ctx.turnPage()
      if (['KeyE', 'Space'].includes(k) || (hand && k === 'KeyF')) view('start')
      if (k === 'Enter') view('save')
      return true
    }
    if (active) {
      if (k === 'Tab') return true
      else if (/^Digit[1-6]$/.test(k)) inspect(exhibits[+k.slice(-1) - 1][0])
      else if (k === 'KeyE') pick()
      else return !!mode
      return true
    }
    if (solved && room && !arrived && k === 'KeyE') {
      if (!ctx.letterRead()) ctx.readLetter()
      else if (phase === 'return') {
        enterCorridor = prepareCorridor()
        ctx.bag()
        phase = 'bag'
      } else if (phase === 'bag') {
        ctx.openDoor()
        phase = 'door'
        life = 0.95
      } else if (life <= 0) arrive()
      return true
    }
    return false
  }
  function tick(dt, visible, active, room) {
    if (muted !== snd.muted) {
      muted = snd.muted
      fx.mute(muted)
    }
    if (route) {
      route.step(dt, visible)
      sceneTime = route.elapsed
      phase = route.stage
      if (visible) snd.journey?.(phase, dt, route.walking)
      return
    }
    if (phase && visible) snd.journey?.(phase === 'return' ? 'return' : 'braking', dt, false)
    if (active && visible && !mode) {
      if (!time.active) {
        swing(dt)
        personal.step(dt, lens)
      }
      if (time.active) get('time').hidden = false
      time.tick(dt)
    }
    if (active && !solved) lesson.tick(dt, visible, mode, hand, time)
    markers.stand.visible = active && !mode && !time.active
    hud.hidden = (active && (lesson.opening || lesson.turning)) || time.active || !(visible && !mode && (active || (room && solved)))
    update?.(dt)
    if (hud.hidden) return
    tools.hidden = !active || lesson.guided
    tools.children[1].hidden = !lesson.introducedTime
    life -= dt
    get('sight').hidden = !active || !ctx.freeLook()
    if (active) {
      const pointed = target()
      const item = lesson.guided && pointed?.[0] !== 'G' ? null : pointed
      if (lesson.phase === 'door' || lesson.seeking) {
        lesson.aim(v).project(lens)
        const x = (v.x + 1) * innerWidth / 2
        const y = (1 - v.y) * innerHeight / 2
        focusObject.current = lesson.revealed ? props.glasses : props.handle
        const label = lesson.revealed ? '금테 안경' : '문손잡이'
        pointLabel(hit, v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 ? label : '', x, y)
        show(objective, '')
        return
      }
      focusObject.current = item ? marks[item[0]] : null
      pointLabel(hit, item ? item[1] : '', ...ctx.aim())
      show(objective, '')
    } else {
      show(hit, '')
      show(
        objective,
        !ctx.letterRead()
          ? 'E　편지 읽기'
          : phase === 'return'
            ? 'E　가방 챙기기'
            : phase === 'bag'
              ? 'E　문 열기'
              : life > 0
                ? ''
                : 'E　복도로 나가기',
      )
    }
  }
  return {
    time,
    key,
    tick,
    pick,
    report: reportSheet,
    replay,
    hide() {
      if (route) modal.hidden = true
      hud.hidden = true
      get('time').hidden = true
    },
    offerHint(show) {
      tools.lastElementChild.toggleAttribute('hidden', !show)
    },
    get inspectable() {
      return !mode && !!(time.active ? timeLabel : hit).textContent
    },
    get busy() {
      return !!mode
    },
    get platform() {
      return route?.scene
    },
    get reveal() {
      return mode === 'replay' ? 1 - smoothstep(sceneTime, 0, 0.83) : 0
    },
    get phase() {
      return phase
    },
    get solved() {
      return solved
    },
    get audit() {
      return {
        door: opening,
        time: time.state,
        hover: !mode && !time.active && study.walk.active ? target()?.[0] : '',
        targets:
          study.walk.active && !mode
            ? Object.fromEntries(
                [...exhibits, medical, handle].map(([id, , , position]) => {
                  const p =
                    id === 'medical'
                      ? tray.report.getWorldPosition(new T.Vector3())
                      : id === 'handle' || id === 'D'
                        ? props.door.localToWorld(id === 'D' ? new T.Vector3(-0.029, 0.084, 0.76) : new T.Vector3(-0.11, 1.085, 1.05))
                        : new T.Vector3().fromArray(position)
                  if (id === 'K') p.copy(props.knife.position)
                  if (id === 'G') p.copy(props.glasses.position)
                  p.project(lens)
                  return [id, [((1 + p.x) * innerWidth) / 2, ((1 - p.y) * innerHeight) / 2]]
                }),
              )
            : {},
        hand: hand?.pose,
        alignment: mode === 'replay' ? Math.abs(props.door.rotation.y - props.glasses.rotation.y) : null,
        mode,
        outcome: reportSheet.sealed,
        solved,
        finishCount,
        phase,
        sceneTime,
        arrived,
      }
    },
  }
}
