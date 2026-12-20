import * as T from 'three'
import { contact } from '../../engine/geometry/kit'
import { lighting } from './lighting'
import { buildHall } from './hall'
import { weather } from './weather'
import { travellers } from './travellers'
import { coachman } from './coachman'

const { clamp, smoothstep } = T.MathUtils
export function station() {
  return prepareStation().take()
}

export function prepareStation() {
  const pending = buildStation()
  let stage
  function advance() {
    if (!stage?.done) stage = pending.next()
  }
  function take() {
    while (!stage?.done) advance()
    const result = stage.value
    stage.value = null
    return result
  }
  return { advance, take }
}

function* buildStation() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.035, 92)
  scene.background = new T.Color('#d5e3e9')
  scene.fog = new T.FogExp2('#c2ced4', 0.046)
  const releaseLighting = lighting(scene)
  yield
  const air = yield* weather(scene)
  yield
  yield* buildHall(scene)
  yield
  const passengers = yield* travellers(scene)
  yield
  const driver = yield* coachman(scene)
  const eye = new T.Vector3(1.2, 1.61, 4.95),
    mark = driver.body.position
  const aim = new T.Raycaster(),
    ndc = new T.Vector2()
  let yaw = Math.atan2(eye.x - mark.x, eye.z - mark.z),
    pitch = -0.045,
    phase = 0,
    bob = 0,
    conversation = 0,
    talking = false
  const fixed = new T.Vector3(),
    start = new T.Quaternion(),
    destination = new T.Quaternion()
  function step(t, dt = 0, keys = new Set()) {
    dt = clamp(dt, 0, 0.1)
    const aspect = innerWidth / innerHeight
    let walking = false
    if (!talking) {
      const f = Number(keys.has('KeyW')) - Number(keys.has('KeyS'))
      const s = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
      const speed = Math.hypot(f, s)
      const beforeX = eye.x,
        beforeZ = eye.z
      if (speed > 0) {
        const d = (dt * 1.86) / speed
        const approach = eye.z <= mark.z + 1.12 && f * Math.cos(yaw) > 0 && Math.abs(Math.sin(yaw)) < 0.35
        eye.x = clamp(eye.x + d * (s * Math.cos(yaw) - (approach ? 0 : f) * Math.sin(yaw)), -2.76, 2.04)
        eye.z = clamp(eye.z - d * (s * Math.sin(yaw) + f * Math.cos(yaw)), mark.z + 1.12, 5.76)
      }
      const distance = Math.hypot(eye.x - beforeX, eye.z - beforeZ)
      walking = distance > 0.0001
      phase += distance * 6.2
      bob = T.MathUtils.damp(bob, walking ? 1 : 0, 10, dt)
      camera.position.copy(eye)
      camera.position.y += 0.026 * bob * Math.sin(phase)
      camera.rotation.set(
        clamp(pitch + 0.81 * (1 - smoothstep(t, 0.66, 3.15)), -1.29, 1.41),
        yaw,
        0.003 * bob * Math.cos(phase * 0.5),
        'YXZ',
      )
    } else {
      conversation += dt
      const ease = smoothstep(conversation, 0, 0.86)
      camera.position.copy(eye).lerp(fixed, ease)
      camera.quaternion.slerpQuaternions(start, destination, ease)
    }
    camera.fov = Math.min(81, (55 - 9 * smoothstep(conversation, 0, 0.85)) * Math.max(1, 1.31 / aspect))
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    passengers(t)
    driver.update(t, camera.position, conversation)
    air.step(t, camera)
    return walking
  }
  step(0)
  return {
    scene,
    camera,
    step,
    get portrait() {
      return smoothstep(conversation, 0.15, 1.15)
    },
    look(dx, dy) {
      if (talking) return
      yaw -= dx * 0.0022
      pitch = clamp(pitch - dy * 0.0022, -1.29, 1.41)
    },
    target(x = innerWidth / 2, y = innerHeight / 2) {
      if (talking || Math.hypot(eye.x - mark.x, eye.z - mark.z) > 2.9) return false
      ndc.set((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight)
      aim.setFromCamera(ndc, camera)
      return aim.ray.distanceSqToSegment(driver.knees, driver.brow) < 0.41 * 0.41
    },
    greet() {
      if (talking) return
      talking = true
      start.copy(camera.quaternion)
      fixed.copy(mark).add(new T.Vector3(0.47, 1.574, 1.32))
      const center = new T.Vector3(mark.x + 0.117, 1.378, mark.z - 0.021)
      destination.setFromRotationMatrix(new T.Matrix4().lookAt(fixed, center, camera.up))
    },
    dispose() {
      air.dispose()
      releaseLighting()
      const resources = new Set()
      scene.traverse((o) => {
        if (o.isMesh) resources.add(o.geometry)
        if (o.isInstancedMesh) resources.add(o)
        if (o.material) {
          resources.add(o.material)
          for (const prop of Object.values(o.material)) if (prop?.isTexture && prop !== contact) resources.add(prop)
        }
      })
      resources.forEach((r) => r.dispose())
      scene.clear()
    },
  }
}
