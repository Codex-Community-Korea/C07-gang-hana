import * as T from 'three'
import { interior } from './interior'
import { parlour } from './parlour'
import { heirloom } from './heirloom'
export { prepareManor } from './parlourLight'

const { clamp, smoothstep, lerp } = T.MathUtils
const V = T.Vector3
const bounds = (x, y, z, w, h, d) => new T.Box3().setFromCenterAndSize(new V(x, y, z), new V(w, h, d))
const obstacles = [
  [-1.054, 1.054, 0.578, 1.85],
  [1.011, 2.38, -0.612, 0.851],
  [-2.38, -1.011, -0.612, 0.851],
  [0.295, 1.333, -1.086, -0.272],
  [-3, -1.103, -2.11, -1.246],
]
const clear = (x, z) =>
  !obstacles.some(([left, right, near, far]) => x > left && x < right && z > near && z < far)

export function manor({ sound = () => {}, say = () => {} } = {}) {
  const room = interior(63)
  const { scene, camera } = room
  const { sun, dust, releaseLight } = parlour(room)
  const { lid, board, prints, dispose } = heirloom(room)
  const shade = new T.Mesh(
    new T.PlaneGeometry(8, 8),
    new T.MeshBasicMaterial({ color: 0x110c0a, transparent: true, depthWrite: false, opacity: 0 }),
  )
  scene.add(shade)
  const ray = new T.Raycaster()
  const pointer = new T.Vector2()
  const cursor = [0.5, 0.5]
  const hit = new V()
  const eye = new V(0.493, 1.628, 2.648)
  const chest = bounds(0, 0.91, 1.213, 0.56, 0.18, 0.422)
  const atlas = bounds(0.821, 0.898, -0.681, 0.671, 0.428, 0.446)
  const handle = bounds(-0.542, 1.014, -1.903, 0.188, 0.341, 0.158)
  const backing = bounds(0, 0.892, 1.213, 0.458, 0.047, 0.325)
  const corner = bounds(0.153, 0.892, 1.307, 0.07, 0.028, 0.052)
  const idle = new Set()
  let yaw = 0.336,
    pitch = -0.386,
    stride = 0
  let mode = 'room',
    prior = 'room',
    zoom = -1,
    changed = 0,
    progress = 1,
    duration = 1
  let hinted = false
  let welcomed = false,
    compared = false
  const previous = camera.clone()
  const lastPrints = prints.map(() => new T.Object3D())
  let lastLid = 0
  function focus(next, seconds = 0.58) {
    previous.position.copy(camera.position)
    previous.quaternion.copy(camera.quaternion)
    previous.fov = camera.fov
    lastLid = lid.rotation.x
    prints.forEach(({ print }, i) => {
      lastPrints[i].position.copy(print.position)
      lastPrints[i].quaternion.copy(print.quaternion)
      lastPrints[i].scale.copy(print.scale)
    })
    prior = mode
    mode = next
    cursor[0] = 0.5
    cursor[1] = next === 'open' ? 0.63 : 0.5
    changed = 0
    duration = seconds
    progress = 0
  }
  function pose(x, y, z, a, b, c, fov) {
    camera.position.set(x, y, z)
    camera.lookAt(a, b, c)
    camera.fov = fov
  }
  function extraction() {
    if (prior === 'lift' && mode === 'compare') return progress
    if (prior === 'compare' && mode === 'lift') return 1 - progress
    return null
  }
  const tilt = new T.Euler()
  function positionCard(card, i) {
    const { print, width, height, position, rotation } = card
    const last = lastPrints[i]
    const single = mode === 'lift' && i === 0
    const dual = mode === 'compare' || mode === 'zoom'
    if (single || dual) {
      const front = mode === 'zoom' && zoom === i
      const behind = mode === 'zoom' && !front
      const horizontal = camera.aspect > 1.26
      const side = i === 0 ? -1 : 1
      const offset = single
        ? horizontal
          ? -0.584
          : 0
        : front
          ? 0
          : behind
            ? 1.87 * side
            : horizontal
              ? 0.466 * side
              : 0
      const vertical = single ? (horizontal ? 0.031 : 0.681) : front || horizontal ? 0 : -0.47 * side
      const depth = front ? 0.285 : 0.344
      const half = depth * Math.tan((camera.fov * Math.PI) / 360)
      const fraction = single ? (horizontal ? 0.329 : 0.68) : front ? 0.843 : horizontal ? 0.436 : 0.768
      const maxHeight = single ? (horizontal ? 0.62 : 0.249) : front ? 0.815 : horizontal ? 0.694 : 0.423
      print.position
        .set(offset * half * camera.aspect, vertical * half, -depth)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
      print.scale.setScalar(2 * half * Math.min((camera.aspect * fraction) / width, maxHeight / height))
      print.quaternion
        .setFromEuler(tilt.set(-0.021, -0.045 * side, front ? 0 : side * (single ? 0.087 : 0.027)))
        .premultiply(camera.quaternion)
    } else {
      print.position.copy(position)
      print.scale.setScalar(1)
      print.quaternion.copy(rotation)
    }
    let blend = progress
    const pull = extraction()
    if (i === 1 && pull !== null) {
      const slide = smoothstep(pull, 0.23, 0.95)
      blend = mode === 'compare' ? slide : 1 - slide
      print.position.x += 0.152 * Math.sin(slide * Math.PI)
    }
    print.position.lerp(last.position, 1 - blend)
    print.quaternion.slerp(last.quaternion, 1 - blend)
    print.scale.lerp(last.scale, 1 - blend)
    if (blend < 1 && last.position.distanceToSquared(print.position) > 0.00001)
      print.position.y += 0.066 * Math.sin(blend * Math.PI)
    print.updateMatrixWorld()
  }
  function hint() {
    if (mode === 'room') say(compared ? '지도책과 문손잡이를 사진과 대조해 보자.' : '탁자 위 유품 상자를 살펴보자.')
    else if (mode === 'open') say('액자 속 사진을 꺼내 보자.')
    else if (mode === 'lift') {
      if (hinted) say('오른쪽 아래, 사진 모서리가 살짝 들떠 있군.')
      else say('액자에 남은 자국이 두 겹이다.', 3, 83)
      hinted = true
    }
  }
  function step(t, dt, keys = idle) {
    if (!welcomed && t > 0.7) {
      welcomed = true
      say('아가씨, 호손 탐정님께서 오셨습니다.', 3.6, 79)
    }
    dust.update(t)
    camera.aspect = innerWidth / innerHeight
    changed += dt
    if (mode === 'lift' && !hinted && !compared && changed >= duration + 8) hint()
    const before = progress
    progress = smoothstep(changed, 0, duration)
    let distance = 0
    if (mode === 'room') {
      const f = +keys.has('KeyW') - +keys.has('KeyS')
      const side = +keys.has('KeyD') - +keys.has('KeyA')
      if ((f || side) && progress === 1) {
        const speed = (dt * 1.32) / Math.hypot(f, side)
        const x = clamp(eye.x + speed * (side * Math.cos(yaw) - f * Math.sin(yaw)), -2.545, 2.545)
        const z = clamp(eye.z - speed * (f * Math.cos(yaw) + side * Math.sin(yaw)), -1.637, 3.237)
        const px = eye.x,
          pz = eye.z
        if (clear(x, pz)) eye.x = x
        if (clear(eye.x, z)) eye.z = z
        distance = Math.hypot(eye.x - px, eye.z - pz)
        stride += distance * 10.3
      }
      camera.position.copy(eye)
      if (distance > 0.0001) camera.position.y += Math.sin(stride) * 0.013
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.fov = 63
    } else if (mode === 'books') {
      pose(0.733, 1.29, 0.18, 0.821, 0.883, -0.663, 47)
    } else if (mode === 'handle') {
      pose(-0.26, 1.295, -1.327, -0.542, 1.031, -1.933, 43)
    } else if (mode === 'open') {
      pose(0.015, 1.588, 1.698, 0, 1.028, 1.166, 48)
    } else if (mode === 'lift') {
      if (camera.aspect > 1.26) pose(-0.158, 1.487, 1.393, -0.14, 0.914, 1.214, 44)
      else pose(0, 1.62, 1.351, 0, 0.914, 1.096, 46)
    } else {
      pose(0.02, 1.498, 1.94, 0, 1.405, -2.1, 48)
    }
    if (mode === 'open' || mode === 'lift' || mode === 'books') {
      const ratio = mode === 'lift' && camera.aspect > 1.26 ? 1.68 : 1.06
      const fit = Math.max(1, ratio / camera.aspect)
      camera.fov = (360 / Math.PI) * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * fit)
    }
    camera.position.lerp(previous.position, 1 - progress)
    camera.quaternion.slerp(previous.quaternion, 1 - progress)
    camera.fov = lerp(previous.fov, camera.fov, progress)
    const open = mode === 'open' || mode === 'lift' || mode === 'compare' || mode === 'zoom'
    const angle = lerp(lastLid, open ? -1.838 : 0, progress)
    if (lid.rotation.x !== angle) sun.shadow.needsUpdate = true
    lid.rotation.x = angle
    const pull = extraction()
    board.rotation.y = pull === null ? 0 : -1.313 * smoothstep(pull, 0, 0.33) * (1 - smoothstep(pull, 0.67, 1))
    room.resize()
    shade.quaternion.copy(camera.quaternion)
    shade.position.set(0, 0, -0.455).applyQuaternion(camera.quaternion).add(camera.position)
    const dim = mode === 'zoom' ? 0.71 : mode === 'compare' ? 0.55 : 0
    shade.material.opacity =
      pull === null
        ? lerp(shade.material.opacity, dim, 1 - Math.exp(-dt * 6))
        : 0.55 * smoothstep(pull, 0.72, 1)
    shade.visible = shade.material.opacity > 0.001
    prints.forEach(positionCard)
    if (before < 1 && progress === 1) {
      if (mode === 'compare' && !compared) {
        compared = true
        say('어느 쪽이 이 방에서 찍은 사진이지?', 3.6, 80)
      }
    }
    return distance > 0.0001
  }
  function target(x, y) {
    if (progress < 1) return ''
    pointer.set((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight)
    ray.setFromCamera(pointer, camera)
    const on = (box) => ray.ray.intersectBox(box, hit)
    if (mode === 'room') {
      if (on(chest)) return '유품 상자'
      if (on(atlas)) return '지도책'
      if (on(handle)) return '문손잡이'
    } else if (mode === 'open') {
      if (on(backing)) return '액자 속 사진'
    } else if (mode === 'lift') {
      if (on(corner)) return '사진 모서리'
      if (on(backing)) return '눌린 자국'
    } else if (mode === 'compare' || mode === 'zoom') {
      if (ray.intersectObject(prints[0].print, true).length) return '인물 사진'
      if (ray.intersectObject(prints[1].print, true).length) return '응접실 사진'
    }
    return ''
  }
  function back() {
    if (mode === 'room') return
    say('')
    if (mode === 'zoom') {
      sound('photoTilt')
      focus('compare', 0.38)
    } else if (mode === 'compare' || mode === 'lift') {
      sound('photoSlide')
      focus(mode === 'compare' ? 'lift' : 'open')
    } else {
      if (mode === 'open') sound('caseClose')
      focus('room', 0.72)
    }
  }
  function act(x, y) {
    const label = target(x, y)
    if (!label) return
    if (mode === 'room') {
      if (label === '유품 상자') {
        sound('caseOpen')
        focus('open', 0.95)
      } else if (label === '지도책') {
        focus('books')
        if (compared) say('책등의 글자는 두 사진 모두 바로 읽힌다.', 4.4, 81)
      } else {
        focus('handle')
        if (compared) say('문손잡이도 두 사진 모두 왼쪽이군.', 3.6, 82)
      }
    } else if (mode === 'lift' && label === '눌린 자국') {
      hint()
    } else if (mode === 'open' || mode === 'lift') {
      say('')
      sound('photoSlide')
      focus(mode === 'open' ? 'lift' : 'compare', mode === 'open' ? 0.71 : 0.92)
    } else if (mode === 'compare') {
      sound('photoTilt')
      zoom = label === '인물 사진' ? 0 : 1
      focus('zoom', 0.43)
    } else if (mode === 'zoom') back()
  }
  changed = duration
  step(0, 0)
  return {
    scene,
    camera,
    step,
    target,
    act,
    back,
    hint,
    get canHint() {
      return mode === 'room' || mode === 'open' || mode === 'lift'
    },
    get atEpilogue() {
      return mode === 'compare' && progress === 1
    },
    get pointer() {
      return mode === 'open' || mode === 'lift' || mode === 'compare' || mode === 'zoom'
        ? [cursor[0] * innerWidth, cursor[1] * innerHeight]
        : null
    },
    look(dx, dy) {
      if (progress < 1) return
      if (mode !== 'room') {
        cursor[0] = clamp(cursor[0] + dx / innerWidth, 0, 1)
        cursor[1] = clamp(cursor[1] + dy / innerHeight, 0, 1)
        return
      }
      yaw -= dx * 0.00235
      pitch = clamp(pitch - dy * 0.00235, -1.47, 1.26)
    },
    dispose() {
      dust.dispose()
      releaseLight()
      dispose()
      room.dispose()
    },
  }
}
