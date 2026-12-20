import { likeness, portrait, tailoring, parasol } from './crowd'
import { finish as cover, patina } from './finishes'
import { strap as binding, tan, canvas, flat, cross, ring, PI } from '../../engine/geometry/kit'
import { wool } from '../train/textiles'
import * as T from 'three'
import { ball, box, combine, cylinder, group, lathe, rod, shadow, wire } from '../../engine/geometry/kit'

const finish = (color, specular = 0x161314) => new T.MeshPhongMaterial({ color, specular, shininess: 24 })

export function* travellers(scene) {
  const leather = cover(tan, '#84462d', 0.5),
    hide = cover(tan, '#b07541', 0.57),
    strap = cover(binding, '#563026', 0.44),
    brass = patina('#d9a05a', 0.74, 0.77, 0.002),
    dark = finish('#191c21'),
    head = likeness(),
    seal = finish('#752d23')
  const label = canvas(384, 214, (c) => {
    c.fillStyle = '#dac48c'
    c.fillRect(0, 0, 384, 214)
    c.strokeStyle = '#8d4633'
    c.lineWidth = 8
    c.strokeRect(11, 11, 362, 192)
    c.fillStyle = '#613a24'
    c.textAlign = 'center'
    c.font = 'bold 61px Georgia'
    c.fillText('V • R', 192, 93)
    c.font = 'bold 34px Georgia'
    c.fillText('MORROWFEN', 192, 162)
  })
  const ticket = new T.MeshStandardMaterial({ map: label, roughness: 0.74 })
  const luggage = group(scene)
  function trunk(x, y, z, a, scale, m) {
    const p = group(luggage, x, y, z)
    p.rotation.y = a
    p.scale.setScalar(scale)
    box(p, m, 0, 0.156, 0, 0.72, 0.31, 0.39, 0.027)
    box(p, strap, 0, 0.317, 0, 0.728, 0.026, 0.396, 0.009)
    box(p, m, 0, 0.371, 0, 0.72, 0.092, 0.39, 0.018)
    for (const s of [-1, 1]) {
      const dx = 0.211 * s
      box(p, strap, dx, 0.221, 0, 0.051, 0.416, 0.404, 0.008)
      box(p, brass, dx, 0.311, 0.207, 0.029, 0.076, 0.009, 0.003)
      for (const h of [0.281, 0.338]) ball(p, brass, dx, h, 0.214, 0.007, 0.007, 0.005, 7)
      for (const t of [-1, 1])
        for (const h of [0.04, 0.379]) {
          box(p, brass, 0.328 * s, h, 0.168 * t, 0.073, 0.071, 0.063, 0.012, 1)
        }
      box(p, brass, s * 0.088, 0.237, 0.206, 0.043, 0.052, 0.02, 0.004)
    }
    wire(
      p,
      strap,
      [
        [-0.088, 0.237, 0.217],
        [-0.065, 0.217, 0.255],
        [0.065, 0.217, 0.255],
        [0.088, 0.237, 0.217],
      ],
      0.012,
      false,
      13,
    )
    box(p, brass, 0, 0.329, 0.206, 0.076, 0.048, 0.013, 0.005)
    cylinder(p, seal, 0, 0.331, 0.217, 0.014, 0.012, 0.014, 10).rotation.x = Math.PI / 2
    if (y === 0) {
      flat(p, ticket, 0.063, 0.109, 0.196, 0.194, 0.101).rotation.z = 0.166 * x
      shadow(p, 0, 0.006, 0, 1.37, 0.85, 0.94)
      shadow(p, 0, 0.007, 0, 0.96, 0.62, 0.79)
    } else shadow(p, 0, 0.004, 0, 1.05, 0.63, 0.69)
  }
  for (const [x, z, a] of [
    [-3.14, -6.83, 1.9],
    [2.49, -5.94, -1.06],
    [2.56, 2.3, -2.1],
    [-2.48, 7.8, 0.67],
  ]) {
    trunk(x, 0, z, a, 1, leather)
    trunk(x, 0.429, z, a + 0.16, 0.73, hide)
  }
  yield
  const oak = cover(cross),
    iron = patina('#2c3839', 0.89, 0.54)
  const cart = group(luggage, -3.411, 0, -0.29)
  cart.rotation.y = 0.124
  for (let i = 0; i < 5; i++) box(cart, oak, (i - 2) * 0.121, 0.273, 0, 0.114, 0.052, 1.27, 0.006, 1)
  for (const s of [-1, 1]) {
    box(cart, iron, s * 0.238, 0.222, 0, 0.069, 0.064, 1.269, 0.008, 1)
    wire(
      cart,
      iron,
      [
        [s * 0.246, 0.248, -0.588],
        [s * 0.265, 0.527, -0.649],
        [s * 0.277, 0.853, -0.744],
        [s * 0.231, 0.926, -0.762],
        [0, 0.926, -0.762],
      ],
      0.024,
      false,
      13,
    )
    cylinder(cart, brass, s * 0.275, 0.808, -0.73, 0.03, 0.094, 0.031, 12).rotation.x = -0.23
    for (const z of [-0.394, 0.355]) {
      const wheel = group(cart, s * 0.331, 0.157, z)
      wheel.rotation.y = PI / 2
      cylinder(wheel, iron, 0, 0, -s * 0.048, 0.034, 0.168, 0.041, 12).rotation.x = PI / 2
      ring(wheel, iron, 0, 0, 0, 0.137, 0.022, 20)
      ring(wheel, brass, 0, 0, 0, 0.116, 0.008, 18)
      for (let i = 0; i < 4; i++) box(wheel, iron, 0, 0, 0, 0.022, 0.26, 0.014).rotation.z = (i * PI) / 4
      ball(wheel, brass, 0, 0, 0.036 * s, 0.035, 0.035, 0.026, 9)
      shadow(wheel, 0, -0.151, 0, 0.5, 0.296, 0.81)
    }
  }
  box(cart, oak, 0, 0.926, -0.762, 0.415, 0.065, 0.068, 0.037, 2)
  shadow(cart, 0, 0.008, 0, 1.69, 2.3, 0.91)
  trunk(-3.37, 0.302, 0.012, 1.631, 1, leather)
  trunk(-3.37, 0.73, 0.012, 1.57, 0.77, hide)
  trunk(-3.454, 0.302, -0.611, 1.711, 0.71, hide)
  trunk(-3.6, 0.498, 3.52, 1.17, 0.68, leather)
  yield
  combine(luggage)
  yield

  const hair = finish('#34221b')
  let count = 0
  function passenger(x, z, angle, color, dress = false, travel = 0) {
    const root = group(scene, x, 0, z),
      coat = cover(wool, color)
    const index = count++
    root.rotation.y = angle
    const base = group(root)
    const torso = group(base)
    const profile = dress
      ? [
          [0.306, 0.067],
          [0.313, 0.15],
          [0.225, 0.612],
          [0.132, 1.079],
          [0.18, 1.312],
          [0.183, 1.377],
          [0.083, 1.46],
        ]
      : [
          [0.204, 0.478],
          [0.221, 0.58],
          [0.161, 1.024],
          [0.216, 1.362],
          [0.195, 1.411],
          [0.109, 1.493],
        ]
    lathe(torso, coat, 0, 0, 0, profile, 12).scale.z = 0.82
    cylinder(torso, dark, 0, 1.477, 0, 0.066, 0.131, 0.081, 10)
    const watch = portrait(root, index, dress, coat, head, hair, dark, seal, brass)
    tailoring(torso, coat, index % 2 === 0 ? dark : seal, brass, dress)
    const limbs = []
    for (const s of [-1, 1]) {
      const leg = group(base, 0.086 * s, 0.82, 0),
        arm = group(base, 0.181 * s, 1.348, 0)
      rod(leg, dark, [0, 0, 0], [0, -0.754, 0], 0.066, 8)
      ball(leg, dark, 0, -0.758, 0.053, 0.064, 0.055, 0.123, 9)
      rod(arm, coat, [0, 0, 0], [s * 0.051, -0.308, -0.025], 0.064, 8)
      rod(arm, coat, [s * 0.051, -0.308, -0.025], [s * 0.067, -0.534, 0.073], 0.055, 8)
      ball(arm, dark, s * 0.067, -0.581, 0.092, 0.037, 0.075, 0.044, 9)
      ball(arm, coat, s * 0.051, -0.308, -0.025, 0.064, 0.066, 0.062, 9)
      rod(arm, dark, [s * 0.065, -0.477, 0.048], [s * 0.067, -0.531, 0.072], 0.057, 9)
      if (!travel) {
        arm.rotation.x = s * 0.114 + 0.126 * Math.sin(index * 3.856)
        leg.rotation.y = s * 0.18
        leg.position.z = s * 0.03
      }
      if (s === 1 && dress && !travel) parasol(arm, dark, brass)
      if (!dress && s === 1 && index % 3 !== 0) {
        box(arm, leather, s * 0.112, -0.814, 0.079, 0.163, 0.318, 0.51, 0.019, 1)
        box(arm, strap, s * 0.112, -0.665, 0.079, 0.167, 0.031, 0.513)
        for (const z of [-0.059, 0.216]) box(arm, brass, 0.112, -0.661, z, 0.176, 0.053, 0.024)
        wire(
          arm,
          strap,
          [
            [0.11, -0.67, -0.025],
            [0.09, -0.587, 0],
            [0.09, -0.587, 0.174],
            [0.11, -0.67, 0.193],
          ],
          0.019,
          false,
          6,
        )
      }
      if (travel) {
        combine(leg)
        combine(arm)
      }
      limbs.push({ s, leg, arm })
    }
    shadow(root, 0, 0.009, 0, 1.5, 1.19, 0.77)
    root.scale.setScalar((dress ? 0.93 : 0.992) + 0.037 * Math.cos(index * 1.33))
    if (travel) combine(torso)
    if (!travel) {
      combine(base)
      return watch
    }
    return (t) => {
      watch(t)
      const progress = (t * Math.abs(travel) + (travel > 0 ? 12 : Math.abs(z) - 6)) % 56
      const back = progress > 28
      const stride = progress * 5.1
      root.rotation.y = angle + Math.PI * smoothTurn(progress)
      root.position.z = (travel > 0 ? -34 : -6) + (back ? 56 - progress : progress) * Math.sign(travel)
      for (const { s, leg, arm } of limbs) {
        leg.rotation.x = s * 0.313 * Math.sin(stride)
        arm.rotation.x = -s * 0.164 * Math.sin(stride)
      }
      torso.position.y = 0.015 * Math.sin(2 * stride)
    }
  }
  const smoothTurn = (t) => T.MathUtils.smoothstep(t, 27.5, 28.5) + T.MathUtils.smoothstep(t, 55, 56)
  const walkers = []
  const people = [
    [-2.17, -8.42, 1.08, '#453e3d'],
    [-1.46, -7.72, -1.86, '#8f5040', true],
    [2.19, -10.35, 2.53, '#354f4a', true],
    [1.17, -10.26, 1.14, '#675344'],
    [1.84, -18.53, 1.51, '#354043'],
    [-1.78, -23.9, 0.31, '#283233'],
    [-2.82, -7, Math.PI, '#363e48', false, -0.89],
    [0.27, -33, 0, '#594247', false, 0.76],
    [-0.56, -14, Math.PI, '#443436', true, -0.94],
  ]
  for (const person of people) {
    const move = passenger(...person)
    if (move) walkers.push(move)
    yield
  }

  return (t) => walkers.forEach((step) => step(t))
}
