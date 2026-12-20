import * as T from 'three'
import { ink } from '../presentation/folio/ink'
import { chronometer } from '../presentation/folio/chronometer'
import { marginalia } from '../presentation/folio/marginalia'
import { bladeAt, fall } from './trace'
import { exhibits } from '../cases/blake/proof'
const { clamp, smoothstep: step, lerp } = T.MathUtils,
  V = T.Vector3
const ids = 'GDFK'
export function temporal(ctx, root, tray, timepiece, record, fx) {
  const { study, seen, snd } = ctx,
    { props: p, lens, walk } = study
  const area = root.getElementById('time'),
    dial = area.querySelector('figure')
  area.oncontextmenu = (e) => {
    e.preventDefault()
    e.stopPropagation()
    key('Escape')
  }
  const title = area.querySelector('strong'),
    help = area.querySelector('footer'),
    focus = area.querySelector('output')
  const write = (el, t) => {
    if (el.textContent !== t) el.textContent = t
  }
  const saved = lens.clone(),
    camera = lens.clone(),
    aim = new V(),
    eye = new V()
  const point = { G: p.glasses, D: p.door, K: p.knife, F: p.stains }
  const pickRay = new T.Raycaster()
  const world = new V(),
    screen = new T.Vector2()
  const shadows = []
  p.glasses.traverse((o) => {
    if (o.material?.isMeshBasicMaterial && o.material.polygonOffset) shadows.push(o)
  })
  const homeKnife = p.knife.clone(false),
    landing = p.glasses.position.clone()
  let on = false,
    first = true,
    id = '',
    age = 0,
    lifetime = 0,
    v = 1,
    target = 1,
    run = 0,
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
  const pin = new T.PointLight(0xffecca, 0, 2.12)
  study.study.add(pin)
  const drop = tray.drop
  ink.objects = { ...point, drop }
  ink.marked = seen
  function hear() {
    snd.sound('watch')
    snd.note(270, 0.23, 0.155, 0.118, -0.62, 'sine', 73)
    snd.note(710, 0.49, 0.12, 0.167, -0.46, 'noise', 115)
    snd.note(883, 0.72, 0.026, 0.21, -0.42, 'triangle', 682)
  }
  function lift() {
    if (on) return
    on = true
    age = 0
    gripped = false
    fx.mute(snd.muted)
    snd.fade(0.002)
    hear()
    const c = timepiece()
    if (!notes) notes = marginalia(study)
    movement ??= chronometer(
      c.renderer,
      c.env,
      c.source,
      area,
      (n) => {
        if (id) adjust(n)
      },
      fx,
    )
    wind = movement
    wind.raise()
    area.hidden = false
    dial.style.opacity = '1'
    tock = 0
  }
  function lower(immediate = false) {
    if (id) release()
    if (on && !immediate) snd.sound('watch')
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
    wind?.stop()
    ink.stroke.value.x = 0
    for (const shadow of shadows) shadow.visible = true
    if (assist) {
      lens.copy(saved)
      lens.updateMatrixWorld()
    }
    id = ink.selected = ''
    observed = false
    assist = gripped = false
    v = target = 1
    run = 0
    tray.reset()
    pin.intensity = 0
  }
  function select(key) {
    if (!ids.includes(key) || !key) return
    if (id) release()
    lift()
    saved.copy(lens)
    id = ink.selected = key
    pan.x = pan.y = 0
    lifetime = 0
    v = target = last = 1
    run = 0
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
      const t = g ? v : v < 0.4 ? 0.248 + (v / 0.4) * 0.3 : 0.68 + 0.32 * step(v, 0.4, 1)
      fall(p, t)
      for (const shadow of shadows) shadow.visible = t >= 0.514
      const a = p.glasses.position
      if (f) {
        const contact = p.glasses.localToWorld(new V(0.0001, 0.001, -0.031))
        drop.visible = true
        drop.scale.setScalar(0.0072)
        drop.position.copy(contact).lerp(world.set(1.965, 1.314, 0.56), 1 - step(v, 0.01, 0.122))
        p.stains.visible = v > 0.402
      }
      const air = 1 - step(t, 0.368, 0.623)
      eye.set(1.764, 1.013, -0.562).lerp(world.set(0.918, 1.695, -0.459), air)
      aim.set(2.746, 0.088, 0.067).lerp(world.set(2.665, 0.786, 0.425), air)
      pin.position.copy(a).add(world.set(-0.22, 0.45, -0.21))
      pin.intensity = 0.27
      if (assist) frame(eye, aim, 44 + air * 13)
    }
    if (d) {
      p.poseDoor(v)
      eye.set(1.502, 1.092, -0.75)
      aim.set(2.899, 0.34, 0.137)
      if (assist) frame(eye, aim, 47)
    }
    if (k) {
      const blade = p.knife
      const pull = 1 - step(v, 0.921, 1)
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
  function pick(x = innerWidth / 2, y = innerHeight / 2) {
    if (id) return ''
    screen.set((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight)
    pickRay.setFromCamera(screen, lens)
    let key = '',
      best = Infinity
    const hit = pickRay.intersectObject(p.door, true)[0]
    if (hit) {
      best = hit.distance
      key = 'D'
    }
    for (const k of ['G', 'F', 'K']) {
      if (k === 'G') world.copy(landing)
      if (k === 'K') world.set(1.01, 0.061, 0.946)
      if (k === 'F') world.copy(p.trace(0.22))
      let dist = lens.position.distanceTo(world)
      if (dist > best + 0.012) continue
      world.project(lens)
      if (world.z < 0 || world.z > 1) continue
      const gap = Math.hypot((world.x - screen.x) * innerWidth, (world.y - screen.y) * innerHeight)
      const tol =
        innerHeight * (0.029 + (k === 'K' ? 0.154 : 0.091) / (2 * dist * Math.tan((lens.fov * Math.PI) / 360)))
      if (gap < tol) {
        best = dist
        key = k
      }
    }
    return key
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
  }
  function play() {
    still = 0
    if (!id) {
      click()
      return
    }
    run = run ? 0 : v < 0.007 ? 1 : -1
    target = v
  }
  function down() {
    if (!id || gripped) return false
    windX = windY = 0
    origin = v
    beforeGrip = run
    run = 0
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
    if (k === 'KeyR' || k === 'Space' || k === 'KeyE' || k === 'Enter') {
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
    if (['KeyN', 'KeyV', 'KeyT', 'KeyI', 'Tab', 'Digit5', 'Digit6'].includes(k)) lower(true)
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
    if (on && age > tock) {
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
      pose(dt)
      const beats = { K: [0.68, 0.22], G: [0.68, 0.52], D: [p.firstContact], F: [0.4, 0.122] }[id]
      if (beats.some((b) => last >= b && v < b)) {
        fx.foley('pin')
        snd.note(id === 'K' ? 169 : 1194, 0.24, 0.084, 0, 0.32, 'triangle', 83)
      }
      if (!v || (v === 1 && run > 0)) run = 0
      if (!v && !observed) {
        observed = true
        still = 0
        record(id)
      }
      last = v
    }
    notes(id, v, dt, age, drop)
    wind.draw(v, dt, !on)
    const key = id || pick(),
      name = exhibits.find((a) => a[0] === key)?.[1] || ''
    write(title, id ? name + (observed ? '　·　기록함' : '') : '시간 조사')
    write(focus, id ? '' : key ? 'E　' + name : '')
    write(
      help,
      id
        ? '휠　시계 돌리기　　 R　' +
            (run ? '멈추기' : v === 0 ? '정방향 재생' : '자동 되감기') +
            '　　 Z　' +
            (assist ? '자유 시점' : '물건 보기') +
            '　　 우클릭　놓기'
        : 'E　붉은 물건 선택　　 1 ~ 4　물건 찾기　　 Q　시계 넣기',
    )
    if (id) {
      still += dt
      title.style.opacity = observed ? '1' : String(1 - step(lifetime, 1.26, 2.06))
      help.style.opacity = String(1 - 0.83 * step(still, 2.5, 3.45))
    } else {
      title.style.opacity = '1'
      help.style.opacity = '1'
    }
    area.classList.toggle('aim', !assist)
  }
  function wheel(d) {
    if (!on || !id) return false
    adjust(target + clamp(d * 0.0011, -0.154, 0.154))
    return true
  }
  dial.onwheel = (e) => {
    e.preventDefault()
    wheel(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1))
  }
  return {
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
