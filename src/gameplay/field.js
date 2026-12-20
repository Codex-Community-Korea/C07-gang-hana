import { createReport } from './report.js'
import * as T from 'three'
import css from './field.css?inline'
import fibre from '../presentation/folio/assets/letterpress.webp?inline'
import { knifeStand } from './trace'
import { temporal } from './time'
import { folioAudio } from '../presentation/folio/sound'
import { questions, rubric, pending, text, exhibits } from '../cases/blake/proof'
import { reconstruction, station } from './resolution'
const { smoothstep, clamp } = T.MathUtils
const btn = (id, label, cls = '') => '<button data-act="' + id + '" class="' + cls + '">' + label + '</button>'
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
    '</style><div id="hud" hidden><small></small><i id="sight"></i><div id="hit"></div><div id="objective"></div><footer></footer></div><div id="time" hidden><figure></figure><strong></strong><output></output><footer></footer></div><div id="modal"></div>'
  document.body.append(host)
  const get = (id) => root.getElementById(id),
    hud = get('hud'),
    modal = get('modal')
  const hit = get('hit'),
    objective = get('objective'),
    label = hud.querySelector('small'),
    foot = hud.querySelector('footer')
  const fx = folioAudio(snd.muted, () => {})
  let mode = '',
    resume = false,
    cleanup,
    update,
    clock,
    view,
    step = 0,
    feedback = '',
    solved = false,
    sceneTime = 0,
    arrived = false,
    finishCount = 0,
    phase = '',
    message = '',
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
  const closeBtn = () => btn('back', '우클릭 / Esc　현장으로')
  const tell = (t) => {
    message = t
    life = 3.45
  }
  const speaker = () => fx.mute(snd.muted)
  const note = (id) => exhibits.find((x) => x[0] === id)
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
    if (next === 'N' || next === 'T') ctx.book(relock, next === 'T')
    else if (next.startsWith('i')) ctx.meet(relock, next.slice(1))
    else if (relock) ctx.lock()
  }
  function record(id) {
    if (!seen.has(id)) tell('기록함　·　' + note(id)[1] + '　　V로 물증 검토')
    seen.add(id)
    fx.foley('write')
  }
  function board() {
    change('index')
    modal.innerHTML = pages(
      title('BLAKE HOUSE', '현장 조사') +
        '<p>안경이 떨어졌을 때, 누가 방 안에 있었을까?</p>' +
        exhibits
          .map(([id, n, l], i) =>
            btn(id, num(i + 1) + n + '　<small>' + (seen.has(id) ? '✓ 기록함' : l) + '</small>'),
          )
          .join('') +
        '<nav>' +
        closeBtn() +
        '</nav>',
      title('THE BLAKE AFFAIR', '문이 열린 동안') +
        '<p>물건을 고르거나 방을 걸으며 직접 살핀다. Q로 시계를 든다. 붉은 물건을 골라 휠을 위로 돌리거나 R을 누른다. 끝까지 되감으면 수첩에 기록된다.</p><hr>' +
        btn('i', 'I　복도에서 면담하기　' + heard.size + ' / 6') +
        btn('T', 'T　진술록 읽기') +
        btn('N', 'N　수첩에서 단서 연결　' + ctx.progress() + ' / 3') +
        '<nav>' +
        btn('V', 'V　물증 검토와 결론', 'primary') +
        '</nav><aside>' +
        hint() +
        '</aside>',
    )
  }
  function hint() {
    if (!seen.has('G') || !seen.has('D')) return 'Q로 시계를 들고 안경과 문을 각각 끝까지 되감아 보자.'
    if (heard.size < 6) return '복도에서 세 사람에게 두 가지씩 묻자. 흰 실을 마틴에게 보여 주자.'
    if (ctx.progress() < 3)
      return [
        '수첩에서 같은 길을 지나간 두 물건을 연결하자.',
        '문을 누가 열었는지 본 사람과 첫 추론을 연결하자.',
        '로즈의 입장에 관한 추론을 안경 주인의 말과 대조하자.',
      ][ctx.progress()]
    if (remaining().length)
      return (
        '아직 살필 곳　·　' +
        remaining()
          .map((q) => q[1])
          .join(' / ')
      )
    return '기록이 모였다. V를 눌러 사건의 결론을 검토하자.'
  }
  function timepiece() {
    if (!clock) {
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
      document.createDocumentFragment().append(renderer.domElement)
      clock = { renderer, source: ctx.watch, env: study.study.environment, audio: fx, field: true }
    }
    return clock
  }
  const time = temporal(ctx, root, tray, timepiece, record, fx)
  function inspect(id) {
    if (!note(id) || solved) return
    change(id)
    fx.foley('rustle')
    if ('GDFK'.includes(id)) {
      const saved = lens.clone(),
        p = props.glasses.position
      const desc = {
        G: ['Round Spectacles', '안경다리를 흰 실로 묶어 두었다. 금테 아래에는 검붉은 얼룩이 남았다.'],
        D: ['Brass Plate', '황동판 아래가 긁혔다. 흠집이 마루에서 손가락 하나 높이에 있다.'],
        K: text.K,
        F: text.F,
      }[id]
      modal.innerHTML =
        '<div id="reading">' +
        title(desc[0], note(id)[1]) +
        desc
          .slice(1)
          .map((q) => '<p>' + q + '</p>')
          .join('') +
        '</div>' +
        '<div class="caption">' +
        btn('back', '우클릭 / Esc　돌아가기') +
        '</div>'
      const lamp = new T.PointLight(0xffe1bc, 0.084, 0.92)
      study.study.add(lamp)
      const frame = (x, y, z, a, b, c, fov) => {
        lamp.position.set(x, y + 0.085, z)
        lamp.intensity = id === 'F' ? 0.467 : 0.084
        lens.position.set(x, y, z)
        lens.lookAt(a, b, c)
        lens.fov = fov
        lens.aspect = innerWidth / innerHeight
        lens.updateProjectionMatrix()
        lens.updateMatrixWorld()
      }
      if (id === 'D') props.glasses.visible = false
      update = () => {
        if (id === 'K') frame(0.931, 0.714, 1.398, 0.746, 0.035, 0.989, 48)
        if (id === 'G') frame(p.x - 0.135, 0.119, p.z - 0.218, p.x + 0.038, 0.019, p.z - 0.032, 40)
        if (id === 'D') frame(2.472, 0.096, -0.505, 2.573, 0.054, -0.3, 42)
        if (id === 'F') {
          const a = props.trace(0.2)
          frame(a.x - 0.113, 0.173, a.z - 0.165, a.x + 0.013, 0, a.z + 0.038, 36)
        }
      }
      view = (k) => {
        if (k === 'back') leave()
        if (k === 'watch') {
          leave()
          time.select(id)
        }
      }
      cleanup = () => {
        props.glasses.visible = true
        study.study.remove(lamp)
        lamp.dispose()
        lens.copy(saved)
        lens.updateMatrixWorld()
        view = null
      }
      update(0)
      return
    }
    const saved = lens.clone(),
      bank = id === 'A'
    const mesh = study.study.getObjectByName(bank ? 'transfer' : 'letterToPolice')
    const edges = []
    study.study.traverse((o) => {
      if (o.name === 'transferEdge') edges.push(o)
    })
    const origin = mesh.position.clone()
    let target = 1,
      value = 1,
      ready = false,
      elapsed = 0,
      translation = true

    modal.innerHTML =
      '<div id="reading">' +
      title(text[id][0], note(id)[1]) +
      text[id]
        .slice(1)
        .map((q) => '<p>' + q + '</p>')
        .join('') +
      '</div>' +
      '<div class="caption"><p id="traceText"></p>' +
      btn('start', '') +
      btn('translate', 'T　번역 숨기기') +
      btn('back', '우클릭 / Esc　돌아가기') +
      '</div>'
    const start = modal.querySelector('[data-act=start]')
    view = (k) => {
      if (k === 'back') {
        if (ready) record(id)
        leave()
        return
      }
      if (k === 'translate') {
        translation = !translation
        modal.querySelector('[data-act=translate]').textContent = translation
          ? 'T　번역 숨기기'
          : 'T　번역 보기'
      }
      if (k === 'start' || k === 'save') {
        if (bank && target === 1) {
          target = 0
          fx.foley('turn')
        } else if (ready) {
          record(id)
          leave()
        }
      }
    }
    cleanup = () => {
      lens.copy(saved)
      lens.updateMatrixWorld()
      if (bank) {
        mesh.position.copy(origin)
        edges.forEach((o) => (o.visible = true))
      }
      view = null
    }
    update = (dt) => {
      elapsed += dt
      const wide = innerWidth / innerHeight > 1.2
      lens.aspect = innerWidth / innerHeight
      const t = bank ? smoothstep(elapsed, 0.0, 0.37) : 1
      value += (target - value) * (1 - Math.exp(-dt * 6))
      const u = bank ? 1 - value : 0
      if (bank) {
        edges.forEach((o) => (o.visible = u < 0.002))
        mesh.position.copy(origin)
        mesh.position.z -= 0.339 * smoothstep(u, 0, 0.58)
        mesh.position.y += 0.199 * smoothstep(u, 0.58, 1)
        mesh.position.x += 0.031 * smoothstep(u, 0.58, 1)
      }
      const centre = mesh.getWorldPosition(v)
      const a = centre.x,
        b = centre.y,
        c = centre.z
      lens.position.set(a + 0.277 + (1 - u) * 0.08, b + 0.456, c + 0.025)
      lens.lookAt(a + 0.028, b, c + (wide ? 0.128 : 0.01))
      lens.fov = (bank ? 43 - 2 * u : 44) + (wide ? 0 : 16)
      lens.updateProjectionMatrix()
      if (t === 1 && (!bank || u > 0.95)) ready = true
      get('reading').hidden = !translation || (bank && u < 0.8)
      show(
        get('traceText'),
        ready ? (translation ? '' : 'T　한국어로 읽기') : bank ? '장부 아래 은행의 머리글이 보인다.' : '',
      )
      show(start, ready ? 'Enter　수첩에 기록' : bank ? 'E　전표 꺼내기' : '편지 읽기')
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
      btn('index', 'Tab　현장 조사') +
      closeBtn() +
      '</nav>'
    const right =
      title('THE BLAKE AFFAIR', tasks.length ? '남은 조사' : '최종 보고서') +
      (tasks.length
        ? tasks.map(([id, n]) => btn(id, n)).join('') + '<aside>' + hint() + '</aside>'
        : questionPage()) +
      '<nav>' +
      btn('i', 'I　면담') +
      btn('T', 'T　진술록') +
      btn('N', 'N　수첩') +
      '</nav>'
    modal.innerHTML = pages(left, right)
  }
  function questionPage() {
    if (verifying)
      return (
        '<p>수사 기록을 제출하기 전에 각 항목을 눌러 수정할 수 있다.</p>' +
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
        : '두 항목을 클릭하거나 숫자로 선택하자.') +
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
    if (k === 'back') {
      leave()
      return
    }
    if (k === 'index') {
      board()
      return
    }
    if (k === 'V') {
      report()
      return
    }
    if (k === 'N' || k === 'T' || k.startsWith('i')) {
      leave(k)
      return
    }
    if (note(k)) {
      inspect(k)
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
  function target(x = innerWidth / 2, y = innerHeight / 2) {
    let best = Infinity,
      found = null
    for (const item of exhibits) {
      v.fromArray(item[3])
      if (item[0] === 'G') v.copy(props.glasses.position)
      const distance = v.distanceTo(lens.position)
      v.project(lens)
      if (v.z > 1 || v.z < 0 || Math.abs(v.x) > 1.12 || Math.abs(v.y) > 1.12) continue
      const diff = Math.hypot(x - ((v.x + 1) * innerWidth) / 2, y - ((1 - v.y) * innerHeight) / 2)
      const range = innerHeight * (0.033 + item[4] / (2 * distance * Math.tan((lens.fov * Math.PI) / 360)))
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
    else tell('방 안 물건에 시선을 맞추거나 Tab으로 현장 목록을 열자.')
  }
  function key(k, active, room) {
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
      if (['KeyE', 'KeyR', 'Space'].includes(k)) view('start')
      if (k === 'Enter') view('save')
      if (k === 'ArrowLeft' || k === 'ArrowRight') view(k === 'ArrowLeft' ? 'left' : 'right')
      return true
    }
    if (active) {
      if ((mode && k === 'Escape') || (mode === 'index' && k === 'Tab') || (mode === 'report' && k === 'KeyV'))
        act('back')
      else if (k === 'Tab') board()
      else if (k === 'KeyV') report()
      else if (mode && ['KeyN', 'KeyI', 'KeyT'].includes(k)) act(k === 'KeyI' ? 'i' : k.slice(-1))
      else if (mode === 'report') {
        if (k === 'Enter' && !verifying) act('next')
        else if (k === 'ArrowLeft' && (step || verifying)) act('prev')
        else if (k === 'ArrowRight' && !verifying) act('next')
        else if (!verifying && /^Digit[1-6]$/.test(k)) {
          const n = +k.slice(-1) - 1
          act('q' + (step * 2 + Math.floor(n / 3)) + (n % 3))
        }
      } else if (/^Digit[1-6]$/.test(k)) inspect(exhibits[+k.slice(-1) - 1][0])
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
    if (active && visible) {
      if (time.active) get('time').hidden = false
      time.tick(dt)
    }
    hud.hidden = time.active || !(visible && !mode && (active || (room && solved)))
    update?.(dt)
    if (hud.hidden) return
    life -= dt
    get('sight').hidden = !active
    if (active) {
      const item = target()
      show(
        label,
        '블레이크 저택　 /　 물증 ' +
          exhibits.filter((q) => seen.has(q[0])).length +
          ' / 6　　진술 ' +
          heard.size +
          ' / 6',
      )
      show(hit, item ? 'E　' + item[1] + (seen.has(item[0]) ? '　✓' : '') : '')
      show(objective, life > 0 ? message : '')
      show(
        foot,
        'WASD　이동　　E　조사　　Tab　현장 목록　　I　면담　　N　수첩　　T　진술록　　V　결론　　P　일시정지',
      )
    } else {
      show(label, '사건 종결　 /　 블레이크 사건')
      show(hit, '')
      show(foot, '')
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
