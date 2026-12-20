import { legend, pointLabel } from '../presentation/commands'
import * as T from 'three'
import { ink } from '../presentation/folio/ink'
import { chronometer } from '../presentation/folio/chronometer'
import { marginalia, passages } from '../presentation/folio/marginalia'
import { doorAt, events } from '../cases/blake/motion'
import { bladeAt, fall } from './trace'
import { studySound } from './studySound'
import { exhibits } from '../cases/blake/proof'
const { clamp, smoothstep: step, lerp } = T.MathUtils,
  V = T.Vector3
const ids = 'GDFK'
export function temporal(ctx, root, tray, timepiece, record, fx, findTarget, pin) {
  const { study, traced, snd } = ctx,
    { props: p, lens } = study
  const area = root.getElementById('time'),
    dial = area.querySelector('figure')
  const title = area.querySelector('strong'),
    help = area.querySelector('footer'),
    focus = area.querySelector('output')
  const scale = document.createElement('div')
  scale.className = 'timeline'
  scale.hidden = true
  scale.innerHTML =
    '<span>과거</span><span>발견 당시</span><div role="meter" aria-label="시간 위치" aria-valuemin="0" aria-valuemax="100"><i></i></div>'
  area.append(scale)
  const rail = scale.lastElementChild
  const discoveries = [
    ['K', events.strike, '칼로 찌름'],
    ['F', events.stain, '안경테에 피가 튐'],
    ['G', events.impact, '안경이 떨어짐'],
    ['D', events.open, '서재 문이 열리기 시작함'],
    ['K', events.withdraw, '칼을 뽑음'],
  ].map(([source, at, label]) => {
    const dot = document.createElement('b')
    dot.hidden = true
    dot.dataset.source = source
    dot.setAttribute('aria-label', label)
    dot.style.left = at * 100 + '%'
    rail.append(dot)
    return { source, at, dot }
  })
  let hovered, passing, shown, bookmark = 1, until = 0
  function showEvent() {
    const next = hovered || passing
    if (next === shown) return
    shown?.dot.classList.remove('hover')
    shown = next
    shown?.dot.classList.add('hover')
  }
  function hover(x, y) {
    let next
    if (id && y > innerHeight * 0.84) {
      const box = rail.getBoundingClientRect()
      let best = 16
      for (const event of discoveries) {
        if (event.dot.hidden) continue
        const distance = Math.hypot(x - box.left - event.at * box.width, y - box.top)
        if (distance < best) {
          next = event
          best = distance
        }
      }
    }
    if (hovered === next) return
    hovered = next
    showEvent()
  }
  let spoken = false
  let position = -1
  const banner = {
    clock: legend([['clock', 'Q', '시계 넣기']]),
    select: legend([['mouse', 'E', '조사'], ['clock', 'Q', '시계 넣기']]),
  }
  for (const [icon, label] of [['stop', '멈추기'], ['rewind', '되감기'], ['play', '재생']])
    banner[icon] = legend([['wheel', '휠 ↑↓', '시간 조절'], [icon, 'E', label], ['back', '우클릭', '돌아가기']])
  let current = ''
  const write = (el, t) => {
    if (el.textContent !== t) el.textContent = t
  }
  const saved = lens.clone(),
    camera = lens.clone(),
    aim = new V(),
    eye = new V()
  const point = { G: p.glasses, D: p.door, K: p.knife, F: p.stains }
  const world = new V()
  const shadows = []
  p.glasses.traverse((o) => {
    if (o.material?.isMeshBasicMaterial && o.material.polygonOffset) shadows.push(o)
  })
  const homeKnife = p.knife.clone(false)
  let on = false,
    first = true,
    id = '',
    age = 0,
    lifetime = 0,
    v = 1,
    target = 1,
    run = 0,
    direction = -1,
    assist = false,
    observed = false,
    still = 0
  const pan = new T.Euler(0, 0, 0, 'YXZ')
  let movement,
    wind,
    notes,
    beforeGrip = 0,
    origin = 1,
    windX = 0,
    windY = 0,
    gripped = false,
    dragged = false,
    tock = 0,
    last = 1
  let doorAngle = 0
  const sounds = studySound(snd)
  const drop = tray.drop
  let nextTick = 0
  ink.objects = { ...point, drop }
  ink.marked = traced
  function hear() {
    if (snd.muted) return
    snd.sound('watch')
    snd.note(270, 0.23, 0.155, 0.118, -0.62, 'sine', 73)
    snd.note(710, 0.49, 0.12, 0.167, -0.46, 'noise', 115)
    snd.note(883, 0.72, 0.026, 0.21, -0.42, 'triangle', 682)
  }
  function prepare() {
    if (movement) return
    const c = timepiece()
    if (!notes) notes = marginalia(study)
    movement = chronometer(
      c.renderer,
      c.env,
      c.source,
      area,
      (n) => {
        if (id) adjust(n)
      },
      {
        foley(type) {
          if (snd.muted || !id || ctx.narrator.active || age < nextTick) return
          nextTick = age + 0.105
          fx.foley(type)
        },
      },
    )
  }
  async function warmup() {
    prepare()
    await movement.prepare()
    if (!on) movement.draw(1, 0)
  }
  function lift() {
    if (on) return
    on = true
    age = 0
    gripped = false
    snd.fade(0.002)
    hear()
    prepare()
    wind = movement
    wind.raise()
    area.hidden = false
    dial.style.opacity = '1'
    nextTick = tock = 0
  }
  function lower(immediate = false) {
    if (id) release()
    bookmark = 1
    if (on && !immediate && !snd.muted) snd.sound('watch')
    if (on) snd.fade(0.02)
    on = false
    if (immediate) {
      ink.amount = 0
      hide()
    }
  }
  function hide() {
    area.hidden = true
    wind?.stop()
    wind = null
  }
  function release() {
    if (!id) return
    if (ctx.narrator.active === 94 + ids.indexOf(id)) ctx.narrator.stop()
    wind?.stop()
    ink.stroke.value.x = 0
    for (const shadow of shadows) shadow.visible = true
    if (assist) {
      lens.copy(saved)
      lens.updateMatrixWorld()
    }
    bookmark = v > 0 && v < 1 ? v : 1
    passing = undefined
    hover(-1, -1)
    showEvent()
    scale.hidden = true
    id = ink.selected = ''
    observed = false
    assist = gripped = false
    v = target = 1
    run = 0
    tray.reset()
    p.door.rotation.y = doorAngle
    p.door.updateMatrixWorld()
    pin.intensity = 0
  }
  function select(key) {
    if (!ids.includes(key) || !key) return
    if (id) release()
    lift()
    doorAngle = p.door.rotation.y
    saved.copy(lens)
    id = ink.selected = key
    scale.hidden = false
    spoken = false
    pan.x = pan.y = 0
    lifetime = 0
    v = target = last = bookmark
    run = 0
    direction = -1
    assist = true
    still = 0
    observed = false
    fx.foley('pin')
    pose(0)
  }
  function frame(a, b, f = 48) {
    camera.position.copy(a)
    camera.lookAt(b)
    camera.fov = f
    camera.fov = Math.min(93, f * Math.max(1, (1.5 * innerHeight) / innerWidth))
    lens.aspect = innerWidth / innerHeight
    const t = step(lifetime, 0, 0.53)
    lens.position.copy(saved.position).lerp(a, t)
    lens.quaternion.copy(saved.quaternion).slerp(camera.quaternion, t)
    lens.rotateY(pan.y)
    lens.rotateX(pan.x)
    lens.fov = lerp(saved.fov, camera.fov, t)
    lens.updateProjectionMatrix()
    lens.updateMatrixWorld()
  }
  function pose(dt) {
    const g = id === 'G',
      d = id === 'D',
      k = id === 'K',
      f = id === 'F'
    p.door.visible = !g && !f
    p.glasses.visible = !d
    pin.intensity = 0
    if (g || f) {
      const t = v
      fall(p, t)
      for (const shadow of shadows) shadow.visible = t >= events.impact
      const a = p.glasses.position
      if (f) {
        const contact = p.glasses.localToWorld(new V(0.0001, 0.001, -0.031))
        drop.visible = v >= events.strike
        drop.scale.setScalar(0.0072)
        drop.position.copy(contact).lerp(world.set(1.965, 1.314, 0.56), 1 - step(v, events.strike, events.stain))
        p.stains.visible = v >= events.impact
      }
      const air = 1 - step(t, 0.368, 0.623)
      eye.set(1.764, 1.013, -0.562).lerp(world.set(0.918, 1.695, -0.459), air)
      aim.set(2.746, 0.088, 0.067).lerp(world.set(2.665, 0.786, 0.425), air)
      pin.position.copy(a).add(world.set(-0.22, 0.45, -0.21))
      pin.intensity = 0.27
      if (assist) frame(eye, aim, 44 + air * 13)
    }
    if (d) {
      p.poseDoor(doorAt(v, p.firstContact))
      eye.set(1.502, 1.092, -0.75)
      aim.set(2.899, 0.34, 0.137)
      if (assist) frame(eye, aim, 47)
    }
    if (k) {
      const blade = p.knife
      const pull = 1 - step(v, 0.951, 1)
      bladeAt(blade, v)
      blade.position.lerp(homeKnife.position, 1 - pull)
      blade.quaternion.slerp(homeKnife.quaternion, 1 - pull)
      tray.tray.visible = pull < 0.47
      const air = 1 - step(v, 0.21, 0.665)
      eye.set(1.103, 0.795, -0.63).lerp(world.set(1.13, 1.089, -0.894), air)
      aim.set(0.77, 0.397, 0.651).lerp(world.set(1.267, 0.844, 0.57), air)
      pin.position.copy(blade.position).add(world.set(-0.12, 0.375, 0.204))
      pin.intensity = 0.23
      if (assist) frame(eye, aim, 47 + air * 24)
    }
  }
  function manual() {
    if (!assist) return
    assist = false
    lens.copy(saved)
    lens.updateMatrixWorld()
  }
  function toggle() {
    if (!id) return
    if (assist) manual()
    else {
      saved.copy(lens)
      lifetime = 0
      pan.x = pan.y = 0
      assist = true
    }
  }
  function pick(x, y) {
    return id ? '' : findTarget(x, y, true)?.[0] || ''
  }
  function click(x, y) {
    if (!on) return
    if (!id) select(pick(x, y))
    else play()
  }
  function adjust(n) {
    still = 0
    run = 0
    target = clamp(n, 0, 1)
    direction = target > v ? 1 : -1
  }
  function play() {
    if (!id || gripped) return
    still = 0
    if (v === 0) direction = 1
    else if (v === 1) direction = -1
    run = run ? 0 : direction
    target = v
  }
  function down() {
    if (!id || gripped) return false
    if (hovered) {
      adjust(hovered.at)
      return true
    }
    windX = windY = 0
    origin = v
    beforeGrip = run
    run = 0
    target = v
    gripped = true
    dragged = false
    return true
  }
  function move(x, y) {
    if (!gripped) {
      if (assist) {
        pan.x = clamp(pan.x - y * 0.00121, -0.414, 0.414)
        pan.y = clamp(pan.y - x * 0.00121, -0.781, 0.781)
        return true
      }
      return false
    }
    windX += x
    windY += y
    if (Math.hypot(windX, windY) > 4) dragged = true
    if (dragged) adjust(origin + (windX + windY) / Math.max(innerHeight * 0.51, 260))
    return true
  }
  function up() {
    if (!gripped) return
    gripped = false
    if (!dragged) {
      if (beforeGrip) target = v
      else play()
    }
  }
  function key(k) {
    if (!on) return false
    still = 0
    if (k === 'KeyQ') {
      lower()
      return true
    }
    if (k === 'Escape') {
      if (id) release()
      else lower()
      return true
    }
    if (k === 'KeyZ') {
      toggle()
      return true
    }
    if (k === 'KeyE' || k === 'Enter') {
      click()
      return true
    }
    if (k === 'KeyR' || k === 'Space') {
      play()
      return true
    }
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      if (id) adjust(target + (k === 'ArrowLeft' ? -0.058 : 0.058))
      return true
    }
    if (/^Digit[1-4]$/.test(k)) {
      select(ids[+k.at(-1) - 1])
      return true
    }
    if (/^Key[WASDC]$/.test(k)) {
      manual()
      return false
    }
    if (k === 'KeyP') {
      wind?.stop()
      gripped = false
      return false
    }
    if (['KeyN', 'KeyI', 'Digit5', 'Digit6'].includes(k)) lower(true)
    return false
  }
  function tick(dt) {
    if (!on && !wind) return
    age += dt
    if (on) ink.amount = Math.min(1, ink.amount + dt / (first ? 1.16 : 0.54))
    else ink.amount = Math.max(0, ink.amount - dt / 0.46)
    if (ink.amount === 1) first = false
    if (!on && !ink.amount) {
      hide()
      return
    }
    area.style.opacity = String(step(ink.amount, 0.015, 0.48))
    if (on && !snd.muted && !ctx.narrator.active && age > tock && (!id || (v === target && !run))) {
      tock = age + 1
      snd.note(1751, 0.037, 0.032, 0, -0.57, 'noise', 412)
    }
    if (id) {
      lifetime += dt
      if (run && ink.amount > 0.68 && lifetime > 0.42)
        target = clamp(target + run * dt * (run > 0 ? 0.316 : 0.189), 0, 1)
      const delta = target - v
      v += clamp(delta * (1 - Math.exp(-19 * dt)), -dt * 0.91, dt * 0.91)
      if (Math.abs(v - target) < 0.0012) v = target
      const marker = Math.round(1000 * v)
      if (marker !== position) {
        position = marker
        rail.style.setProperty('--at', marker / 10 + '%')
        rail.setAttribute('aria-valuenow', String(marker / 10))
      }
      if (on && ink.amount > 0.61 && v < passages[id][0] && !spoken) {
        spoken = true
        if (!snd.muted) ctx.narrator.say(94 + ids.indexOf(id))
      }
      if (on) {
        let crossed
        for (const event of discoveries) {
          if (event.dot.hidden && event.source !== id) continue
          const passed = (event.at - last) * (event.at - v) <= 0
          if (!passed && (event.dot.hidden || Math.abs(event.at - v) >= 0.005)) continue
          if (event.dot.hidden) {
            event.dot.hidden = false
            nextTick = age + 0.125
          }
          if (!crossed || Math.abs(event.at - v) < Math.abs(crossed.at - v)) crossed = event
        }
        if (crossed) {
          passing = crossed
          until = age + 1.2
        } else if (age >= until) passing = undefined
        showEvent()
      }
      pose(dt)
      sounds.scrub(id, last, v, Math.abs(v - last) > dt * 0.52)
      if (v === 0 && !target && run <= 0) {
        run = 0
        direction = 1
      } else if (v === 1 && target === 1 && run >= 0) {
        run = 0
        direction = -1
      }
      if (!v && !observed) {
        observed = true
        still = 0
        record(id, true)
      }
      last = v
    }
    notes(id, v, dt, age, drop)
    wind.draw(v, dt, !on)
    const key = id || pick(),
      name = exhibits.find((a) => a[0] === key)?.[1] || ''
    write(title, id ? name : '')
    pointLabel(focus, id ? '' : name, ...ctx.aim())
    const guide = id ? (run ? 'stop' : direction > 0 ? 'play' : 'rewind') : key ? 'select' : 'clock'
    if (guide !== current) {
      current = guide
      help.innerHTML = banner[guide]
    }
    if (id) {
      still += dt
      title.style.opacity = String(1 - step(lifetime, 1.26, 2.06))
      help.style.opacity = String(1 - 0.23 * step(still, 2.5, 3.45))
    } else {
      title.style.opacity = '1'
      help.style.opacity = '1'
    }
    area.classList.toggle('aim', ctx.freeLook() && !id)
  }
  function wheel(d) {
    if (!on || !id) return false
    if (gripped) dragged = true
    adjust(target + clamp(d * 0.0011, -0.154, 0.154))
    return true
  }
  dial.onwheel = (e) => {
    e.preventDefault()
    wheel(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1))
  }
  return {
    warmup,
    hover,
    select,
    click,
    key,
    tick,
    lift,
    lower,
    manual,
    down,
    move,
    up,
    cancel() {
      wind?.stop()
      gripped = false
    },
    wheel,
    get overEvent() {
      return !!hovered
    },
    get selected() {
      return id
    },
    get active() {
      return on
    },
    get assist() {
      return assist
    },
    get grip() {
      return gripped
    },
    get state() {
      return {
        on,
        id,
        watch: wind?.stats(),
        visible: {
          G: p.glasses.visible,
          D: p.door.visible,
          F: p.stains.visible,
          K: p.knife.visible,
          tray: tray.tray.visible,
          drop: drop.visible,
        },
        v,
        target,
        run,
        assist,
        amount: ink.amount,
        observed,
        gripped,
        hover: on && !id ? pick() : '',
        eye: lens.position.toArray(),
        fov: lens.fov,
      }
    },
  }
}
