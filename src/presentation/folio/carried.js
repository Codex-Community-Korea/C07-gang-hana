import * as T from 'three'
import { box, flat, combine, wire, cylinder } from '../../engine/geometry/kit'
import { stock, paint, bindery, tex, rng, line } from './materials'
import { foundry } from './metal'

export async function dressJournal(journal) {
  const img = await stock(),
    o = new T.Group(),
    random = rng(18)
  const hardware = foundry(img.hardware)
  const n = tex(img.leatherN),
    rough = tex(img.leatherR)
  n.colorSpace = rough.colorSpace = T.NoColorSpace
  const hide = new T.MeshStandardMaterial({
    color: '#5a2c19',
    roughness: 0.72,
    map: tex(img.leather),
    normalMap: n,
    normalScale: new T.Vector2(0.67, 0.67),
  })
  const gilding = new T.MeshStandardMaterial({ color: '#b38345', roughness: 0.37, metalness: 0.81 })
  const velvet = new T.MeshStandardMaterial({ color: '#701c12', roughness: 0.9 })
  const fibre = new T.MeshStandardMaterial({ color: '#cab18a', roughness: 0.95 })
  const edge = paint(400, 120, 1.5)
  edge.fillStyle = '#c7ab81'
  edge.fillRect(0, 0, 400, 120)
  for (let j = 0; j < 80; j++)
    line(
      edge,
      0,
      j * 1.5,
      400,
      j * 1.5 + random() * 0.6,
      random() > 0.45 ? '#6f4a309e' : '#f2dab093',
      random() * 1.3,
    )
  const stockEdge = new T.MeshStandardMaterial({ map: tex(edge), roughness: 0.93 })
  box(o, stockEdge, 0.003, 0, 0, 0.142, 0.204, 0.023, 0.002, 4)
  for (let j = 0; j < 11; j++) {
    const z = -0.01055 + j * 0.0021
    box(
      o,
      j % 3 ? fibre : stockEdge,
      0.004,
      0,
      z,
      0.141 + 0.0013 * random(),
      0.202 + 0.0018 * random(),
      0.00199,
      0.00071,
    )
  }
  for (const sign of [-1, 1]) {
    const front = sign === 1
    box(o, hide, 0, 0, sign * 0.014, 0.154, 0.208, 0.005, 0.00245, 4)
    const cover = paint(536, 656, 2.5)
    bindery(cover, img, 536, 656, front)
    const mat = new T.MeshStandardMaterial({
      map: tex(cover),
      color: '#fbd8c1',
      roughness: 0.94,
      roughnessMap: rough,
      normalMap: n,
      normalScale: new T.Vector2(0.5, 0.5),
    })
    const face = flat(o, mat, 0, 0, 0.01657 * sign, 0.151, 0.205)
    if (!front) face.rotation.y = Math.PI
  }
  const cover = hardware('cover', o, 0, 0, 0.01661)
  cover.scale.set(0.000282, 0.000313, 0.000279)
  const bottom = hardware('lining', o, 0, 0, -0.01665)
  bottom.scale.set(0.000281, 0.000313, 0.000275)
  bottom.rotation.x = Math.PI
  const spine = cylinder(o, hide, -0.071, 0, 0, 0.01591, 0.208, 0.01591, 32)
  spine.scale.x = 0.56
  for (let j = -2; j < 3; j++) {
    const y = 0.03847 * j
    wire(
      o,
      hide,
      [
        [-0.067, y, -0.015],
        [-0.077, y, -0.014],
        [-0.0795, y, 0],
        [-0.077, y, 0.014],
        [-0.067, y, 0.016],
      ],
      0.00149,
    )
    for (const k of [-1, 1]) {
      const b = y + k * 0.00125
      wire(
        o,
        gilding,
        [
          [-0.067, b, -0.0162],
          [-0.077, b, -0.015],
          [-0.0805, b, 0],
          [-0.077, b, 0.015],
          [-0.067, b, 0.01669],
        ],
        0.000217,
      )
    }
  }
  box(o, velvet, 0.014, -0.101, 0, 0.008, 0.025, 0.00068, 0.0002)
  for (const k of [-1, 1]) box(o, gilding, 0.014 + k * 0.00341, -0.103, 0.00037, 0.00023, 0.022, 0.00018)
  combine(o)
  const old = journal.children.slice()
  journal.add(o)
  journal.remove(...old)
}
