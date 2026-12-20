import * as T from 'three'

export function presentGlasses(source, proof) {
  if (!source) return
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setClearColor(0, 0)
  renderer.setSize(1000, 570, false)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  const canvas = renderer.domElement
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-0.074, 0.074, 0.04218, -0.04218, 0.02, 1)
  camera.position.set(0, 0, 0.31)
  const pivot = new T.Group(),
    offset = new T.Group(),
    model = source.clone()
  const materials = new Map()
  model.traverse((o) => {
    if (!o.material) return
    const m = o.material
    if (m.isMeshBasicMaterial && m.polygonOffset) {
      o.visible = false
      return
    }
    if (!materials.has(m)) {
      const copy = m.clone()
      if (copy.isMeshStandardMaterial && copy.transparent) copy.opacity = 0.077
      materials.set(m, copy)
    }
    o.material = materials.get(m)
  })
  model.rotation.set(0, 0, 0.606)
  model.position.set(0.004, -0.024, 0)
  pivot.add(offset)
  offset.add(model)
  scene.add(pivot)
  const env = new Float32Array(128 * 64 * 4)
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 128; x++) {
      const i = (y * 128 + x) * 4,
        b = y < 32 ? 0.12 : 0.34
      const a = x > 11 && x < 33 && y > 25 && y < 46 ? 3.3 : x > 83 && x < 95 && y > 28 ? 0.97 : 0
      env.set([b + a, b * 0.73 + a * 0.91, b * 0.47 + a * 0.77, 1], i)
    }
  const horizon = new T.DataTexture(env, 128, 64, T.RGBAFormat, T.FloatType)
  horizon.mapping = T.EquirectangularReflectionMapping
  horizon.needsUpdate = true
  scene.environment = horizon
  const top = new T.DirectionalLight(0xffe5bb, 2.3),
    side = new T.DirectionalLight(0xe9eaff, 1.37)
  top.position.set(-2, 3, 3)
  side.position.set(3, 0.1, -1)
  scene.add(top, side, new T.HemisphereLight(0xfff2d7, 0x8c5c39, 0.69))
  let close = false,
    raf = 0,
    angle = -0.25,
    elevation = 0.22,
    distance = 0,
    drag
  const label = document.createElement('span')
  const hint = () => {
    label.textContent = close
      ? '흰 실로 감은 안경다리　 ·　 클릭해 전체 보기'
      : '드래그로 돌리기　 ·　 클릭해 매듭 보기'
  }
  const card = proof.querySelector('canvas')
  function draw() {
    raf = 0
    pivot.rotation.set(elevation, Math.PI / 2 + angle, -0.094, 'ZXY')
    renderer.render(scene, camera)
  }
  function invalidate() {
    if (!raf) raf = requestAnimationFrame(draw)
  }
  function zoom() {
    close = !close
    distance = 0
    angle = close ? 0.22 : -0.25
    elevation = close ? -0.16 : 0.22
    offset.position.set(close ? -0.004 : 0, close ? -0.003 : 0, close ? 0.044 : 0)
    camera.zoom = close ? 3.6 : 1
    camera.updateProjectionMatrix()
    hint()
    invalidate()
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY, angle, elevation]
    distance = 0
  }
  canvas.onpointermove = (e) => {
    if (!drag) return
    const x = e.clientX - drag[0],
      y = e.clientY - drag[1]
    distance = Math.max(distance, Math.hypot(x, y))
    angle = drag[2] + x * 0.012
    elevation = drag[3] + y * 0.012
    invalidate()
  }
  canvas.onpointerup = (e) => {
    if (e.button === 0 && drag && distance < 5) zoom()
    drag = null
  }
  canvas.onpointercancel = canvas.onlostpointercapture = () => (drag = null)
  hint()
  return {
    show(v) {
      proof.classList.toggle('model', v)
      if (card) card.hidden = v
      if (v) {
        proof.append(canvas, label)
        invalidate()
      } else {
        canvas.remove()
        label.remove()
      }
    },
    zoom,
    dispose() {
      cancelAnimationFrame(raf)
      for (const m of materials.values()) m.dispose()
      horizon.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
