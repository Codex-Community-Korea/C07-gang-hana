import { bindBack } from '../../app/back'
import * as T from 'three'
import { chronometer } from './chronometer'
import { records } from '../../cases/blake/case'

export function observation(study, selection, done, clock) {
  const { lens, props } = study,
    glasses = selection === 'G'
  const restore = lens.clone(),
    origin = props.glasses.position.clone()
  const other = glasses ? props.door : props.glasses
  const visible = other.visible
  const panel = document.createElement('div'),
    root = panel.attachShadow({ mode: 'open' })
  panel.dataset.vestigeTrace = selection
  root.innerHTML = `<style>
 :host{all:initial;position:fixed;inset:0;z-index:2147483644;display:grid;align-items:end;background:linear-gradient(0deg,#0e0a06ed,transparent 38%),radial-gradient(ellipse,transparent 48%,#10060066);color:#ffedcb;font:clamp(15px,1.84vh,23px) FolioKR,serif;text-shadow:0 2px 4px #120700;user-select:none;touch-action:none}
 div{width:min(84vw,760px);margin:0 auto 4.5vh;text-align:center}
 section{font-family:Caslon;letter-spacing:.22em;color:#e6b87e;font-size:.87em;text-transform:uppercase}
 h2{font-size:1.45em;margin:.27em 0 .28em;font-weight:400}
 label{display:flex;gap:20px;align-items:center;white-space:nowrap;justify-content:center;font-size:.8em}
 p{font-size:.95em;min-height:1.8em;margin:1em auto}
 input{appearance:none;background:linear-gradient(90deg,#ba8e55,#efcea0,#d4ad78);width:72%;height:1px;cursor:ew-resize;accent-color:#f9d7a7;outline-offset:14px}
 input::-webkit-slider-thumb{appearance:none;box-sizing:border-box;width:14px;height:14px;transform:rotate(45deg);background:#eed3a5;border:3px solid #533418;box-shadow:0 0 0 1px #f9dcb2,0 0 14px #fff5ba69}
 label:before,label:after{content:'◆';font-size:.61em;color:#f6d39a}
 section:before,section:after{content:'';display:inline-block;width:5em;height:1px;background:#f2cb96a8;vertical-align:middle;margin:0 1em}
 button{color:#f6dfb8;font:inherit;font-size:.8em;background:none;cursor:pointer;border:none;padding:12px 22px;margin-top:14px;border-bottom:1px solid #b38a5799}
 button:focus-visible,button:hover{color:white;border-color:#ffd8a2}
 figure{position:absolute;right:2.2vw;bottom:4.6vh;margin:0;width:min(22vw,37vh);text-align:center}
 figure canvas{width:100%;aspect-ratio:1.2333;display:block;outline:none;touch-action:none;filter:drop-shadow(4px 7px 12px #0d0401aa)}
 figcaption{font-size:.79em;letter-spacing:.06em;color:#ebd3a8}
 @media(min-aspect-ratio:6/5){div{width:min(55vw,760px)}}
 @media(max-aspect-ratio:6/5){figure{bottom:auto;top:4vh;width:32vw}figcaption{display:none}}
 @media(max-height:560px){h2{font-size:1.2em}p{margin:2px 0}button{margin-top:2px;padding:6px 10px}section{display:none}}
 </style><figure><figcaption>시계 반대 방향으로 돌리기</figcaption></figure><div>
 <section>${records[selection].en}　·　Vestige</section><h2>${glasses ? '금테 안경' : '문 아래 황동판'}</h2>
 <p aria-live="polite"></p>
 <label>이전<input type="range" min="0" max="1000" value="1000" aria-label="사물 되감기">발견 당시</label>
 <button id="rewind">되감기　R</button><button id="leave">수첩으로　우클릭</button>
 </div>`
  const find = (q) => root.querySelector(q),
    range = find('input'),
    msg = find('p'),
    rewind = find('#rewind'),
    back = find('#leave')
  const control = new AbortController()
  const timer = clock.source
    ? chronometer(clock.renderer, clock.env, clock.source, root, adjust, clock.audio)
    : null
  if (!timer) find('figure').hidden = true
  else find('figure').append(find('figcaption'))
  let active = true,
    observed = false,
    position = 1,
    aim = 1,
    playing = false,
    frame = 0,
    last = 0
  const look = new T.Vector3(),
    eye = new T.Vector3()
  const scene = study.study,
    light = new T.PointLight(0xffda9f, 0.27, 1.65, 2)
  scene.add(light)
  const arc = Array.from({ length: 85 }, (_, j) => {
    const t = j / 84
    if (glasses) {
      props.poseGlasses(t)
      return props.trace(t).setY(0.003)
    }
    return props.sweep(t).setY(0.003)
  })
  props.poseGlasses(1)
  const glow = new T.MeshBasicMaterial({
    color: glasses ? '#b3dcd1' : '#e9a658',
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  })
  const thread = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arc), 84, 0.00165, 6, false), glow)
  scene.add(thread)
  const sparkle = new T.Mesh(new T.TorusGeometry(0.017, 0.0014, 5, 48), glow)
  sparkle.rotation.x = -Math.PI / 2
  sparkle.position.copy(arc[0])
  scene.add(sparkle)
  const startEye = new T.Vector3(),
    startAt = new T.Vector3()
  const survey = new T.Vector3(1.634, 1.31, 0.16),
    centre = new T.Vector3(2.749, -0.18, 0.253)
  const doorEye = new T.Vector3(2.512, 0.974, -0.849),
    doorTarget = new T.Vector3(2.889, -0.45, 0.038)
  const halo = new T.Vector3(2.71, 0.69, 0.33)
  const fade = new T.MeshStandardMaterial({
    color: '#719da0',
    roughness: 0.85,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
  })
  const original = new Map()
  other.traverse((o) => {
    if (o.isMesh) original.set(o, o.material)
  })
  function isolate(a) {
    const changing = a > 0.005
    other.visible = visible && a < 0.999
    fade.opacity = 0.61 * (1 - a)
    original.forEach((m, o) => {
      o.material = changing ? fade : m
    })
  }
  function place(v) {
    const p = props.glasses
    const k = 1 - T.MathUtils.smoothstep(v, 0.76, 0.99)
    isolate(glasses ? 1 - T.MathUtils.smoothstep(v, 0.919, 1) : 1)
    light.position.set(2.234, 0.39, -0.773).lerp(halo, k)
    light.intensity = 0.25 + k * 0.61
    const step = glasses ? T.MathUtils.smoothstep(v, 0.38, 1) : v
    const offset = Math.round(84 * step) * 36
    thread.geometry.setDrawRange(offset, 84 * 36 - offset)
    sparkle.visible = step < 0.025
    if (glasses) {
      const path = T.MathUtils.smoothstep(v, 0.38, 1)
      props.poseGlasses(path)
      const rise = Math.max(0, 1 - v / 0.25)
      p.position.y += 0.235 * rise ** 2 + 0.044 * Math.abs(Math.sin(v * 21)) * Math.max(0, 1 - v / 0.31)
      p.rotation.z = -rise * 0.62
      startAt.copy(p.position).add(new T.Vector3(0.012, -0.006, 0.003))
      startEye.copy(p.position).add(new T.Vector3(-0.128, 0.124, -0.201))
      look.copy(startAt).lerp(centre, k)
      look.y += rise * 0.17
      look.x += rise * 0.06
      eye.copy(startEye).lerp(survey, k)
      lens.fov = 36 + 14 * k
    } else {
      props.poseDoor(v)
      const pivot = props.door.position
      const a = v * Math.PI * 0.5
      const nx = -Math.cos(a),
        nz = -Math.sin(a)
      startAt.set(pivot.x - 0.945 * Math.sin(a), 0.028, pivot.z + 0.945 * Math.cos(a))
      startEye.set(
        startAt.x + 0.215 * nx - 0.022 * Math.sin(a),
        0.089,
        startAt.z + 0.215 * nz + 0.022 * Math.cos(a),
      )
      eye.copy(startEye).lerp(doorEye, k)
      look.copy(startAt).lerp(doorTarget, k)
      lens.fov = 38 + 16 * k
    }
    lens.aspect = innerWidth / innerHeight
    lens.position.copy(eye)
    lens.lookAt(look)
    lens.updateProjectionMatrix()
    lens.updateMatrixWorld()
    range.value = String(Math.round(v * 1000))
    if (v < 0.055) observed = true
    const hint = observed
      ? glasses
        ? '마루에 떨어진 안경이 잠시 뒤 옆으로 밀렸다.'
        : '문 아래 황동판에 난 흠집이 마룻바닥 위로 원을 그린다.'
      : v > 0.97
        ? '휠을 올리거나 아래 표시를 왼쪽으로 끌어 보자.'
        : glasses
          ? v > 0.38
            ? '안경테가 바닥을 긁는다.'
            : v > 0.25
              ? '안경이 바닥에 떨어졌다.'
              : '안경이 마루에 닿기 직전이다.'
          : '문을 닫아 가며 황동판에 난 흠집을 따라가자.'
    if (msg.textContent !== hint) msg.textContent = hint
    back.textContent = observed
      ? '수첩에 기록　Enter'
      : clock.field
        ? '현장으로　우클릭'
        : '수첩으로　우클릭'
    rewind.textContent = playing ? '멈추기　R' : v <= 0.055 ? '다시 보기　R' : '되감기　R'
  }
  function tick(now) {
    if (!active) return
    const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016
    last = now
    if (playing) aim = Math.max(0, aim - dt * 0.32)
    position += (aim - position) * (1 - Math.exp(-dt * 15))
    if (Math.abs(aim - position) < 0.001) position = aim
    if (position === 0) playing = false
    place(position)
    timer?.draw(position, dt)
    frame = requestAnimationFrame(tick)
  }
  function toggle() {
    if (playing) {
      aim = position
      playing = false
    } else {
      if (position < 0.055) position = aim = 1
      playing = true
    }
  }
  function end() {
    if (!active) return
    active = false
    cancelAnimationFrame(frame)
    control.abort()
    timer?.detach()
    panel.remove()
    isolate(0)
    scene.remove(thread, light, sparkle)
    thread.geometry.dispose()
    sparkle.geometry.dispose()
    glow.dispose()
    light.dispose()
    fade.dispose()
    props.poseDoor(1)
    props.poseGlasses(1)
    props.glasses.position.copy(origin)
    props.glasses.rotation.z = 0
    lens.copy(restore)
    lens.updateMatrixWorld()
    done(observed)
  }
  function adjust(value) {
    playing = false
    aim = T.MathUtils.clamp(value, 0, 1)
  }
  window.addEventListener(
    'keydown',
    (e) => {
      e.stopImmediatePropagation()
      e.preventDefault()
      if (e.code === 'ArrowLeft') adjust(aim - 0.068)
      else if (e.code === 'ArrowRight') adjust(aim + 0.068)
      else if (!e.repeat) {
        if (['Escape', 'Backspace', 'Enter', 'KeyN'].includes(e.code)) end()
        if (['KeyR', 'Space'].includes(e.code)) toggle()
      }
    },
    { capture: true, signal: control.signal },
  )
  range.oninput = () => adjust(+range.value / 1000)
  panel.onwheel = (e) => {
    e.preventDefault()
    adjust(aim + e.deltaY * 0.001)
  }
  bindBack(panel, end, control.signal)
  back.onclick = end
  rewind.onclick = toggle
  document.body.append(panel)
  place(1)
  tick(performance.now())
  return end
}
