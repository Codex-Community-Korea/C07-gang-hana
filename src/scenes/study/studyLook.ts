import * as T from 'three'

export function studyLook(lens: T.PerspectiveCamera, door: T.Group, blocked: (x: number, z: number) => boolean) {
  const turn = new T.Euler(0, 0, 0, 'YXZ')
  const step = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  const fixtures = [
    [-3.6, -1.69, -1.661, 0.56],
    [-1.95, -1.219, 0.79, 1.386],
    [-1.665, -0.992, 1.386, 1.913],
    [-1.75, -0.394, -2.451, -1.023],
    [0.55, 1.969, -2.352, -1.043],
    [1.87, 2.196, -2.584, -2.133],
    [2.223, 3.052, -2.165, -1.325],
    [-1.069, 1.473, 1.805, 2.96],
    [1.536, 2.29, 1.809, 2.52],
    [1.94, 3.389, 2.249, 3],
    [-3.6, 3.6, -3, -2.187],
  ]
  const clear = (x: number, z: number, angle: number) => {
    const dx = x - door.position.x, dz = z - door.position.z
    const along = T.MathUtils.clamp(dx * Math.sin(angle) + dz * Math.cos(angle), 0, 1.121)
    return Math.hypot(dx - along * Math.sin(angle), dz - along * Math.cos(angle)) > 0.19
  }
  const can = (x, z) =>
    x > -3.144 &&
    x < 3.246 &&
    z > -2.412 &&
    z < 2.64 &&
    Math.hypot(x - 1.892, z + 0.996) > 0.426 &&
    clear(x, z, door.rotation.y) &&
    !blocked(x, z) &&
    !fixtures.some(([a, b, c, d]) => x > a - 0.157 && x < b + 0.157 && z > c - 0.157 && z < d + 0.157)
  let active = false,
    zoom = 1
  return {
    clearDoor(amount: number) {
      return clear(lens.position.x, lens.position.z, -Math.PI * amount / 2)
    },
    get active() {
      return active
    },
    start() {
      if (active) return
      turn.setFromQuaternion(lens.quaternion, 'YXZ')
      active = true
      zoom = 1
    },
    align() {
      turn.setFromQuaternion(lens.quaternion, 'YXZ')
    },
    stop() {
      active = false
    },
    look(x, y) {
      turn.y -= x * 0.00227 * zoom
      turn.x = T.MathUtils.clamp(turn.x - y * 0.00227 * zoom, -1.54, 1.49)
    },
    focus(d) {
      zoom = T.MathUtils.clamp(zoom * Math.exp(0.00089 * d), 0.101, 1.1)
    },
    move(keys: Set<string>, dt: number, aspect: number) {
      step
        .set(+keys.has('KeyD') - Number(keys.has('KeyA')), 0, +keys.has('KeyS') - Number(keys.has('KeyW')))
        .normalize()
        .applyAxisAngle(up, turn.y)
        .multiplyScalar(1.47 * dt)
      const p = lens.position
      if (can(p.x + step.x, p.z)) p.x += step.x
      if (can(p.x, p.z + step.z)) p.z += step.z
      p.y = T.MathUtils.lerp(p.y, keys.has('KeyC') ? 0.653 : 1.533, 1 - Math.exp(-dt * 7.5))
      lens.rotation.copy(turn)
      lens.aspect = aspect
      lens.fov = Math.min(92, 65 * zoom * Math.max(1, 1.57 / aspect))
      lens.updateProjectionMatrix()
    },
  }
}
