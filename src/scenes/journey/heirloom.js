import * as T from 'three'
import {
  group,
  box,
  ball,
  rod,
  ring,
  wire,
  flat,
  shadow,
  canvas,
  combine,
  leather,
  tex,
  PI,
} from '../../engine/geometry/kit'
import portrait from './portrait.webp?inline'
import parlour from './parlour.webp?inline'

const tau = PI * 2
const w = 0.545,
  h = 0.116,
  d = 0.399
const material = (color, options) => new T.MeshStandardMaterial({ color, ...options })

function trim(p, m, x, y, width, height, t, z) {
  for (const s of [-1, 1]) {
    box(p, m, x + (s * width) / 2, y, z, t, height + t, t, t * 0.29, 1)
    box(p, m, x, y + (s * height) / 2, z, width - t, t, t, t * 0.29, 1)
  }
}

function velvet(color) {
  const nap = canvas(384, 384, (c) => {
    c.fillStyle = '#cec7bd'
    c.fillRect(0, 0, 384, 384)
    let seed = 137
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 76000; i++) {
      c.fillStyle = rand() < 0.5 ? '#fffce356' : '#331d166c'
      c.fillRect(rand() * 384, rand() * 384, 0.71, rand() * 2.1)
    }
    for (let i = 0; i < 140; i++) {
      const x = rand() * 384,
        y = rand() * 384
      c.fillStyle = rand() < 0.4 ? '#57121e10' : '#fff1c010'
      c.beginPath()
      c.ellipse(x, y, 6 + 20 * rand(), 4 + 58 * rand(), 0.21 * Math.sin(y * 0.04), 0, tau)
      c.fill()
    }
  })
  nap.repeat.set(2.7, 2.4)
  return new T.MeshPhysicalMaterial({
    color,
    map: nap,
    sheen: 0.81,
    sheenColor: 0x9f645c,
    sheenRoughness: 0.86,
    roughness: 0.92,
  })
}

function monogram() {
  const map = canvas(768, 512, (c) => {
    c.translate(384, 243)
    c.fillStyle = c.strokeStyle = '#ffe5ad'
    c.textAlign = 'center'
    c.lineWidth = 4
    c.font = 'italic 154px Georgia'
    c.fillText('M', 0, 41)
    for (const r of [104, 111]) {
      c.beginPath()
      c.arc(0, -4, r, 0, tau)
      c.stroke()
    }
    for (const s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      c.beginPath()
      c.moveTo(4, 133)
      c.bezierCurveTo(107, 136, 177, 66, 154, -80)
      c.bezierCurveTo(147, -120, 184, -135, 198, -98)
      c.stroke()
      for (let i = 0; i < 10; i++) {
        const a = i * 0.17
        c.beginPath()
        c.ellipse(48 + 114 * Math.sin(a), -31 + 165 * Math.cos(a), 8, 22, 1.17 - a, 0, tau)
        c.fill()
      }
      c.restore()
    }
    c.font = '32px Georgia'
    c.fillText('M O R R O W F E N   H A L L', 0, 208)
  })
  return material(0xffd997, { map, transparent: true, depthWrite: false, metalness: 0.39, roughness: 0.49 })
}

function hinge(parent, lid, palette) {
  const { old, gold, black } = palette
  for (const s of [-1, 1]) {
    const x = s * 0.167
    for (let i = -2; i <= 2; i++) {
      const joint = i % 2 ? lid : parent
      const y = i % 2 ? 0 : h,
        z = i % 2 ? 0 : -d / 2
      rod(joint, i % 2 ? old : gold, [x + i * 0.017 - 0.008, y, z], [x + i * 0.017 + 0.008, y, z], 0.007, 14)
    }
    for (const [p, dy, y, z] of [
      [parent, -1, h, -d / 2],
      [lid, 1, 0, 0],
    ]) {
      box(p, old, x, y + 0.022 * dy, z, 0.072, 0.044, 0.002, 0.001)
      for (const offset of [-0.025, 0.025])
        ball(p, black, x + offset, y + 0.03 * dy, z - 0.001, 0.002, 0.002, 0.001, 8)
    }
  }
}

function shell(root, palette) {
  const { old, gold, black, burl, dark } = palette
  const lining = velvet('#772632')
  const skin = leather.clone()
  skin.color.set('#9b3b32')
  skin.roughness = 0.73
  const base = group(root)
  const lid = group(root, 0, h, -d / 2)
  const top = group(lid, 0, 0, d / 2)
  box(base, dark, 0, 0.016, 0, w, 0.031, d, 0.009)
  box(base, lining, 0, 0.038, 0, w - 0.012, 0.029, d - 0.012, 0.011)
  for (const s of [-1, 1]) {
    box(base, burl, s * (w / 2 - 0.012), 0.062, 0, 0.024, 0.102, d, 0.006)
    box(base, burl, 0, 0.062, s * (d / 2 - 0.012), w - 0.025, 0.102, 0.024, 0.006)
    box(base, lining, s * (w / 2 - 0.03), 0.075, 0, 0.022, 0.074, d - 0.043, 0.009)
    box(base, lining, 0, 0.075, s * (d / 2 - 0.027), w - 0.069, 0.075, 0.015, 0.007)
    for (const v of [-1, 1]) {
      box(base, old, s * (w / 2 - 0.013), 0.053, v * (d / 2 - 0.013), 0.029, 0.086, 0.029, 0.005)
      for (const y of [0.031, 0.075])
        ball(base, gold, s * (w / 2 - 0.013), y, v * (d / 2 + 0.001), 0.003, 0.003, 0.0017, 10)
    }
  }
  for (const [y, t, m] of [
    [0.02, 0.004, old],
    [0.094, 0.003, old],
    [0.11, 0.007, gold],
  ]) {
    const band = group(base, 0, y, 0)
    band.rotation.x = -PI / 2
    trim(band, m, 0, 0, w - 0.001, d - 0.001, t, 0)
  }
  box(top, burl, 0, 0.019, 0, w, 0.039, d, 0.009)
  box(top, skin, 0, 0.038, 0, w - 0.011, 0.032, d - 0.011, 0.014, 3)
  const emboss = group(top, 0, 0.054, 0)
  emboss.rotation.x = -PI / 2
  for (const k of [0.051, 0.064]) trim(emboss, old, 0, 0, w - k, d - k, 0.0015, 0)
  flat(emboss, monogram(), 0, 0, 0.0006, 0.322, 0.213)
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const corner = group(emboss, x * (w / 2 - 0.046), y * (d / 2 - 0.046), 0.0007)
      ring(corner, gold, 0, 0, 0.0001, 0.011, 0.0016, 24)
      ball(corner, old, 0, 0, 0.0006, 0.005, 0.005, 0.0025, 12)
      for (const sign of [-1, 1]) {
        wire(
          corner,
          old,
          [
            [0, 0.01, 0],
            [-0.012 * x * sign, 0.016 * y, 0],
            [-0.034 * x, 0.011 * y, 0],
            [-0.048 * x, 0.017 * y, 0],
          ],
          0.0011,
          false,
          14,
        )
        wire(
          corner,
          old,
          [
            [0.01, 0, 0],
            [0.016 * x, -0.012 * y * sign, 0],
            [0.011 * x, -0.034 * y, 0],
            [0.017 * x, -0.048 * y, 0],
          ],
          0.0011,
          false,
          14,
        )
      }
    }
  box(top, lining, 0, 0.001, 0, w - 0.059, 0.029, d - 0.059, 0.014, 4)
  const inside = group(top, 0, -0.014, 0)
  inside.rotation.x = PI / 2
  trim(inside, gold, 0, 0, w - 0.102, d - 0.102, 0.0014, 0)
  trim(inside, old, 0, 0, w - 0.113, d - 0.113, 0.0009, 0)
  for (const s of [-1, 1])
    for (const v of [-1, 1]) {
      const x = (s * (w - 0.113)) / 2,
        y = (v * (d - 0.113)) / 2
      wire(
        inside,
        gold,
        [
          [x - 0.05 * s, y, 0],
          [x - 0.027 * s, y - 0.005 * v, 0],
          [x - 0.013 * s, y - 0.013 * v, 0],
          [x - 0.005 * s, y - 0.027 * v, 0],
          [x, y - 0.05 * v, 0],
        ],
        0.00085,
        false,
        20,
        6,
      )
      for (let i = 0; i < 3; i++) {
        const point = ball(inside, old, x - 0.007 * s, y - 0.007 * v, 0.0003, 0.0014, 0.0043, 0.0009, 9)
        point.rotation.z = -s * v * (0.122 + i * 0.661)
      }
    }
  flat(inside, monogram(), 0, 0, 0.0007, 0.26, 0.174)
  const clasp = group(base, 0, 0.076, d / 2 + 0.001)
  box(clasp, old, 0, 0, 0, 0.065, 0.059, 0.006, 0.003)
  box(clasp, gold, 0, 0, 0.004, 0.054, 0.049, 0.004, 0.002)
  ball(clasp, black, 0, 0.001, 0.006, 0.004, 0.006, 0.002)
  box(clasp, black, 0, -0.006, 0.006, 0.004, 0.01, 0.001)
  ring(clasp, old, 0, -0.001, 0.006, 0.013, 0.0013, 30)
  for (const s of [-1, 1]) {
    ball(clasp, old, s * 0.021, 0, 0.006, 0.003, 0.003, 0.001)
    box(clasp, black, s * 0.021, 0, 0.007, 0.0046, 0.00062, 0.00032).rotation.z = s * 0.53
    for (const v of [-1, 1]) {
      wire(
        clasp,
        old,
        [
          [s * 0.012, v * 0.022, 0.006],
          [s * 0.02, v * 0.02, 0.006],
          [s * 0.024, v * 0.012, 0.006],
        ],
        0.00084,
        false,
        11,
        6,
      )
      ball(clasp, old, s * 0.017, v * 0.014, 0.006, 0.0018, 0.003, 0.001, 10).rotation.z = -s * v * 0.79
    }
  }
  box(top, gold, 0, 0.013, d / 2, 0.062, 0.024, 0.007, 0.003)
  box(top, old, 0, -0.003, d / 2 + 0.002, 0.021, 0.025, 0.004, 0.002)
  hinge(base, lid, palette)
  shadow(base, 0, 0.0003, 0, 0.884, 0.67)
  combine(base)
  combine(lid)
  return { base, lid }
}

function pressboard() {
  const map = canvas(1200, 800, (c) => {
    c.fillStyle = '#ab8763'
    c.fillRect(0, 0, 1200, 800)
    const pixels = c.getImageData(0, 0, 1200, 800)
    let seed = 11
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < pixels.data.length; i += 4) {
      const r = (rand() - 0.5) * 26
      for (let j = 0; j < 3; j++) pixels.data[i + j] += r
    }
    c.putImageData(pixels, 0, 0)
    c.translate(600, 400)
    c.fillStyle = '#efd6b16c'
    for (const [x, y, w, h, a] of [
      [-28, 4, 1038, 703, 0.019],
      [52, -9, 878, 599, -0.047],
    ]) {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.fillRect(-w / 2, -h / 2, w, h)
      for (const [d, width, color] of [
        [2, 18, '#66381523'],
        [2, 9, '#66381538'],
        [4, 5, '#fff8da9c'],
        [-1, 5, '#4625119c'],
      ]) {
        c.strokeStyle = color
        c.lineWidth = width
        c.strokeRect(-w / 2 + d, -h / 2 + d, w, h)
      }
      c.restore()
    }
    for (const s of [-1, 1]) {
      const x = s * 600,
        y = s * 400
      const across = c.createLinearGradient(x, 0, x - s * 90, 0)
      across.addColorStop(0, '#361c0acd')
      across.addColorStop(0.32, '#5f30134c')
      across.addColorStop(1, '#5f301300')
      c.fillStyle = across
      c.fillRect(-600, -400, 1200, 800)
      const down = c.createLinearGradient(0, y, 0, y - s * 78)
      down.addColorStop(0, '#361c0ab1')
      down.addColorStop(0.31, '#5f301335')
      down.addColorStop(1, '#5f301300')
      c.fillStyle = down
      c.fillRect(-600, -400, 1200, 800)
    }
    for (let i = 0; i < 31; i++) {
      const x = rand() * 1200 - 600,
        y = rand() * 800 - 400
      const r = rand() ** 3 * 80 + 6
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, '#50291524')
      g.addColorStop(1, '#50291500')
      c.fillStyle = g
      c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    c.beginPath()
    c.moveTo(268, 400)
    c.bezierCurveTo(342, 298, 561, 218, 600, 76)
    c.lineTo(600, 400)
    c.lineWidth = 11
    c.strokeStyle = '#70432266'
    c.stroke()
    c.lineWidth = 7
    c.strokeStyle = '#ffedbc'
    c.stroke()
    c.globalCompositeOperation = 'destination-out'
    c.fillStyle = '#fff'
    c.fill()
  })
  return material('#fff4e5', {
    map,
    alphaTest: 0.4,
    roughness: 0.9,
    side: T.DoubleSide,
    normalMap: tex('Paper001_2K-JPG_NormalGL.jpg', false),
    normalScale: new T.Vector2(0.39, 0.39),
  })
}

function mount(base, palette) {
  const { old, gold, dark, bright, wood } = palette
  const p = group(base, 0, 0.056, 0)
  p.rotation.x = -PI / 2
  box(p, dark, 0, 0, 0, 0.448, 0.311, 0.014, 0.004)
  for (const [inset, m, t, z] of [
    [0, wood, 0.017, 0.012],
    [0.004, bright, 0.005, 0.019],
    [0.014, dark, 0.011, 0.016],
    [0.029, old, 0.009, 0.013],
    [0.039, gold, 0.004, 0.011],
  ])
    trim(p, m, 0, 0, 0.438 - inset, 0.302 - inset, t, z)
  const board = flat(p, pressboard(), -0.1995, 0, 0.013, 0.399, 0.268)
  board.geometry.translate(0.1995, 0, 0)
  for (const s of [-1, 1]) {
    for (const v of [-1, 1]) {
      const x = s * 0.208,
        y = v * 0.141
      ring(p, gold, x, y, 0.021, 0.009, 0.001, 18)
      ball(p, old, x, y, 0.021, 0.006, 0.006, 0.002, 12)
      for (let j = 0; j < 4; j++) {
        const r = 0.0029 - 0.00041 * j
        ball(p, old, x - s * (0.015 + 0.008 * j), y, 0.022, r, r, r, 8)
        ball(p, old, x, y - v * (0.015 + 0.008 * j), 0.022, r, r, r, 8)
      }
    }
  }
  combine(p)
  return board
}

function albumenPaper(seed) {
  const map = canvas(768, 512, (c) => {
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    c.fillStyle = '#eadac0'
    c.fillRect(0, 0, 768, 512)
    for (let i = 0; i < 22000; i++) {
      c.fillStyle = rand() < 0.5 ? '#52291639' : '#fff8cb66'
      c.fillRect(rand() * 768, rand() * 512, rand() * 1.8, rand() * 1.2)
    }
    for (let i = 0; i < 85; i++) {
      c.strokeStyle = '#60351818'
      c.lineWidth = rand() + 0.37
      const edge = rand() ** 2 * 10
      c.strokeRect(edge, edge, 768 - 2 * edge, 512 - 2 * edge)
    }
    for (let i = 0; i < 84; i++) {
      const x = rand() * 768,
        y = rand() * 512,
        r = rand() ** 2 * 37 + 3
      const blemish = c.createRadialGradient(x, y, 0, x, y, r)
      blemish.addColorStop(0, '#76401c51')
      blemish.addColorStop(1, '#9f623200')
      c.fillStyle = blemish
      c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
  })
  return material('#fff6df', { map, roughness: 0.86 })
}

function photograph(scene, url, width, border) {
  const print = group(scene)
  const map = new T.TextureLoader().load(url)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const height = width * 0.679
  box(print, border, 0, 0, 0, width, height, 0.0012, 0.0006, 1).castShadow = false
  const photo = new T.MeshBasicMaterial({ map, color: '#fff1df', toneMapped: false })
  flat(print, photo, 0, width * 0.004, 0.00067, width * 0.944, width * 0.609)
  return { print, map, width, height }
}

export function heirloom({ scene, palette }) {
  const root = group(scene, 0, 0.821, 1.213)
  root.rotation.y = -0.057
  const { base, lid } = shell(root, palette)
  const board = mount(base, palette)
  const prints = [
    photograph(scene, portrait, 0.352, albumenPaper(105)),
    photograph(scene, parlour, 0.307, albumenPaper(117)),
  ]
  const places = [
    [-0.009, 0.072, 0.001, -0.019],
    [0.022, 0.065, -0.002, 0.047],
  ]
  root.updateMatrixWorld()
  prints.forEach((card, i) => {
    const [x, y, z, angle] = places[i]
    card.position = root.localToWorld(new T.Vector3(x, y, z))
    card.rotation = root.quaternion
      .clone()
      .multiply(new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, angle)))
    card.print.position.copy(card.position)
    card.print.quaternion.copy(card.rotation)
  })
  return {
    root,
    lid,
    board,
    prints,
    dispose() {
      for (const card of prints) card.map.dispose()
    },
  }
}
