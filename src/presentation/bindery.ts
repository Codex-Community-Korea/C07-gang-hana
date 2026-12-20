import * as T from 'three'
import { group, box, paint, canvas, surface, PI } from '../engine/geometry/kit'

export function cutEdges(horizontal = false) {
  const t = canvas(512, 512, (c) => {
    if (horizontal) {
      c.translate(512, 0)
      c.rotate(PI / 2)
    }
    c.fillStyle = '#c8aa78'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 197; i++) {
      const x = i * 2.61
      c.fillStyle = i % 7 ? '#77523051' : '#5638119a'
      c.fillRect(x, 0, i % 7 ? 0.85 : 1.8, 512)
      c.fillStyle = '#ffebbfab'
      c.fillRect(x + 1.15, 0, 0.65, 512)
    }
    const g = c.createLinearGradient(0, 0, 512, 0)
    for (const [s, tint] of [
      [0, '#30160499'],
      [0.085, '#5f3b160b'],
      [0.88, '#3010000c'],
      [1, '#361c0a91'],
    ] as const)
      g.addColorStop(s, tint)
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
  })
  return paint('#fff7e8', 0.83, 0, t, { bumpMap: t, bumpScale: 0.00045 })
}

export function bindery(rnd: () => number) {
  const pigments = [
    '#6c3027',
    '#8a5631',
    '#352625',
    '#90784e',
    '#23473c',
    '#364049',
    '#3a2721',
    '#544430',
    '#63231d',
    '#2d221e',
    '#4a422c',
    '#68514b',
  ]
  const titles = [
    'POEMS',
    'THE|TIDES',
    'ESSAYS',
    'ANATOMY',
    'BIRDS',
    'THE|ORCHARD',
    'HISTORY',
    'BOTANY',
    'TREATISE|ON LIGHT',
    'VOYAGES',
    'MUSIC',
    'JOURNAL',
    'LETTERS',
    'THE|VALLEY',
    'ARTS',
    'STATUTES',
    'ATLAS',
    'BALLADS',
    'THE|SEASONS',
    'SONNETS',
    'WILLOWS',
    'COURT|REPORTS',
    'FABLES',
    'GARDENS',
  ]
  const atlas = canvas(2048, 2048, (c) => {
    let state = 5531
    const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let i = 0; i < 24; i++) {
      c.save()
      c.translate((i % 8) * 256, Math.floor(i / 8) * 680)
      c.fillStyle = pigments[i % 12]
      c.fillRect(0, 0, 256, 680)
      const gild = i % 5 ? '#d4b375' : '#ba965b'
      c.strokeStyle = gild
      c.fillStyle = gild
      c.lineWidth = 2
      for (let y of [16, 25, 53, 86, 98, 565, 578, 638, 656]) {
        if (i % 3 === 0 && [25, 86, 578].includes(y)) continue
        c.fillRect(0, y, 256, y === 53 || y === 638 ? 5 : 2)
      }
      if (i % 4) {
        c.fillStyle = '#23171199'
        c.fillRect(0, 133, 256, 115)
      }
      c.fillStyle = gild
      c.strokeRect(19, 140, 218, 100)
      c.textAlign = 'center'
      c.font = 'bold 39px Georgia'
      const lines = titles[i].split('|')
      lines.forEach((s, k) => c.fillText(s, 128, 202 + (k - (lines.length - 1) * 0.5) * 39, 181))
      c.font = '26px Georgia'
      c.fillText(['I', 'II', 'III', 'IV'][i % 4], 128, 533)
      c.lineWidth = 3
      for (let y of [321, 439]) {
        c.save()
        c.translate(128, y)
        for (let j = 0; j < (i % 2 ? 8 : 4); j++) {
          c.rotate(PI / (i % 2 ? 4 : 2))
          c.beginPath()
          c.ellipse(19, 0, 24, 8, 0, 0, 2 * PI)
          c.stroke()
        }
        c.restore()
      }
      for (let j = 0; j < 5800; j++) {
        c.fillStyle = j % 2 ? '#140d086c' : '#ffc78a35'
        c.fillRect(random() * 256, random() * 680, random() * 4, random() * 3)
      }
      const g = c.createLinearGradient(0, 0, 256, 0)
      for (const [u, color] of [
        [0, '#08060596'],
        [0.12, '#ffc87521'],
        [0.67, '#fff1cd00'],
        [0.96, '#150d08a6'],
        [1, '#efc37939'],
      ] as const)
        g.addColorStop(u, color)
      c.fillStyle = g
      c.fillRect(0, 0, 256, 680)
      c.restore()
    }
  })
  const binding = paint('#fff3dc', 0.555, 0.09, atlas, { bumpMap: atlas, bumpScale: 0.00067 })
  const boards = pigments.map((t) => paint(t, 0.61)),
    leaves = cutEdges()
  let previous = -1
  function tome(p, x, y, z, w, h, d) {
    const i = (previous + 1 + Math.floor(rnd() * 23)) % 24
    previous = i
    const b = group(p, x, y, z),
      cover = boards[i % 12]
    const t = Math.min(0.0041, w * 0.11)
    box(b, leaves, 0, h / 2, -0.003, w - 2 * t - 0.0004, h - 0.012, d - 0.019, 0.002, 1)
    for (const s of [-1, 1]) box(b, cover, (s * (w - t)) / 2, h / 2, -0.003, t, h, d - 0.006, 0.001, 1)
    const spine = surface(b, binding, 8, 24, (u, v) => {
      const band = [2, 9, 15, 20, 23].includes(Math.round(v * 24))
      return [
        (u - 0.5) * w,
        h * v,
        d / 2 - 0.005 + (0.005 + w * 0.084) * Math.sin(u * PI) ** 0.52 + (band ? 0.0017 : 0),
      ]
    })
    const uv = spine.geometry.attributes.uv
    for (let j = 0; j < uv.count; j++)
      uv.setXY(
        j,
        ((i % 8) * 256 + 4 + 248 * uv.getX(j)) / 2048,
        1 - (Math.floor(i / 8) * 680 + 4 + 672 * (1 - uv.getY(j))) / 2048,
      )
    return b
  }
  function stack(p, x, y, z, n) {
    for (let j = 0; j < n; j++) {
      const h = 0.269 + rnd() * 0.047
      const q = tome(p, x - h * 0.5 + (rnd() - 0.5) * 0.024, y + j * 0.05 + 0.025, z, 0.05, h, 0.215)
      q.rotation.order = 'YXZ'
      q.rotation.z = -PI / 2
      q.rotation.y = rnd() * 0.22 - 0.102
    }
  }
  return { tome, stack }
}
