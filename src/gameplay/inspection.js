import * as T from 'three'
import { held, stage } from '../engine/render/film'

const { clamp, damp } = T.MathUtils

function copyObject(source) {
  const model = source.clone(false)
  for (const child of source.children) {
    if (!child.visible || child.name.startsWith('Ink on ')) continue
    if (child.material?.isMeshBasicMaterial && child.material.polygonOffset) continue
    model.add(copyObject(child))
  }
  return model
}

export function inHand(source, id, carriage) {
  const paper = id === 'A' || id === 'L'
  const origin = paper ? source.parent : source
  const visible = origin.visible
  const previous = carriage.visible
  const pivot = new T.Group()
  const model = copyObject(source)
  model.position.setScalar(0)
  model.scale.setScalar(1)
  let back
  if (paper) {
    model.rotation.set(Math.PI / 2, 0, 0)
    model.material = source.material.clone()
    model.material.side = T.FrontSide
    back = source.clone(false)
    back.position.setScalar(0)
    back.material = model.material.clone()
    back.material.side = T.BackSide
    back.material.map = null
    model.add(back)
  } else if (id === 'G') model.rotation.set(0, -Math.PI / 2, 0.606, 'YXZ')
  else model.rotation.set(0, 0.18, -0.65)
  const bounds = new T.Box3().setFromObject(model, true)
  const size = bounds.getSize(new T.Vector3())
  model.position.sub(bounds.getCenter(new T.Vector3()))
  pivot.add(model)
  pivot.position.z = -1
  pivot.rotation.set(0.16, -0.12, 0, 'YXZ')
  carriage.visible = origin.visible = false
  stage.add(pivot)
  const anchor = new T.Vector2()
  let x = 0,
    y = 0,
    mag = 1,
    zoom = 1
  return {
    drag(dx, dy) {
      x = clamp(x + dy * 0.009, -1.53, 1.53)
      y += dx * 0.009
    },
    flip() {
      x = 0
      y = Math.round(y / Math.PI) * Math.PI + Math.PI
      mag = 1
    },
    wheel(d, px, py) {
      if (paper && mag <= 1.01 && d < 0) {
        anchor.set(
          clamp(((px - innerWidth / 2) * 0.65) / innerHeight - pivot.position.x, -0.16, 0.16),
          clamp(((innerHeight / 2 - py) * 0.65) / innerHeight, -0.19, 0.19),
        )
      }
      mag = clamp(mag * Math.exp(-d * 0.001), 0.7, paper ? 2.46 : 1.84)
    },
    resetZoom() {
      mag = 1
    },
    tick(dt, reading, translatePose) {
      const aspect = innerWidth / innerHeight
      const side = reading && aspect > 0.89
      held.studyAmount = Math.min(1, held.studyAmount + dt * 4.5)
      const t = T.MathUtils.smoothstep(held.studyAmount, 0, 1)

      pivot.rotation.x = damp(pivot.rotation.x, x, 16, dt)
      pivot.rotation.y = damp(pivot.rotation.y, y, 16, dt)
      zoom = damp(zoom, mag, 16, dt)
      const pan = Math.max(0, zoom - 1)
      const detail = T.MathUtils.smoothstep(zoom, 1, 1.26)
      pivot.position.x = damp(
        pivot.position.x,
        (side ? aspect * 0.325 * 0.399 * (1 - detail) : 0) - anchor.x * pan,
        12,
        dt,
      )
      pivot.rotation.z = damp(pivot.rotation.z, side ? -0.05 : 0.009, 12, dt)
      if (paper) translatePose(pivot.rotation.x, pivot.rotation.y, pivot.rotation.z, zoom)
      pivot.position.y = 0.0338 - 0.09 * (1 - t) - anchor.y * pan
      const fit = Math.min(0.44 / size.y, ((side ? 0.296 : 0.49) * aspect) / Math.max(size.x, size.z))
      pivot.scale.setScalar(fit * zoom * (0.77 + 0.23 * t))
    },
    get pose() {
      return [pivot.rotation.x, pivot.rotation.y, zoom]
    },
    dispose() {
      pivot.removeFromParent()
      origin.visible = visible
      carriage.visible = previous
      held.studyAmount = 0
      if (paper) {
        model.material.dispose()
        back.material.dispose()
      }
    },
  }
}

export function handleInspection(modal, drag, wheel, click) {
  const events = new AbortController()
  const listen = (event, fn) => modal.addEventListener(event, fn, { signal: events.signal })
  let grip
  listen('pointerdown', (e) => {
    if (e.button || grip || e.target.closest('button')) return
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
    modal.setPointerCapture(e.pointerId)
  })
  listen('pointermove', (e) => {
    if (grip?.id !== e.pointerId) return
    const dx = e.clientX - grip.x,
      dy = e.clientY - grip.y
    if (!grip.moved && Math.hypot(dx, dy) < 4) return
    grip.moved = true
    grip.x = e.clientX
    grip.y = e.clientY
    drag(dx, dy)
  })
  listen('pointerup', (e) => {
    if (grip?.id !== e.pointerId || e.button) return
    if (!grip.moved) click()
    grip = null
  })
  listen('lostpointercapture', () => (grip = null))
  listen('wheel', (e) => {
    e.preventDefault()
    wheel(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), e.clientX, e.clientY)
  })
  return () => events.abort()
}
