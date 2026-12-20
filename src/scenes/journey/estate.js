import * as T from 'three'
import { ball, box, canvas, combine, cylinder, flat, group, PI, rod, wire, wear, lathe, ring } from '../../engine/geometry/kit'
import { bloom } from './interior'

function masonry() {
  const map = canvas(768, 768, (c) => {
    let seed = 61
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    c.fillStyle = '#332e2b'
    c.fillRect(0, 0, 768, 768)
    for (let row = 0; row < 15; row++)
      for (let i = -1; i < 6; i++) {
        const x = i * 128 + (row % 2) * 64, y = row * 51.2
        const shade = Math.floor(random() * 31) + 77
        const g = c.createLinearGradient(0, y, 0, y + 51)
        for (const [stop, tint] of [[0, 48], [0.066, 5], [0.84, -6], [0.93, -15], [1, -44]]) {
          const v = shade + tint
          g.addColorStop(stop, 'rgb(' + [v + 8, v + 2, v - 4] + ')')
        }
        c.fillStyle = g
        c.beginPath()
        c.roundRect(x + random(), y + random(), 125, 49, random() * 5 + 1)
        c.fill()
        c.fillStyle = '#f2d8b736'
        c.fillRect(x + 1, y + 4, 3, 43)
      }
    c.filter = 'grayscale(1)'
    c.globalCompositeOperation = 'overlay'
    c.drawImage(wear.image, 0, 0, 768, 768)
    c.globalAlpha = 0.41
    c.drawImage(wear.image, 0, 0, 768, 768)
  })
  return new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.019, specular: 0x251f19 })
}

function dressStone(root, stone) {
  root.traverse((o) => {
    if (o.material !== stone) return
    const { width, height, depth, radiusTop } = o.geometry.parameters
    const { normal, uv } = o.geometry.attributes
    for (let i = 0; i < uv.count; i++) {
      const w = radiusTop ? 2 * PI * radiusTop : Math.abs(normal.getX(i)) > 0.5 ? depth : width
      const h = depth && Math.abs(normal.getY(i)) > 0.5 ? depth : height
      uv.setXY(i, (uv.getX(i) * w + o.position.x) / 3.15, uv.getY(i) * h / 3.15)
    }
  })
}

function crest() {
  const map = canvas(384, 512, (c) => {
    const bg = c.createLinearGradient(0, 0, 0, 512)
    bg.addColorStop(0, '#28342b')
    bg.addColorStop(0.46, '#193432')
    bg.addColorStop(1, '#101918')
    c.fillStyle = bg
    c.fillRect(0, 0, 384, 512)
    c.save()
    c.globalCompositeOperation = 'overlay'
    c.drawImage(wear.image, 0, 0, 384, 512)
    c.restore()
    c.strokeStyle = c.fillStyle = '#dfb772'
    c.lineWidth = 5
    for (const inset of [9, 20]) c.strokeRect(inset, inset, 384 - inset * 2, 512 - inset * 2)
    for (const s of [-1, 1]) {
      c.save()
      c.translate(192, 260)
      c.scale(s, 1)
      c.beginPath()
      c.moveTo(0, -181)
      c.bezierCurveTo(33, -144, 110, -127, 143, -140)
      c.bezierCurveTo(139, 46, 141, 71, 0, 168)
      c.stroke()
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(22, -182)
      c.bezierCurveTo(180, -99, 165, -237, 94, -200)
      c.bezierCurveTo(50, -173, 128, -146, 119, -182)
      c.moveTo(0, 188)
      c.bezierCurveTo(77, 155, 143, 75, 146, 146)
      c.bezierCurveTo(145, 206, 70, 169, 113, 155)
      c.stroke()
      for (let i = 0; i < 6; i++) {
        c.beginPath()
        c.ellipse(44 + i * 19, 176 - 12 * i, 13, 4, -0.07 * i, 0, PI * 2)
        c.fill()
      }
      c.restore()
    }
    c.font = 'italic 220px Georgia'
    c.textAlign = 'center'
    c.fillText('M', 178, 303)
    for (const y of [59, 466]) {
      c.beginPath()
      c.moveTo(192, y - 17)
      c.lineTo(203, y)
      c.lineTo(192, y + 17)
      c.lineTo(181, y)
      c.fill()
    }
  })
  return new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.0018, specular: 0xa78a60 })
}
function climbingIvy() {
  const map = canvas(384, 768, (c) => {
    let seed = 925
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    const colors = ['#6a692c', '#7c5931', '#865032', '#746c39', '#773c27', '#944722', '#495229']
    function leaf(x, y, size, angle) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      c.scale(size, size)
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(0.9, -0.38, 0.48, -0.54, 0.74, -1.01)
      c.lineTo(0.295, -0.836)
      c.lineTo(0, -1.43)
      c.lineTo(-0.292, -0.81)
      c.lineTo(-0.697, -1.05)
      c.bezierCurveTo(-0.517, -0.622, -0.858, -0.408, 0, 0)
      c.fillStyle = colors[Math.floor(random() * colors.length)]
      c.fill()
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -1.27)
      c.lineTo(-0.4, -0.56)
      c.fillStyle = '#ecc27349'
      c.fill()
      c.restore()
    }
    function stem(x, y, a, n, depth) {
      for (let i = 0; i < n; i++) {
        a = T.MathUtils.clamp(a + random() * 0.95 - 0.49, -1.12, 1.12)
        const xx = x + Math.sin(a) * 19, yy = y - Math.cos(a) * 19
        if (xx > 345 || xx < 38 || yy < 33) break
        c.strokeStyle = '#382519'
        c.lineWidth = 1.4 * depth
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(xx, yy)
        c.stroke()
        x = xx
        y = yy
        if (depth > 1 && random() > 0.57)
          stem(x, y, (i % 2 ? -1 : 1) * random() * 1.38, 5 + random() * 9, depth - 1)
        leaf(x, y, 8 + random() * 14, a + (i % 2 ? 1 : -1) * (random() + 0.38))
      }
    }
    for (let i = 0; i < 7; i++) stem(139 + 110 * random(), 764, random() - 0.5, 12 + 30 * random(), i % 3 ? 2 : 3)
  })
  return new T.MeshLambertMaterial({ map, alphaTest: 0.42, side: T.DoubleSide })
}

function travertine() {
  const map = canvas(384, 384, (c) => {
    c.fillStyle = '#998972'
    c.fillRect(0, 0, 384, 384)
    c.globalCompositeOperation = 'overlay'
    c.filter = 'grayscale(1)'
    c.globalAlpha = 0.73
    c.drawImage(wear.image, 0, 0, 384, 384)
    c.globalAlpha = 0.37
    c.drawImage(wear.image, 0, 0, 174, 338, 0, 0, 384, 384)
  })
  return new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.003, specular: 0x1d1b18 })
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
    badge = crest(),
    gilt = new T.MeshPhongMaterial({ color: '#aa783c', shininess: 32, specular: 0xdaba75 }),
    ivy = climbingIvy(),
    trim = travertine(),
    roof = new T.MeshPhongMaterial({ color: '#25272d', specular: 0x32363c }),
    iron = new T.MeshPhongMaterial({ color: '#171e20', specular: 0x413c33 }),
    light = new T.MeshBasicMaterial({
      color: new T.Color().setScalar(3.4),
      map: canvas(128, 256, (c) => {
        const gradient = c.createLinearGradient(0, 0, 0, 256)
        for (const [at, color] of [[0, '#62301c'], [0.27, '#ee9441'], [0.51, '#ffdfa1'],
          [0.73, '#ffd06f'], [1, '#764228']]) gradient.addColorStop(at, color)
        c.fillStyle = gradient
        c.fillRect(0, 0, 128, 256)
      }),
    }),
    window = panes(false),
    lit = panes(true)
  const glow = bloom(0xffad50, 0.84)
  const house = group(world, 0, 0, -32)
  function lamp(p, x, y, z) {
    p.updateWorldMatrix(true, false)
    const centre = world.worldToLocal(p.localToWorld(new T.Vector3(x, y, z)))
    for (const n of [[0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]])
      sources.push({ p: centre.toArray(), n, area: 0.16, light: [14, 6.6, 1.8] })
    const frame = group(p, x, y, z)
    cylinder(frame, light, 0, 0, 0, 0.181, 0.53, 0.118, 6)
    for (const [h, r, height, base] of [
      [0.345, 0.086, 0.143, 0.248], [0.27, 0.254, 0.046, 0.255],
      [0.224, 0.215, 0.056, 0.183], [-0.242, 0.142, 0.038, 0.141],
      [-0.31, 0.164, 0.11, 0.083], [-0.361, 0.106, 0.024, 0.107],
    ]) cylinder(frame, iron, 0, h, 0, r, height, base, 6)
    for (let i = 0; i < 6; i++) {
      const panel = group(frame)
      panel.rotation.y = i * PI / 3
      rod(panel, iron, [0, -0.244, 0.12], [0, 0.254, 0.181], 0.013, 6)
      for (const s of [-1, 1])
        wire(panel, iron, [[0, 0.028, 0.152], [s * 0.026, 0.161, 0.157], [s * 0.079, 0.201, 0.144]],
          0.008, false, 6, 5)
    }
    cylinder(frame, iron, 0, 0.434, 0, 0.061, 0.063, 0.09, 8)
    ball(frame, gilt, 0, 0.489, 0, 0.051, 0.061, 0.051, 9)
    cylinder(frame, iron, 0, 0.58, 0, 0.003, 0.138, 0.031, 7)
    const aura = new T.Sprite(glow)
    aura.scale.setScalar(2.29)
    aura.position.z = 0.189
    frame.add(aura)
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
  dressStone(house, stone)
  combine(house)
  const fence = group(world, 0, 0, -5.77)
  for (const s of [-1, 1]) {
    const pier = group(fence, s * 3.41)
    box(pier, stone, 0, 1.38, 0, 0.78, 2.76, 0.78)
    for (const [y, span, height] of [
      [0.044, 1.02, 0.16], [0.19, 0.966, 0.135], [0.331, 0.874, 0.158], [0.43, 0.935, 0.058],
      [0.482, 0.834, 0.052], [2.263, 0.861, 0.051], [2.325, 0.934, 0.074], [2.447, 0.846, 0.17],
      [2.572, 0.921, 0.081], [2.644, 1.005, 0.068], [2.724, 1.083, 0.089],
    ]) box(pier, trim, 0, y, 0, span, height, span, 0.012, 1)
    const cap = cylinder(pier, trim, 0, 2.814, 0, 0.308, 0.11, 0.689, 4)
    cap.geometry.rotateY(PI / 4)
    cylinder(pier, iron, 0, 2.865, 0, 0.195, 0.092, 0.231, 12)
    for (const edge of [-1, 1]) {
      box(pier, trim, 0.36 * edge, 1.381, 0.368, 0.079, 1.791, 0.079)
      for (const y of [0.782, 1.325, 1.868])
        box(pier, trim, 0.329 * edge, y, 0.326, 0.178, 0.234, 0.178)
    }
    lamp(pier, 0, 3.251, 0)
    const climber = flat(pier, ivy, s * 0.356, s > 0 ? 0.554 : 0.985, 0.509, 0.578, s > 0 ? 1.14 : 1.99)
    climber.scale.x = s
    climber.rotation.x = s > 0 ? -0.126 : -0.071
    const base = flat(pier, ivy, -s * 0.161, 0.32, 0.544, 0.62, 0.698)
    base.scale.x = -s
    base.rotation.x = -0.141
    box(pier, iron, 0, 1.643, 0.408, 0.528, 0.731, 0.078, 0.029)
    flat(pier, badge, 0, 1.643, 0.45, 0.484, 0.664)
    for (const x of [-0.196, 0.196])
      for (const y of [1.365, 1.921]) ball(pier, gilt, x, y, 0.45, 0.016, 0.016, 0.009, 8)
    for (let i = 0; i < (s > 0 ? 6 : 20); i++) {
      const h = 0.68 + 1.134 * Math.sin(i * 83.42) ** 4
      const plant = flat(fence, ivy, (4.41 + 2.39 * i) * s, h * 0.48, 0.306, 1.31, h)
      plant.scale.x = i % 2 ? 1 : -1
    }
    const rail = group(fence, 3.82 * s)
    rail.rotation.y = s < 0 ? PI : 0
    const span = s > 0 ? 23 : 55
    for (let i = 0; i < span; i += 2) box(rail, stone, i + 1, 0.341, 0, 2, 0.756, 0.36)
    box(rail, trim, span * 0.5, 0.731, 0, span, 0.084, 0.464)
    for (const h of [0.92, 1.56, 1.8]) box(rail, iron, span * 0.5, h, 0, span, 0.052, 0.049)
    for (let i = 0; i < span; i++) {
      if (i % 6 === 5) {
        box(rail, stone, i, 1, 0, 0.61, 2, 0.56)
        box(rail, trim, i, 2.01, 0, 0.69, 0.15, 0.682)
        box(rail, trim, i, 1.853, 0, 0.65, 0.067, 0.62)
        box(rail, trim, i, 2.09, 0, 0.755, 0.071, 0.724)
        lathe(rail, trim, i, 2.12, 0, [
          [0.236, 0], [0.206, 0.065], [0.097, 0.07], [0.103, 0.113], [0.169, 0.154],
          [0.19, 0.227], [0.167, 0.324], [0.092, 0.437], [0.036, 0.475], [0, 0.499],
        ], 12)
      }
      for (let j = 0; j < 4; j++) {
        const bar = i + j * 0.25
        box(rail, iron, bar, 1.38, 0, 0.036, 1.28, 0.036)
        cylinder(rail, iron, bar, 2.08, 0, 0.004, 0.204, 0.071, 4)
        cylinder(rail, iron, bar, 1.944, 0, 0.071, 0.068, 0.021, 4)
        if (j % 2 === 0) box(rail, gilt, bar, 1.787, 0, 0.061, 0.082, 0.063)
        const loop = ring(rail, iron, bar + 0.125, 1.683, 0, 0.105, 0.012, 8)
        loop.scale.y = 0.91
      }
    }
    const gate = group(fence, s * 3.08, 0, 0.1)
    gate.rotation.y = -s * 1.37
    for (const y of [0.18, 0.5, 2.23, 2.44]) box(gate, iron, -s * 1.46, y, 0, 2.92, 0.071, 0.066)
    for (let i = 0; i < 14; i++) {
      const x = -s * i * 0.224
      box(gate, iron, x, 1.43, 0, 0.043, 2.67, 0.042)
      cylinder(gate, iron, x, 2.8, 0, 0.004, 0.16, 0.069, 4)
      cylinder(gate, gilt, x, 2.685, 0, 0.067, 0.072, 0.016, 4)
      for (const y of [0.5, 2.23]) box(gate, gilt, x, y, 0, 0.081, 0.085, 0.079)
      if (i === 13) continue
      for (const y of [0.345, 2.331]) ring(gate, iron, x - 0.112 * s, y, 0, 0.094, 0.016, 10)
      const loop = ring(gate, iron, x - 0.112 * s, 1.38, 0, 0.091, 0.012, 12)
      loop.scale.y = 2.38
      for (const t of [-1, 1]) {
        const scroll = group(gate, x, 1.38, 0)
        scroll.scale.set(s, t, s * t)
        wire(scroll, iron, [[0, 0, 0], [-0.054, 0.32, 0], [-0.186, 0.557, 0],
          [-0.136, 0.701, 0], [-0.056, 0.642, 0], [-0.098, 0.579, 0]], 0.015, false, 14, 5)
      }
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
  dressStone(fence, stone)
  combine(fence)
  return sources
}
