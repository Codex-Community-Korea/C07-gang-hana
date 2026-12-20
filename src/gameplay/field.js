import { findings } from '../cases/blake/conclusion.js'
import { createReport } from './report.js'
import * as T from 'three'
import css from './field.css?inline'
import fibre from '../presentation/folio/assets/letterpress.webp?inline'
import { knifeStand } from './trace'
import { handleInspection, inHand } from './inspection'
import { temporal } from './time'
import { folioAudio } from '../presentation/folio/sound'
import { text, exhibits } from '../cases/blake/proof'
import { reconstruction, station } from './resolution'
const { smoothstep, clamp } = T.MathUtils
const btn = (id, label, cls = '') =>
  '<button data-act="' + id + '" class="' + cls + '">' + label + '</button>'
export function field(ctx) {
  const { study, seen, heard, snd } = ctx,
    { lens, props } = study
  const tray = knifeStand(study)
  const host = document.createElement('div'),
    root = host.attachShadow({ mode: 'open' })
  host.dataset.inquiry = ''
  host.style.setProperty('--paper', 'url(' + fibre + ')')
  root.innerHTML =
    '<style>' +
    css +
    '</style><div id="hud" hidden><i id="sight"></i><div id="hit"></div><div id="objective"></div></div><div id="time" hidden><figure></figure><strong></strong><output></output><footer></footer></div><div id="modal"></div>'
  document.body.append(host)
  const get = (id) => root.getElementById(id),
    hud = get('hud'),
    modal = get('modal')
  const hit = get('hit'),
    objective = get('objective'),
    timeLabel = get('time').querySelector('output')
  const fx = folioAudio(snd.muted, () => {})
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
  const reportSheet = createReport(seen, heard, ctx.progress),
    v = new T.Vector3()
  const show = (node, value) => {
    if (node.textContent !== value) node.textContent = value
  }
  const title = (s, t) => '<em>' + s + '</em><h2>' + t + '</h2>'
  const pages = (l, r) => '<div class="pages"><section>' + l + '</section><section>' + r + '</section></div>'
  const speaker = () => fx.mute(snd.muted)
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
    speaker()
  }
  function leave() {
    const relock = resume
    change('')
    if (relock) ctx.lock()
  }
  function record(id) {
    if (seen.has(id)) return
    seen.add(id)
    fx.foley('write')
  }
  function timepiece() {
    if (!clock) {
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
      document.createDocumentFragment().append(renderer.domElement)
      clock = { renderer, source: ctx.watch, env: study.study.environment, audio: fx, field: true }
    }
    return clock
  }
  const time = temporal(ctx, root, tray, timepiece, record, fx, target)
  function inspect(id) {
    if (!note(id) || solved) return
    change(id)
    fx.foley('rustle')
    const saved = lens.clone()
    const bank = id === 'A'
    const exam = id === 'medical'
    const paper = bank || id === 'L' || exam
    const lines = exam ? text.K : text[id]
    const fixed = id === 'D' || id === 'F'
    const source = exam
      ? tray.report
      : paper
        ? study.study.getObjectByName(bank ? 'transfer' : 'letterToPolice')
        : id === 'G'
          ? props.glasses
          : props.knife
    const lamp = fixed ? new T.PointLight(0xffe1bc, id === 'F' ? 0.467 : 0.084, 0.92) : null
    if (lamp) study.study.add(lamp)
    const glassesVisible = props.glasses.visible
    if (id === 'D') props.glasses.visible = false
    const origin = bank && source.position.clone()
    const edges = bank ? source.parent.children.filter((o) => o.name === 'transferEdge') : []
    let pulling = false,
      elapsed = 0,
      zoom = 1,
      pitch = 0,
      yaw = 0
    modal.innerHTML =
      '<div class="caption">' +
      (bank ? btn('start', 'E　전표 꺼내기') : '') +
      btn('back', '우클릭 / Esc　돌아가기') +
      '</div>'
    const start = modal.querySelector('[data-act=start]')
    function take() {
      if (bank) {
        source.position.copy(origin)
        edges.forEach((o) => (o.visible = true))
      }
      hand = inHand(source, id, ctx.carriage, paper)
      modal.querySelector('.caption').hidden = true
      const label = bank ? '은행 이체 전표' : id === 'K' ? '단검' : note(id)[1]
      ctx.holdItem({
        id,
        title: label,
        lines: lines && [id === 'K' ? '검시서' : label, ...lines.slice(1)],
        paper,
        action: view,
      })
    }
    view = (k) => {
      if (k === 'back' || (k === 'save' && (hand || fixed))) {
        if (paper && hand && !exam) record(id)
        leave()
      } else if (k === 'watch') {
        leave()
        time.select(id)
      } else if (k === 'read' && hand && lines) ctx.read()
      else if (k === 'translate' && hand && paper) ctx.toggleTranslation()
      else if (k === 'resetZoom') hand.resetZoom()
      else if (k === 'start' || k === 'save') {
        if (hand) {
          hand.flip()
          fx.foley('turn')
        } else if (bank && !pulling) {
          pulling = true
          start.hidden = true
          edges.forEach((o) => (o.visible = false))
          fx.foley('turn')
        }
      }
    }
    if (!fixed && !bank) take()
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
      if (hand) ctx.holdItem(null)
      hand?.dispose()
      hand = null
      if (bank) {
        source.position.copy(origin)
        edges.forEach((o) => (o.visible = true))
      }
      if (id === 'D') props.glasses.visible = glassesVisible
      if (lamp) {
        lamp.removeFromParent()
        lamp.dispose()
      }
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
        if (id === 'D') {
          lens.position.set(2.472, 0.096, -0.505)
          lens.lookAt(2.573, 0.054, -0.3)
        } else {
          const a = props.trace(0.2)
          lens.position.set(a.x - 0.113, 0.173, a.z - 0.165)
          lens.lookAt(a.x + 0.013, 0, a.z + 0.038)
        }
        lamp.position.copy(lens.position)
        lamp.position.y += 0.085
        lens.rotateY(yaw)
        lens.rotateX(pitch)
        lens.fov = (id === 'D' ? 42 : 36) / zoom
      }
      lens.updateProjectionMatrix()
      lens.updateMatrixWorld()
    }
    update(0)
  }
  function act(k) {
    if (mode === 'arrival') {
      if (k === 'restart' && sceneTime > 1) location.reload()
      return
    }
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
  modal.oncontextmenu = (e) => {
    e.preventDefault()
    e.stopPropagation()
    act('back')
  }
  modal.onclick = (e) => {
    const b = e.target.closest('button')
    if (b) act(b.dataset.act)
  }
  function replay(relock) {
    if (!reportSheet.sealed || solved) return
    snd.sound('memory')
    solved = true
    finishCount++
    change('replay')
    resume = relock
    sceneTime = 0
    modal.innerHTML =
      '<div id="sceneText"><em>THE BLAKE AFFAIR　 /　 사건 재현</em><div class="caption"><strong></strong></div></div>'
    const line = modal.querySelector('strong')
    tray.tray.visible = false
    const scene = reconstruction(study, snd, reportSheet.sealed, tray.drop)
    cleanup = () => {
      scene.dispose()
      tray.reset()
    }
    update = (dt) => {
      sceneTime += dt
      show(line, scene.step(sceneTime))
      if (sceneTime >= scene.duration) conclusion()
    }
  }
  function conclusion() {
    change('closing')
    const { before, after } = findings(reportSheet.sealed)
    const paragraphs = (items) => items.map((item) => '<p>' + item + '</p>').join('')
    modal.innerHTML = pages(
      title('14 SEPTEMBER', '문이 열리기 전') + paragraphs(before),
      title('CASE CLOSED', '사건 종결') +
        paragraphs(after) +
        '<hr><p>경찰은 마틴 베일을 체포했다. 로즈는 그날 저녁 풀려났다.</p><nav>' +
        btn('return', 'Enter　열차로 돌아가기', 'primary') +
        '</nav>',
    )
  }
  let platform = null
  function arrive() {
    arrived = true
    change('arrival')
    ctx.land()
    platform = station()
    sceneTime = 0
    modal.innerHTML =
      '<div id="sceneText"><em>14 OCTOBER　 /　 모로펜역</em><div id="arrival"><h1>VESTIGE</h1><h2>첫 번째 의뢰　·　모로펜 저택</h2><p>“호손 탐정님이시죠? 저택으로 모시겠습니다. 아가씨가 유품을 직접 보여 드리겠답니다.”</p>' +
      btn('restart', '처음부터 다시 시작') +
      '</div></div>'
    update = (dt) => {
      sceneTime += dt
      if (sceneTime >= 1.9 && sceneTime - dt < 1.9 && !snd.muted) ctx.narrator.say(18)
      platform.step(sceneTime)
      get('arrival').style.opacity = smoothstep(sceneTime, 1.1, 3.1)
      get('arrival').style.visibility = sceneTime < 1.1 ? 'hidden' : 'visible'
    }
    update(0)
  }
  const ray = new T.Raycaster()
  const screen = new T.Vector2()
  function target(x, y, temporalOnly = false) {
    if (x == null) [x, y] = ctx.aim()
    screen.set((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight)
    ray.setFromCamera(screen, lens)
    const door = ray.intersectObject(props.door, true)[0]
    if (!temporalOnly) {
      const page = ray.intersectObject(tray.report, false)[0]
      if (page && (!door || page.distance < door.distance)) return medical
    }
    let found = door ? note('D') : null
    let best = Infinity
    const scale = innerHeight / (2 * Math.tan((lens.fov * Math.PI) / 360))
    for (const item of exhibits) {
      const [id, , , position, radius] = item
      if (id === 'D' || (temporalOnly && !'GDFK'.includes(id))) continue
      v.fromArray(position)
      if (id === 'K') v.copy(props.knife.position)
      if (id === 'G') v.copy(props.glasses.position)
      const distance = v.distanceTo(lens.position)
      if (door && distance > door.distance + 0.05) continue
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
  function pick(x, y) {
    if (time.active) {
      time.click(x, y)
      return
    }
    if (mode) return
    const item = target(x, y)
    if (item) inspect(item[0])
  }
  function key(k, active, room) {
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
    if (mode === 'arrival' || mode === 'replay') return true
    if (mode === 'closing') {
      if (k === 'Enter') act('return')
      return true
    }
    if (view) {
      if (k === 'Escape') act('back')
      if (k === 'KeyT') view('translate')
      if (k === 'KeyR') view('read')
      if (hand && ['A', 'L', 'medical'].includes(mode) && ['ArrowRight', 'ArrowLeft'].includes(k))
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
    if (active && visible && !mode) {
      const label = time.active ? timeLabel : hit
      if (!ctx.freeLook()) {
        const [x, y] = ctx.aim()
        label.style.left = clamp(x, innerWidth * 0.16, innerWidth * 0.84) + 'px'
        label.style.top = Math.min(y + 20, innerHeight - 56) + 'px'
      } else if (label.style.left) {
        label.style.left = label.style.top = ''
      }
      if (time.active) get('time').hidden = false
      time.tick(dt)
    }
    hud.hidden = time.active || !(visible && !mode && (active || (room && solved)))
    update?.(dt)
    if (hud.hidden) return
    life -= dt
    get('sight').hidden = !active || !ctx.freeLook()
    if (active) {
      const item = target()
      show(hit, item ? item[1] : '')
      show(objective, '')
    } else {
      show(hit, '')
      show(
        objective,
        !ctx.letterRead()
          ? 'E　모로펜에서 온 편지 확인하기'
          : phase === 'return'
            ? 'E　여행 가방 챙기기'
            : phase === 'bag'
              ? 'E　객실 문 열기'
              : life > 0
                ? '모로펜역에 도착하고 있다.'
                : 'E　모로펜역에 내리기',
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
      hud.hidden = true
      get('time').hidden = true
    },
    get inspectable() {
      return !mode && !!(time.active ? timeLabel : hit).textContent
    },
    get busy() {
      return !!mode
    },
    get platform() {
      return platform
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
        time: time.state,
        hover: !mode && !time.active && study.walk.active ? target()?.[0] : '',
        targets:
          study.walk.active && !mode
            ? Object.fromEntries(
                [...exhibits, medical].map(([id, , , position]) => {
                  const p =
                    id === 'medical'
                      ? tray.report.getWorldPosition(new T.Vector3())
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
