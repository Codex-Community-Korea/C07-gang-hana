import { createReport } from './report.js'
import * as T from 'three'
import css from './field.css?inline'
import fibre from '../presentation/folio/assets/letterpress.webp?inline'
import { knifeStand } from './trace'
import { handleInspection, inHand } from './inspection'
import { temporal } from './time'
import { folioAudio } from '../presentation/folio/sound'
import { questions, rubric, pending, text, exhibits } from '../cases/blake/proof'
import { reconstruction, station } from './resolution'
const { smoothstep, clamp } = T.MathUtils
const btn = (id, label, cls = '') =>
  '<button data-act="' + id + '" class="' + cls + '">' + label + '</button>'
const num = (i) => '<b>' + i + '</b>'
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
    step = 0,
    feedback = '',
    solved = false,
    sceneTime = 0,
    arrived = false,
    finishCount = 0,
    phase = '',
    life = 0,
    verifying = false
  const reportSheet = createReport(questions),
    v = new T.Vector3()
  const show = (node, value) => {
    if (node.textContent !== value) node.textContent = value
  }
  const remaining = () => pending(seen, heard, ctx.progress())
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
  function leave(next = '') {
    const relock = resume
    change('')
    if (next === 'N') ctx.book(relock)
    else if (relock) ctx.lock()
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
  function report(relock = false) {
    change('report')
    resume = resume || relock
    const tasks = remaining(),
      notes = exhibits.filter(([id]) => seen.has(id))
    const left =
      title('EVIDENCE', '현장 기록') +
      '<div class="notes">' +
      (notes.map(([id, n, , , , s]) => '<p><b>' + n + '</b>　' + s + '</p>').join('') ||
        '<p>아직 기록한 물증이 없다.</p>') +
      '</div><nav>' +
      btn('N', 'Esc　수첩으로') +
      '</nav>'
    const right =
      title('THE BLAKE AFFAIR', '최종 보고서') + (tasks.length ? '<p>조사 중</p>' : questionPage())
    modal.innerHTML = pages(left, right)
  }
  function questionPage() {
    if (verifying)
      return (
        rubric
          .map((r, i) =>
            btn(
              'edit' + i,
              num(i + 1) +
                r +
                '<br>' +
                reportSheet.selected(questions[i * 2]).label +
                '<br><small>' +
                reportSheet.selected(questions[i * 2 + 1]).label +
                '</small>',
            ),
          )
          .join('') +
        '<nav>' +
        btn('prev', '수정하기') +
        btn('commit', '결론 확정', 'primary') +
        '</nav>'
      )
    const pair = [step * 2, step * 2 + 1]
    return (
      '<em>0' +
      (step + 1) +
      ' / 04　' +
      rubric[step] +
      '</em>' +
      pair
        .map((i) => {
          const { prompt: q, choices } = questions[i]
          return (
            '<h3>' +
            q +
            '</h3>' +
            choices
              .map((s, j) =>
                btn(
                  'q' + i + j,
                  num(j + 1 + 3 * (i % 2)) + s.label,
                  s === reportSheet.selected(questions[i]) ? 'chosen' : '',
                ),
              )
              .join('')
          )
        })
        .join('') +
      '<aside>' +
      feedback +
      '</aside><nav>' +
      (step ? btn('prev', '이전') : '') +
      (pair.every((i) => reportSheet.selected(questions[i]))
        ? btn('next', step === 3 ? '전체 검토' : '다음 장', 'primary')
        : '') +
      '</nav>'
    )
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
    if (k === 'back' || k === 'N') {
      leave('N')
      return
    }
    if (mode !== 'report' || remaining().length || solved) return
    if (k[0] === 'q') {
      const q = questions[+k[1]]
      if (q && reportSheet.select(q.id, q.choices[+k[2]]?.id)) fx.foley('write')
    } else if (k === 'prev') {
      if (!verifying) step = Math.max(0, step - 1)
      feedback = ''
      verifying = false
    } else if (k.startsWith('edit')) {
      step = +k.slice(-1)
      verifying = false
      feedback = ''
    } else if (k === 'next') {
      if (!reportSheet.selected(questions[step * 2]) || !reportSheet.selected(questions[step * 2 + 1])) return
      feedback = ''
      if (step === 3) verifying = true
      else step++
    } else if (k === 'commit' && verifying) {
      const error = reportSheet.verdict()
      if (!error) {
        replay()
        return
      }
      fx.foley('pin')
      feedback = '다시 확인할 점　' + error.feedback
      verifying = false
      step = Math.floor(error.index / 2)
    }
    report()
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
  function replay() {
    snd.sound('memory')
    solved = true
    finishCount++
    change('replay')
    sceneTime = 0
    modal.innerHTML =
      '<div id="sceneText"><em>THE BLAKE AFFAIR　 /　 사건 재현</em><div class="caption"><strong></strong></div></div>'
    const line = modal.querySelector('strong')
    tray.tray.visible = false
    const scene = reconstruction(study, snd)
    cleanup = () => {
      scene.dispose()
      tray.reset()
    }
    update = (dt) => {
      sceneTime += dt
      show(line, scene.step(sceneTime))
      if (sceneTime >= 18) conclusion()
    }
  }
  function conclusion() {
    change('closing')
    modal.innerHTML = pages(
      title('14 SEPTEMBER', '문이 열린 동안') +
        '<p>블레이크 경은 이튿날 구호금 횡령을 고발할 참이었다. 로즈가 받았다고 꾸민 돈은 비서 마틴 베일에게 넘어갔다.</p><p>마틴은 경과 단둘이 남자 정면에서 가슴을 찔렀다. 칼날이 심장을 다쳤다. 안경테에는 그때 튄 피가 묻었다.</p>',
      title('CASE CLOSED', '열린 문이 남긴 증거') +
        '<p>로즈가 연 문이 피 묻은 안경을 밀었다. 로즈는 이미 쓰러져 있던 아버지에게서 칼을 뽑았다. 집사가 본 것은 그 직후였다.</p><hr><p>경찰은 마틴 베일을 체포했다. 로즈는 그날 저녁 풀려났다.</p><nav>' +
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
      if (mode === 'report') {
        if (['Escape', 'KeyN', 'KeyV'].includes(k)) act('N')
        else if (remaining().length) return true
        else if (k === 'Enter' && !verifying) act('next')
        else if (k === 'ArrowLeft' && (step || verifying)) act('prev')
        else if (k === 'ArrowRight' && !verifying) act('next')
        else if (!verifying && /^Digit[1-6]$/.test(k)) {
          const n = +k.slice(-1) - 1
          act('q' + (step * 2 + Math.floor(n / 3)) + (n % 3))
        }
      } else if (k === 'Tab') return true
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
    report,
    hide() {
      hud.hidden = true
      get('time').hidden = true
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
        step,
        feedback,
        answers: reportSheet.snapshot(),
        solved,
        finishCount,
        phase,
        sceneTime,
        arrived,
        verifying,
      }
    },
  }
}
