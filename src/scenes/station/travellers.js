import * as T from 'three'
import { ball, box, combine, cylinder, group, lathe, rod, shadow, wire } from '../../engine/geometry/kit'

const finish = (color, specular = 0x161314) => new T.MeshPhongMaterial({ color, specular, shininess: 24 })

export function travellers(scene) {
  const leather = finish('#5e3222'),
    hide = finish('#825333'),
    strap = finish('#3c251f'),
    brass = finish('#b99049', 0xffd588),
    dark = finish('#191c21'),
    skin = finish('#b48469'),
    seal = finish('#752d23')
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
    if (y === 0) shadow(p, 0, 0.008, 0, 1.44, 0.93, 0.87)
  }
  for (const [x, z, a] of [
    [-3.32, -0.34, 0.74],
    [-3.14, -6.83, 1.9],
    [2.49, -5.94, -1.06],
    [2.56, 2.3, -2.1],
    [-2.48, 7.8, 0.67],
  ]) {
    trunk(x, 0, z, a, 1, leather)
    trunk(x, 0.429, z, a + 0.16, 0.73, hide)
  }
  trunk(-3.37, 0.498, -1.42, 1.17, 0.68, leather)
  combine(luggage)
  const waiting = group(scene)
  function passenger(x, z, angle, color, dress = false, travel = 0) {
    const root = group(travel ? scene : waiting, x, 0, z),
      coat = finish(color)
    root.rotation.y = angle
    const torso = group(root)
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
    ball(torso, skin, 0, 1.596, 0.017, 0.083, 0.115, 0.084, 10)
    ball(torso, dark, 0, 1.612, -0.03, 0.09, 0.114, 0.079, 11)
    if (dress) ball(torso, dark, 0, 1.565, -0.104, 0.061, 0.055, 0.063, 10)
    cylinder(torso, dark, 0, 1.656, 0, dress ? 0.196 : 0.138, 0.017, dress ? 0.196 : 0.138, 16)
    cylinder(torso, dark, 0, 1.721, 0, 0.094, 0.131, 0.1, 13)
    cylinder(torso, dress ? seal : coat, 0, 1.69, 0, 0.101, 0.031, 0.101, 13)
    const limbs = []
    for (const s of [-1, 1]) {
      const leg = group(root, 0.086 * s, 0.82, 0),
        arm = group(root, 0.181 * s, 1.348, 0)
      rod(leg, dark, [0, 0, 0], [0, -0.754, 0], 0.066, 8)
      ball(leg, dark, 0, -0.758, 0.053, 0.064, 0.055, 0.123, 9)
      rod(arm, coat, [0, 0, 0], [s * 0.051, -0.308, -0.025], 0.064, 8)
      rod(arm, coat, [s * 0.051, -0.308, -0.025], [s * 0.067, -0.534, 0.073], 0.055, 8)
      ball(arm, dark, s * 0.067, -0.581, 0.092, 0.037, 0.075, 0.044, 9)
      if (!dress && s === 1) {
        box(arm, leather, s * 0.112, -0.814, 0.079, 0.163, 0.318, 0.51, 0.019, 1)
        box(arm, strap, s * 0.112, -0.665, 0.079, 0.167, 0.031, 0.513)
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
    root.scale.setScalar(dress ? 0.93 : 1.01)
    if (travel) combine(torso)
    if (!travel) return
    return (t) => {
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
  const walkers = [
    passenger(-1.99, -8.31, 1.28, '#433e41'),
    passenger(-1.31, -8.03, -1.48, '#714739', true),
    passenger(2.05, -10.35, 2.23, '#313b40', true),
    passenger(1.29, -10.26, 0.89, '#52413a'),
    passenger(1.84, -18.53, 1.51, '#354043'),
    passenger(-1.78, -23.9, 0.31, '#283233'),
    passenger(-2.64, -7, Math.PI, '#363e48', false, -0.89),
    passenger(0.46, -33, 0, '#594247', false, 0.76),
    passenger(1.04, -14, Math.PI, '#443436', true, -0.94),
  ].filter(Boolean)
  combine(waiting)
  return (t) => walkers.forEach((step) => step(t))
}
