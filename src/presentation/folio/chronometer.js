import * as T from 'three'
import { glove } from './glove'

export function chronometer(r, environment, source, root, setPosition, audio) {
  const canvas = r.domElement,
    home = canvas.parentNode,
    figure = root.querySelector('figure')
  const inHand = root.id === 'time'
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-0.074, 0.074, 0.06, -0.06, 0.01, 1)
  if (inHand) {
    cam.left = -0.116
    cam.right = 0.111
    cam.top = 0.077
    cam.bottom = -0.10705
    cam.updateProjectionMatrix()
  }
  scene.environment = environment
  scene.environmentIntensity = 0.69
  cam.position.z = 0.33
  const daylight = new T.DirectionalLight(0xffefda, 2.05)
  daylight.position.set(-3, 4, 5)
  const windowLight = new T.DirectionalLight(0xffcf85, 2.94)
  windowLight.position.set(3, 4, -1.6)
  const fill = new T.HemisphereLight(0xffecda, 0xfaa752, 0.37)
  const watch = source.watch.clone()
  watch.rotation.order = 'YXZ'
  watch.position.set(0.012, -0.005, 0)
  const cap = watch.children[source.watch.children.indexOf(source.cover)]
  const seconds = watch.children[source.watch.children.indexOf(source.needle)]
  const sweep = new T.Group()
  const wire = new T.MeshStandardMaterial({ color: '#871e0c', metalness: 0.43, roughness: 0.27 })
  const hand = new T.Mesh(new T.BoxGeometry(0.00075, 0.036, 0.00026), wire)
  hand.position.y = 0.01
  const jewel = new T.Mesh(new T.TorusGeometry(0.0015, 0.00048, 8, 24), wire)
  jewel.position.y = -0.008
  sweep.position.z = 0.00767
  sweep.add(hand, jewel)
  watch.add(sweep)
  scene.add(watch, daylight, windowLight, fill)
  const gripModel = inHand ? glove(watch) : null
  if (inHand) {
    daylight.position.set(-0.148, 0.216, 0.241)
    daylight.intensity = 2.163
    daylight.castShadow = true
    daylight.shadow.mapSize.set(1024, 1024)
    Object.assign(daylight.shadow.camera, {
      left: -0.123,
      right: 0.123,
      top: 0.126,
      bottom: -0.126,
      near: 0.042,
      far: 0.7,
    })
    daylight.shadow.camera.updateProjectionMatrix()
    daylight.shadow.bias = -0.000114
    daylight.shadow.normalBias = 0.00023
    daylight.shadow.radius = 3
    windowLight.intensity = 3.58
    watch.traverse((o) => {
      if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true
    })
  }
  const hit = inHand ? figure : canvas
  const lastLabel = canvas.getAttribute('aria-label')
  canvas.setAttribute('aria-label', '회중시계를 돌려 되감기')
  hit.style.cursor = 'grab'
  const control = new AbortController()
  const old = r.shadowMap.enabled
  r.shadowMap.enabled = inHand
  r.setClearColor(0x000000, 0)
  r.setPixelRatio(1)
  r.setSize(inHand ? 962 : 666, inHand ? 780 : 540, false)
  figure.append(canvas)
  let value = 1,
    prior = 1,
    t = 0,
    grip = false,
    start = 0,
    at = 0
  function angle(e) {
    const b = canvas.getBoundingClientRect()
    return Math.atan2(
      e.clientY - b.top - b.height * (inHand ? 0.435 : 0.542),
      e.clientX - b.left - b.width * (inHand ? 0.533 : 0.58),
    )
  }
  function stop() {
    if (!grip) return
    grip = false
    hit.style.cursor = 'grab'
  }
  function listen(type, f) {
    hit.addEventListener(type, f, { signal: control.signal, capture: true })
  }
  listen('pointerdown', (e) => {
    if (e.button !== 0) return
    grip = true
    at = value
    start = angle(e)
    hit.setPointerCapture(e.pointerId)
    hit.style.cursor = 'grabbing'
    setPosition(at)
    e.stopImmediatePropagation()
  })
  listen('pointermove', (e) => {
    if (!grip) return
    const q = angle(e),
      d = q - start
    at = T.MathUtils.clamp(at + Math.atan2(Math.sin(d), Math.cos(d)) / 5.15, 0, 1)
    start = q
    setPosition(at)
    e.stopImmediatePropagation()
  })
  listen('pointerup', stop)
  listen('pointercancel', stop)
  listen('lostpointercapture', stop)
  let dirty = true,
    lag = 0,
    draws = 0
  function raise() {
    stop()
    dirty = true
    lag = t = 0
    prior = value = 1
  }
  function draw(p, dt, putAway = false) {
    const closing = inHand && putAway
    if ((closing ? t === 0 : t >= 1) && p === value && !dirty && Math.abs(lag) < 0.0005) return
    dirty = false
    lag = T.MathUtils.clamp(lag * Math.exp(-dt * 9) + (p - value) * 0.38, -0.055, 0.055)
    t = T.MathUtils.clamp(t + dt * (closing ? -2.75 : 1.62), 0, 1)
    const a = T.MathUtils.smoothstep(t, 0, 1)
    watch.rotation.set(0.15 + 0.13 * (1 - a), -0.14 - 0.14 * (1 - p), 0.104 + 0.063 * (1 - a), 'YXZ')
    watch.position.y = -0.005 - 0.11 * (1 - a)
    cap.rotation.set(0, -0.06 - 1.939 * a, 0, 'XYZ')
    if (inHand) {
      watch.position.set(0.005, -0.003 - 0.173 * (1 - a), 0)
      watch.rotation.set(
        0.085 + 0.18 * (1 - a) + lag * 0.4,
        -0.15 - 0.035 * (1 - p),
        -0.012 + 0.019 * (1 - p) + 0.177 * (1 - a) + lag,
        'YXZ',
      )
      gripModel.bend(a)
    }
    sweep.rotation.z = 2.575 - p * 5.15
    seconds.rotation.z = 1.29 - p * 12.566
    if (!closing && Math.abs(p - prior) > 0.053) {
      audio.foley('tick')
      prior = p
    }
    value = p
    r.render(scene, cam)
    draws++
  }
  return {
    prepare: () => r.compileAsync(scene, cam),
    draw,
    raise,
    stop,
    stats() {
      const { calls, triangles } = r.info.render
      return { draws, calls, triangles, ...r.info.memory, opening: t }
    },
    detach() {
      control.abort()
      hit.style.cursor = 'default'
      if (lastLabel == null) canvas.removeAttribute('aria-label')
      else canvas.setAttribute('aria-label', lastLabel)
      home.prepend(canvas)
      r.shadowMap.enabled = old
      gripModel?.dispose()
      daylight.shadow.dispose()
      wire.dispose()
      hand.geometry.dispose()
      jewel.geometry.dispose()
    },
  }
}
