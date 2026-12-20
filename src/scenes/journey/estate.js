import * as T from 'three'
import { ball, box, canvas, combine, cylinder, flat, group, PI, rod, wire } from '../../engine/geometry/kit'
import { bloom } from './interior'

function masonry() {
  const map = canvas(512, 512, (c) => {
    c.fillStyle = '#363635'
    c.fillRect(0, 0, 512, 512)
    for (let row = 0; row < 32; row++)
      for (let i = -1; i < 16; i++) {
        const shade = Math.floor(Math.random() * 24) + 90
        c.fillStyle = 'rgb(' + [shade + 9, shade + 4, shade] + ')'
        c.fillRect(i * 32 + (row % 2) * 16, row * 16, 31, 15)
      }
  })
  return new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.014, specular: 0x120d09 })
}
function panes(warm) {
  const map = canvas(128, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, warm ? '#80553b' : '#4b4f51')
    g.addColorStop(0.35, warm ? '#ffc66e' : '#1f2426')
    g.addColorStop(0.7, warm ? '#ffe5b1' : '#363331')
    g.addColorStop(1, warm ? '#846038' : '#1c1e1e')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 256)
    c.fillStyle = '#1e1816'
    for (const x of [0, 42, 83, 123]) c.fillRect(x, 0, 5, 256)
    for (const y of [0, 48, 94, 163, 227, 250]) c.fillRect(0, y, 128, 6)
    c.strokeStyle = '#29181498'
    c.lineWidth = 2
    for (let j = -8; j < 9; j++) {
      c.beginPath()
      c.moveTo(j * 32, 0)
      c.lineTo(j * 32 + 256, 256)
      c.moveTo(j * 32, 0)
      c.lineTo(j * 32 - 256, 256)
      c.stroke()
    }
  })
  return new T.MeshBasicMaterial({ map, color: new T.Color().setScalar(warm ? 2.1 : 1) })
}

export function estate(world) {
  const sources = []
  const stone = masonry(),
    trim = new T.MeshLambertMaterial({ color: '#928774' }),
    roof = new T.MeshPhongMaterial({ color: '#25272d', specular: 0x32363c }),
    iron = new T.MeshPhongMaterial({ color: '#171e20', specular: 0x413c33 }),
    light = new T.MeshBasicMaterial({ color: new T.Color('#ffcf84').multiplyScalar(4) }),
    window = panes(false),
    lit = panes(true)
  const glow = bloom(0xffad50, 0.84)
  const house = group(world, 0, 0, -32)
  function lamp(p, x, y, z) {
    p.updateWorldMatrix(true, false)
    const centre = world.worldToLocal(p.localToWorld(new T.Vector3(x, y, z)))
    for (const n of [[0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]])
      sources.push({ p: centre.toArray(), n, area: 0.16, light: [14, 6.6, 1.8] })
    cylinder(p, light, x, y, z, 0.18, 0.53, 0.115, 6)
    cylinder(p, iron, x, y + 0.348, z, 0.047, 0.18, 0.264, 6)
    cylinder(p, iron, x, y - 0.316, z, 0.164, 0.119, 0.092, 6)
    ball(p, iron, x, y + 0.48, z, 0.06, 0.114, 0.06, 7)
    const aura = new T.Sprite(glow)
    aura.scale.setScalar(3.24)
    aura.position.set(x, y, z)
    p.add(aura)
  }
  function wing(x, z, w, h, d, rows, columns) {
    const m = group(house, x, 0, z)
    box(m, stone, 0, h / 2, -d * 0.5, w, h, d)
    for (const y of [0.56, h - 0.22, h, h + 0.18]) {
      box(m, trim, 0, y, -d * 0.5, w + 0.32, 0.18, d + 0.29)
    }
    const slope = cylinder(m, roof, 0, h + 1.63, -d * 0.5, 0.26, 3.27, 0.72, 4)
    slope.geometry.rotateY(PI / 4)
    slope.scale.set(w + 0.69, 1, d + 0.63)
    box(m, roof, 0, h + 3.31, -d * 0.5, w * 0.4, 0.19, d * 0.38)
    for (const sign of [-1, 1]) {
      const dx = sign * (w * 0.5 - 0.12)
      box(m, trim, dx, h / 2, 0.06, 0.41, h, 0.39)
      box(m, stone, dx * 0.69, h + 1.92, -d * 0.318, 0.69, 5.32, 0.76)
      box(m, trim, dx * 0.69, h + 4.53, -d * 0.318, 0.834, 0.26, 0.91)
      for (const s of [-1, 1]) cylinder(m, stone, dx * 0.69 + 0.179 * s, h + 4.92, -d * 0.318, 0.138, 0.54, 0.141, 7)
      for (let i = 0; i < h; i++) box(m, trim, dx, i + 0.16, 0.088, 0.63, 0.34, 0.42)
    }
    for (let j = 0; j < rows; j++) {
      const y = 2.33 + j * 3.5
      box(m, trim, 0, y + 1.41, 0.104, w, 0.14, 0.224)
      for (let k = 0; k < columns; k++) {
        const px = ((k - (columns - 1) * 0.5) * (w - 1)) / columns
        if (x === 0 && j === 0 && Math.abs(px) < 1.52) continue
        const shines = (k + j * 3 + Math.floor(x)) % 4 === 0 || (x === 0 && j === 1)
        const margin = columns > 4 ? 0.5 : 0.62
        if (shines) sources.push({
          p: [x + px, y, z - 31.58], n: [0, 0, 1], area: margin * 4.2 / PI, light: [5.6, 2.4, 0.57],
        })
        flat(m, shines ? lit : window, px, y, 0.055, margin * 2, 2.1)
        for (const sign of [-1, 1]) box(m, trim, px + margin * sign, y, 0.105, 0.121, 2.14, 0.203)
        for (const sign of [-1, 1]) box(m, trim, px, y + sign * 1.081, 0.133, margin * 2.46, 0.168, 0.295)
        if (j === rows - 1) {
          const y = h + 0.59
          box(m, stone, px, y, -0.26, 1.44, 1.27, 0.56)
          flat(m, window, px, y, 0.045, 0.98, 1.05)
          for (const sign of [-1, 1])
            box(m, roof, px + sign * 0.448, y + 1.03, -0.27, 1.43, 0.12, 1.36).rotation.z = -sign * 0.73
        }
      }
    }
  }
  wing(-11, -3.8, 13.5, 7.93, 7.8, 2, 5)
  wing(11, -3.8, 13.5, 7.93, 7.8, 2, 5)
  wing(0, -2.25, 9.4, 11.26, 8.1, 3, 4)
  for (const side of [-1, 1]) {
    wing(side * 14, -1.73, 5.1, 11.64, 5.3, 3, 2)
    const tower = group(house, side * 4.36, 0, -2.25)
    cylinder(tower, stone, 0, 6.15, 0, 1.16, 12.3, 1.16, 8)
    for (const h of [0.43, 4, 7.54, 11.25, 11.83, 12.15]) cylinder(tower, trim, 0, h, 0, 1.27, 0.16, 1.24, 8)
    cylinder(tower, roof, 0, 14.38, 0, 0.05, 4.31, 1.49, 8)
    rod(tower, iron, [0, 15.96, 0], [0, 17.39, 0], 0.034)
    for (let i = 0; i < 3; i++) {
      const panel = group(tower)
      panel.rotation.y = ((i - 1) * PI) / 4 + PI / 8
      for (let j = 0; j < 3; j++) flat(panel, i === 1 && j === 1 ? lit : window, 0, 2.27 + j * 3.5, 1.081, 0.55, 1.94)
    }
    for (const x of [1.39, 2.4]) {
      cylinder(house, trim, side * x, 1.83, -0.78, 0.168, 3.53, 0.226, 10)
      box(house, trim, side * x, 0.31, -0.78, 0.57, 0.62, 0.57)
    }
    lamp(house, side * 1.92, 2.49, -0.63)
  }
  for (let i = 0; i < 4; i++) box(house, trim, 0, 0.072 + i * 0.143, -i * 0.23, 5.4 - 0.18 * i, 0.147, 2.83 - 0.16 * i)
  box(house, roof, 0, 1.82, -2.19, 2.16, 3.49, 0.33)
  for (const s of [-1, 1]) {
    box(house, trim, s * 0.53, 1.92, -2.013, 0.981, 2.82, 0.039)
    for (const h of [1.16, 2.22, 3.02])
      box(house, iron, s * 0.53, h, -1.975, 0.84, h === 1.16 ? 0.981 : h < 3 ? 0.923 : 0.41, 0.061)
    ball(house, trim, s * 0.133, 1.76, -1.926, 0.052, 0.066, 0.066, 9)
  }
  box(house, trim, 0, 3.72, -1.153, 5.6, 0.45, 2.89)
  const canopy = cylinder(house, roof, 0, 4.46, -1.31, 0.05, 1.37, 0.722, 4)
  canopy.geometry.rotateY(PI / 4)
  canopy.scale.set(5.9, 1, 2.9)
  combine(house)
  const fence = group(world, 0, 0, -5.77)
  for (const s of [-1, 1]) {
    const pier = group(fence, s * 3.41)
    box(pier, stone, 0, 1.38, 0, 0.78, 2.76, 0.78)
    for (const h of [0.21, 2.46, 2.71]) box(pier, trim, 0, h, 0, 0.95, 0.19, 0.95)
    lamp(pier, 0, 3.21, 0)
    const crest = canvas(192, 256, (c) => {
      c.fillStyle = '#21302e'
      c.fillRect(0, 0, 192, 256)
      c.strokeStyle = c.fillStyle = '#deb574'
      c.lineWidth = 5
      c.strokeRect(9, 9, 174, 238)
      c.beginPath()
      c.arc(96, 125, 68, 0, PI * 2)
      c.stroke()
      c.textAlign = 'center'
      c.font = 'bold 94px Georgia'
      c.fillText('M', 96, 158)
      for (const y of [34, 218]) {
        c.beginPath()
        c.arc(96, y, 7, 0, PI * 2)
        c.fill()
      }
    })
    box(pier, iron, 0, 1.643, 0.408, 0.52, 0.712, 0.078, 0.031)
    flat(pier, new T.MeshPhongMaterial({ map: crest }), 0, 1.643, 0.45, 0.484, 0.664)
    const rail = group(fence, 3.82 * s)
    rail.rotation.y = s < 0 ? PI : 0
    const span = s > 0 ? 23 : 55
    for (let i = 0; i < span; i += 2) box(rail, stone, i + 1, 0.36, 0, 2, 0.72, 0.36)
    box(rail, trim, span * 0.5, 0.731, 0, span, 0.084, 0.464)
    for (const h of [0.92, 1.56, 1.8]) box(rail, iron, span * 0.5, h, 0, span, 0.052, 0.049)
    for (let i = 0; i < span; i++) {
      if (i % 6 === 5) {
        box(rail, stone, i, 1, 0, 0.61, 2, 0.56)
        box(rail, trim, i, 2.01, 0, 0.69, 0.15, 0.682)
        ball(rail, trim, i, 2.29, 0, 0.218, 0.279, 0.218, 10)
      }
      for (let j = 0; j < 4; j++) {
        const bar = i + j * 0.25
        box(rail, iron, bar, 1.38, 0, 0.036, 1.28, 0.036)
        cylinder(rail, iron, bar, 2.08, 0, 0.004, 0.204, 0.071, 4)
      }
    }
    const gate = group(fence, s * 3.08, 0, 0.1)
    gate.rotation.y = -s * 1.37
    for (const y of [0.18, 0.5, 2.23, 2.44]) box(gate, iron, -s * 1.46, y, 0, 2.92, 0.071, 0.066)
    for (let i = 0; i < 14; i++) {
      const x = -s * i * 0.224
      box(gate, iron, x, 1.43, 0, 0.043, 2.67, 0.042)
      cylinder(gate, iron, x, 2.8, 0, 0.004, 0.16, 0.069, 4)
    }
    wire(
      gate,
      iron,
      [
        [0, 2.85, 0],
        [-s, 2.92, 0],
        [-s * 2.4, 2.6, 0],
        [-s * 2.92, 2.83, 0],
      ],
      0.046,
    )
  }
  combine(fence)
  return sources
}
