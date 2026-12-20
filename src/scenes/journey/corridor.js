import { bounceLight } from './bounce'
import { stoneFloor } from '../station/weather'
import * as T from 'three'
import {
  group,
  box,
  ball,
  flat,
  cylinder,
  rod,
  ring,
  wire,
  combine,
  shadow,
  PI,
  canvas,
} from '../../engine/geometry/kit'
import { runnerPattern } from '../train/fittings'
import { bloom, glaze, interior, plaque } from './interior'

const { clamp, smoothstep } = T.MathUtils
const length = 5.36
export function corridor(hall) {
  const room = interior(69)
  const {
    scene,
    camera,
    palette: { wood, burl, dark, cross, trim, green, old, gold, bright, bone },
  } = room
  const shell = group(scene)
  scene.background = new T.Color(0xd3dfe7)
  scene.fog = new T.FogExp2(0xcbd5dd, 0.054)
  const mist = glaze('#edf3ed', 0.29)
  const lamp = new T.MeshStandardMaterial({ color: 0xffe3bf, emissive: 0xffb766, emissiveIntensity: 3.8 })
  const halo = bloom(0xffb371, 0.58)
  const runner = runnerPattern()
  runner.repeat.set(1, 5)
  const carpet = new T.MeshStandardMaterial({ map: runner, color: 0xf3d1a8, roughness: 0.93 })
  const damask = new T.MeshStandardMaterial({
    color: 0x8e5a37,
    roughness: 0.95,
    map: canvas(128, 128, (c) => {
      c.fillStyle = '#eace9a'
      c.fillRect(0, 0, 128, 128)
      c.strokeStyle = '#855735'
      for (let i = 0; i < 128; i += 3) c.strokeRect(0, i, 128, 1)
    }),
  })
  const mirror = new T.MeshStandardMaterial({ color: 0x343d39, roughness: 0.32, metalness: 0.63 })
  const china = new T.MeshStandardMaterial({ color: 0x21322f, roughness: 0.25 })
  const railway = plaque('V E S P E R   R A I L W A Y')
  const flank = group(scene, -4.16, -0.304, -0.33)
  hall(flank, false)
  stoneFloor(flank)
  const endPlate = plaque('M O R R O W F E N', 1024, 200)
  const end = -length
  box(shell, wood, 0, -0.042, -2.18, 1.05, 0.08, 6.56)
  flat(shell, carpet, 0, 0.003, -2.18, 0.69, 6.56).rotation.x = -PI * 0.5
  box(shell, bone, 0, 2.36, -2.18, 1.05, 0.1, 6.56)
  box(shell, dark, 0.513, 1.16, -2.18, 0.072, 2.33, 6.56)
  box(shell, wood, -0.51, 0.371, -2.18, 0.07, 0.75, 6.56)
  box(shell, dark, -0.51, 2.14, -2.18, 0.07, 0.429, 6.56)
  for (const s of [-1, 1]) {
    for (const y of [0.067, 0.738, 1.994, 2.242]) {
      box(shell, cross, s * 0.458, y, -2.18, 0.075, 0.083, 6.56, 0.009)
      box(shell, old, s * 0.418, y + 0.027, -2.18, 0.008, 0.008, 6.56)
    }
    for (const h of [0, 0.037, 0.074]) {
      box(shell, trim, s * (0.428 - h), 2.27 + h * 0.54, -2.18, 0.07, 0.062, 6.56, 0.01)
    }
  }
  rod(shell, gold, [-0.363, 0.924, 0.98], [-0.363, 0.924, end], 0.019, 20)
  for (let i = 0; i < 5; i++) {
    const z = 0.67 - i * 1.34
    const window = group(shell, -0.49, 0, z - 0.67 + (i === 4 ? 0.321 : 0))
    if (i === 4) window.scale.x = 0.5
    window.rotation.y = PI * 0.5
    box(window, wood, -0.656, 1.34, 0.024, 0.116, 1.21, 0.1, 0.012)
    box(window, green, 0, 0.4, 0.023, 1.14, 0.498, 0.035, 0.015)
    for (const y of [0.17, 0.625]) box(window, old, 0, y, 0.044, 1.102, 0.006, 0.006)
    for (const x of [-0.55, 0.55]) box(window, old, x, 0.4, 0.044, 0.006, 0.46, 0.006)
    flat(window, mist, 0, 1.35, 0, 1.29, 1.225)
    for (const y of [0.807, 1.678, 1.89]) {
      box(window, cross, 0, y, 0.02, 1.25, 0.05, 0.056, 0.007)
      box(window, old, 0, y + 0.021, 0.051, 1.25, 0.004, 0.004)
    }
    const bottom = 1.87 - 0.07 * (i % 3)
    box(window, damask, 0, (bottom + 1.96) * 0.5, 0.062, 1.17, 1.96 - bottom, 0.012)
    box(window, old, 0, bottom, 0.062, 1.187, 0.018, 0.02, 0.005)
    rod(window, bone, [0.483, bottom, 0.069], [0.483, bottom - 0.187, 0.071], 0.002)
    ball(window, gold, 0.483, bottom - 0.2, 0.071, 0.01, 0.021, 0.01, 12)
    rod(window, old, [-0.655, 0.924, 0.04], [-0.655, 0.924, 0.13], 0.015)
    ball(window, bright, -0.655, 0.924, 0.126, 0.026, 0.026, 0.026, 12)
    if (i === 0) continue
    const bay = group(shell, 0.464, 0, z + 0.07)
    bay.rotation.y = -PI * 0.5
    box(bay, burl, 0, 1.09, 0, 1.29, 2.13, 0.052, 0.015)
    box(bay, green, 0, 1.056, 0.038, 0.804, 2.1, 0.044, 0.012)
    for (const s of [-1, 1]) {
      box(bay, trim, s * 0.411, 1.04, 0.067, 0.058, 2.08, 0.079, 0.008)
      box(bay, old, s * 0.389, 1.04, 0.108, 0.005, 2.05, 0.006)
    }
    box(bay, old, 0, 1.465, 0.058, 0.653, 0.914, 0.036, 0.015)
    box(bay, mirror, 0, 1.465, 0.073, 0.629, 0.89, 0.021, 0.012)
    flat(bay, railway, 0, 1.475, 0.085, 0.419, 0.079)
    box(bay, china, 0, 0.493, 0.059, 0.682, 0.756, 0.038, 0.013)
    for (const s of [-1, 1]) {
      box(bay, gold, s * 0.313, 0.495, 0.08, 0.005, 0.694, 0.004)
      box(bay, gold, 0, 0.495 + s * 0.347, 0.08, 0.629, 0.005, 0.004)
    }
    box(bay, old, -0.347, 0.956, 0.076, 0.05, 0.268, 0.017, 0.006)
    for (const y of [0.878, 1.033]) rod(bay, gold, [-0.347, y, 0.081], [-0.347, y, 0.145], 0.011)
    rod(bay, gold, [-0.347, 0.873, 0.145], [-0.347, 1.039, 0.145], 0.014)
    flat(bay, plaque('0' + (6 - i), 192), 0.533, 1.552, 0.03, 0.119, 0.089)
    const fitting = group(shell, 0, 2.316, z + 0.3)
    cylinder(fitting, trim, 0, -0.018, 0, 0.17, 0.046, 0.158)
    cylinder(fitting, gold, 0, -0.049, 0, 0.158, 0.02, 0.136)
    ball(fitting, lamp, 0, -0.057, 0, 0.126, 0.09, 0.126)
    for (const y of [-0.062, -0.101]) ring(fitting, old, 0, y, 0, y < -0.1 ? 0.112 : 0.13, 0.005).rotation.x = PI * 0.5
    ball(fitting, old, 0, -0.145, 0, 0.027, 0.017, 0.027, 12)
    const glow = new T.Sprite(halo)
    glow.position.y = -0.16
    glow.scale.setScalar(0.78)
    fitting.add(glow)
  }
  const landing = group(shell, 0, 0, end)
  box(landing, dark, 0, 1.125, -1.29, 1.08, 2.31, 0.083, 0.01)
  box(landing, wood, 0.508, 1.125, -0.61, 0.054, 2.35, 1.285)
  box(landing, bone, 0, 2.295, -0.61, 1.06, 0.068, 1.305)
  box(landing, wood, 0, -0.043, -0.61, 1.054, 0.082, 1.284)
  for (const x of [-0.46, 0.46]) {
    box(landing, trim, x, 1.14, -1.217, 0.115, 2.34, 0.115, 0.013)
    for (const z of [-1.15, -0.17]) {
      rod(landing, old, [x, 0.63, z], [x, 1.48, z], 0.016)
      for (const y of [0.63, 1.48]) ball(landing, gold, x, y, z, 0.021, 0.021, 0.021, 12)
    }
  }
  for (const y of [0.15, 0.88, 2.115]) {
    box(landing, cross, 0, y, -1.214, 1, 0.089, 0.074, 0.008)
    box(landing, old, 0, y + 0.032, -1.169, 1, 0.009, 0.009)
  }
  box(landing, green, 0, 1.483, -1.234, 0.802, 1.124, 0.087, 0.017)
  box(landing, gold, 0, 1.483, -1.192, 0.734, 1.051, 0.026, 0.011)
  box(landing, china, 0, 1.483, -1.181, 0.715, 1.035, 0.019, 0.01)
  flat(landing, endPlate, 0, 1.57, -1.169, 0.656, 0.128)
  for (const s of [-1, 1]) {
    ring(landing, old, 0, 1.57 + s * 0.254, -1.166, 0.077, 0.004)
    box(landing, gold, 0, 1.57 + s * 0.254, -1.168, 0.076, 0.076, 0.007, 0.002).rotation.z = PI / 4
  }
  const door = group(scene, 0, 0, end)
  box(shell, dark, 0, 1.19, 1.033, 1.08, 2.44, 0.105)
  flat(shell, railway, 0, 1.59, 0.977, 0.496, 0.093).rotation.y = PI
  for (const s of [-1, 1]) {
    box(shell, burl, 0.462 * s, 1.115, end, 0.138, 2.23, 0.18, 0.016)
    box(shell, old, 0.402 * s, 1.115, end + 0.086, 0.016, 2.23, 0.014, 0.004)
  }
  box(shell, cross, 0, 2.193, end, 0.934, 0.254, 0.17, 0.012)
  flat(shell, plaque('W A Y   O U T', 544), 0, 2.177, end + 0.09, 0.472, 0.124)
  box(shell, old, 0, 0.009, end, 0.8, 0.018, 0.202, 0.006)
  for (const y of [0.473, 1.984]) box(door, green, 0, y, 0, 0.8, y < 1 ? 0.941 : 0.182, 0.072, 0.011)
  for (const s of [-1, 1]) {
    box(door, green, s * 0.352, 1.412, 0, 0.099, 1, 0.07, 0.006)
    box(door, old, s * 0.307, 1.414, 0.039, 0.013, 0.96, 0.012)
    box(door, old, s * 0.317, 0.474, 0.04, 0.008, 0.702, 0.008)
    box(door, old, 0, 0.474 + s * 0.351, 0.04, 0.641, 0.008, 0.008)
    box(door, old, 0, 1.414 + s * 0.478, 0.039, 0.61, 0.013, 0.012)
  }
  flat(door, mist, 0, 1.414, 0, 0.61, 0.98)
  box(door, burl, 0, 0.47, 0.037, 0.598, 0.661, 0.036, 0.013)
  flat(door, railway, 0, 0.478, 0.057, 0.48, 0.09)
  for (const x of [-0.342, 0.342]) {
    box(door, old, x, 0.987, 0.041, 0.067, 0.196, 0.018, 0.008)
    rod(door, gold, [x, 0.986, 0.048], [x, 0.986, 0.13], 0.016)
    ball(door, bright, x, 0.986, 0.135, 0.029, 0.029, 0.029)
  }
  rod(door, gold, [-0.344, 0.986, 0.135], [0.344, 0.986, 0.135], 0.018)
  shadow(shell, 0, 0.006, end - 0.61, 1.78, 0.45)
  const sky = new T.HemisphereLight(0xfff7e5, 0x796057, 1.24)
  const key = new T.DirectionalLight(0xffedcf, 2.6)
  key.position.set(-3, 2, 1.25)
  key.target.position.z = -2
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -3.9, right: 3.9, top: 3, bottom: -3, near: 0.1, far: 12 })
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.0026
  key.shadow.radius = 5
  key.shadow.autoUpdate = false
  key.shadow.needsUpdate = true
  scene.add(key, key.target, sky)
  for (const z of [-0.37, -1.71, -3.05, -4.39]) {
    const light = new T.PointLight(0xffd3a2, 0.27, 2.41)
    light.position.set(0, 2.073, z)
    scene.add(light)
  }
  combine(shell)
  combine(door)
  bounceLight(room, [shell, door], [[-0.49, 0, -6.56], [0.47, 2.31, 1]], [3, 8, 24],
    (axis, side, [, y, z]) => {
      if (axis !== 0 || side) return null
      if (z < end) return [5.5, 5.8, 6.1]
      const pane = Math.abs(z - Math.round(z / 1.34) * 1.34)
      return pane < 0.57 && y > 0.79 && y < 1.81 ? [5.2, 5.7, 6.3] : null
    })
  let yaw = 0,
    pitch = -0.071,
    x = 0,
    z = 0.11,
    stride = 0,
    walk = 0,
    exit = 0
  function step(t, dt, keys) {
    const f = +keys.has('KeyW') - +keys.has('KeyS')
    const side = +keys.has('KeyD') - +keys.has('KeyA')
    const speed = (1.54 * dt) / Math.max(1, Math.hypot(side, f))
    const prev = z,
      px = x
    if (!exit) {
      x = clamp(x + speed * (side * Math.cos(yaw) - f * Math.sin(yaw)), -0.215, 0.215)
      z = clamp(z - speed * (f * Math.cos(yaw) + side * Math.sin(yaw)), end + 0.81, 0.59)
    } else {
      exit += dt
      key.shadow.needsUpdate = true
      door.position.x = 0.84 * smoothstep(exit, 0.03, 0.76)
      z = T.MathUtils.lerp(prev, end - 0.61, Math.min(1, dt * 4 * smoothstep(exit, 0.35, 1)))
      yaw = T.MathUtils.lerp(yaw, PI * 0.48 * smoothstep(exit, 0.51, 1.42), Math.min(1, dt * 12))
      pitch *= Math.exp(-dt * 4)
    }
    const distance = Math.hypot(z - prev, x - px)
    stride += distance * 9.1
    walk += (Number(distance > 0.0001) - walk) * (1 - Math.exp(-dt * 12))
    camera.position.set(x + 0.017 * Math.cos(stride * 0.5) * walk, 1.571 + Math.sin(stride) * walk * 0.018, z)
    camera.rotation.set(pitch, yaw, 0.003 * walk * Math.cos(stride * 0.5), 'YXZ')
    room.resize()
    return distance > 0.0001
  }
  step(0, 0, new Set())
  return {
    ...room,
    outside(train) {
      const position = flank.position.clone()
      flank.position.x -= 1.585
      flank.position.z -= 0.595
      train.add(flank)
      return () => {
        flank.position.copy(position)
        scene.add(flank)
      }
    },
    step,
    look(dx, dy) {
      if (!exit) {
        yaw -= dx * 0.0023
        pitch = clamp(pitch - dy * 0.0023, -1.3, 1.15)
      }
    },
    target(x, y) {
      if (exit || z > end + 1.53) return false
      const v = new T.Vector3((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5)
        .unproject(camera)
        .sub(camera.position)
      if (v.z >= 0) return false
      v.multiplyScalar((end - z) / v.z).add(camera.position)
      return Math.abs(v.x) < 0.45 && v.y >= 0 && v.y < 2.29
    },
    leave() {
      exit = 0.001
    },
    get exit() {
      return exit
    },
    get near() {
      return z <= end + 1.53
    },
  }
}
