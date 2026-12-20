import * as T from 'three'
import { ball, box, canvas, combine, cylinder, flat, group, lathe, PI, ring, rod, wear, wire, tex } from '../../engine/geometry/kit'

function timetable() {
  const sign = canvas(768, 1152, (c) => {
    c.fillStyle = '#dfbe89'
    c.fillRect(0, 0, 768, 1152)
    c.strokeStyle = '#544027'
    c.lineWidth = 7
    c.strokeRect(19, 19, 730, 1114)
    c.lineWidth = 2
    c.strokeRect(28, 28, 712, 1096)
    c.fillStyle = '#493420'
    c.textAlign = 'center'
    c.font = 'bold 61px Georgia'
    c.fillText('V E Y R H O L T', 384, 112)
    c.font = 'italic 42px Georgia'
    c.fillText('Railway Company', 384, 168)
    c.fillRect(68, 192, 632, 3)
    c.font = 'bold 48px Georgia'
    c.fillText('TIME  TABLE', 384, 261)
    c.font = '26px Georgia'
    c.fillText('From  MORROWFEN  Station', 384, 305)
    const places = ['Veyrholt', 'Aldmere', 'Newborough', 'Hartswick', 'Silverbridge', 'Darnton', 'Merton', 'Southwick']
    c.font = '26px Georgia'
    c.textAlign = 'left'
    for (let j = 0; j < 3; j++) {
      c.fillRect(64, 338 + 254 * j, 640, 4)
      for (let row = 0; row < 5; row++) {
        const y = 383 + 254 * j + row * 47
        c.fillText(places[(j * 5 + row) % places.length], 77, y)
        for (let col = 0; col < 4; col++)
          c.fillText(6 + col * 3 + row + j + '.' + (10 + 5 * ((row + col * 3 + j) % 10)), 304 + 103 * col, y)
        c.fillRect(64, y + 11, 640, 1)
      }
    }
    c.globalCompositeOperation = 'overlay'
    c.drawImage(wear.image, 0, 0, 768, 1152)
  })
  return new T.MeshStandardMaterial({ map: sign, roughness: 0.77 })
}

function plaque(label) {
  const plate = canvas(1024, 180, (c) => {
    const gradient = c.createLinearGradient(0, 0, 0, 180)
    gradient.addColorStop(0, '#182322')
    gradient.addColorStop(0.4, '#2b3933')
    gradient.addColorStop(1, '#0c1718')
    c.fillStyle = gradient
    c.fillRect(0, 0, 1024, 180)
    c.strokeStyle = '#e4b568'
    c.lineWidth = 3
    c.strokeRect(13, 13, 998, 154)
    c.textAlign = 'center'
    c.fillStyle = '#f9dbad'
    c.font = 'bold 85px Georgia'
    c.letterSpacing = '8px'
    c.fillText(label, 516, 120, 926)
    c.globalCompositeOperation = 'overlay'
    c.drawImage(wear.image, 0, 0, 1024, 180)
  })
  return new T.MeshStandardMaterial({ map: plate, roughness: 0.47, metalness: 0.22 })
}

function bookingDesk(p, wood, oak, brass, iron) {
  const ledge = group(p, 0, 1.119, 0.122)
  box(ledge, wood, 0, -0.044, 0, 1.544, 0.092, 0.932, 0.019)
  box(ledge, oak, 0, 0.011, 0, 1.639, 0.042, 0.99, 0.014)
  box(ledge, brass, 0, 0, 0.492, 1.593, 0.015, 0.015, 0.004)
  for (const s of [-1, 1]) {
    const x = s * 0.583
    wire(ledge, iron, [[x, -0.081, 0.389], [x, -0.088, 0.294], [x, -0.19, 0.151], [x, -0.446, -0.033]],
      0.029, false, 14, 8)
    ring(ledge, brass, x, -0.173, 0.083, 0.072, 0.011, 14).rotation.y = PI / 2
    box(ledge, wood, 0.725 * s, 0.667, -0.053, 0.116, 1.282, 0.169, 0.018)
    box(ledge, brass, 0.725 * s, 0.669, 0.031, 0.017, 1.179, 0.012)
    for (let j = 0; j < 6; j++) {
      const offset = 0.612 - j * 0.109
      const foot = j >= 4 ? 0.201 + 0.116 * (j - 4) : 0.036
      rod(ledge, brass, [s * offset, foot, -0.057], [s * offset, 1.264, -0.057], 0.0116, 10)
      for (const h of [foot + 0.014, 1.224, 0.809])
        cylinder(ledge, brass, s * offset, h, -0.057, 0.022, 0.033, 0.021, 8)
      if (j < 5) ring(ledge, brass, s * (offset - 0.0545), 0.951, -0.057, 0.047, 0.007, 9)
    }
  }
  const opening = Array.from({ length: 23 }, (_, j) => {
    const a = PI * j / 22
    return [0.211 * Math.cos(a), 0.036 + 0.291 * Math.sin(a), -0.057]
  })
  wire(ledge, brass, opening, 0.019, false, 26, 10)
  for (const y of [0.821, 1.015, 1.244]) box(ledge, brass, 0, y, -0.057, 1.38, 0.017, 0.024)
  const tray = new T.MeshStandardMaterial({ color: '#14231f', roughness: 0.84 })
  box(ledge, tray, 0, 0.037, 0.116, 0.549, 0.016, 0.456, 0.007)
  for (const sign of [-1, 1]) {
    box(ledge, brass, sign * 0.277, 0.054, 0.116, 0.016, 0.042, 0.455, 0.006)
    box(ledge, brass, 0, 0.047, 0.115 + sign * 0.228, 0.567, 0.026, 0.014, 0.004)
  }
  const bell = group(ledge, 0.486, 0.032, 0.283)
  lathe(bell, wood, 0, 0, 0, [[0.083, 0], [0.083, 0.015], [0.066, 0.027], [0, 0.027]], 18)
  lathe(bell, brass, 0, 0, 0, [[0, 0.025], [0.08, 0.025], [0.08, 0.034], [0.067, 0.04],
    [0.056, 0.071], [0.038, 0.088], [0.008, 0.096], [0.008, 0.113], [0.022, 0.114],
    [0.022, 0.12], [0, 0.126]], 24)
  const tickets = new T.MeshStandardMaterial({ color: '#e8cea1' })
  for (let j = 0; j < 4; j++)
    box(ledge, tickets, -0.44 + j * 0.015, 0.035 + j * 0.004, 0.215 + j * 0.018, 0.179, 0.005, 0.084).rotation.y = 0.24 * j
}

function furnishings(p, index, wood, oak, iron, brass, stock) {
  box(p, wood, 0, 0.943, -1.712, 5.652, 0.124, 0.76)
  for (let j = -3; j <= 3; j++) {
    box(p, oak, j * 0.792, 0.449, -1.688, 0.752, 0.882, 0.649)
    box(p, wood, j * 0.792, 0.64, -1.351, 0.682, 0.369, 0.06)
    box(p, brass, j * 0.792, 0.65, -1.303, 0.15, 0.033, 0.048)
  }
  if (index === 1) {
    for (const s of [-1, 1]) {
      const seat = group(p, 1.28 * s, 0.401, -1.157)
      box(seat, stock[1], 0, 0.116, 0, 2.176, 0.227, 0.78, 0.092)
      box(seat, stock[1], 0, 0.72, -0.3, 2.176, 1.187, 0.214, 0.103)
      for (let i = 0; i < 6; i++)
        ball(seat, brass, -0.909 + 0.36 * i, 1.02, -0.192, 0.016, 0.016, 0.013, 6)
    }
    for (const [x, w, h, material] of [[-1.145, 0.84, 1.03, stock[4]], [0.666, 1.556, 1.047, stock[5]]]) {
      box(p, wood, x, 2.137, -2.304, w + 0.184, h + 0.184, 0.141)
      box(p, brass, x, 2.137, -2.21, w + 0.081, h + 0.081, 0.057)
      flat(p, material, x, 2.137, -2.174, w, h)
    }
    for (const x of [-2.25, -1.864, -0.387, 1.781, 2.25])
      box(p, wood, x, 1.948, -2.319, 0.063, 2.78, 0.157)
    for (const y of [1.379, 2.888])
      box(p, oak, 0, y, -2.315, 5.897, 0.064, 0.158)
  } else {
    const levels = index === 0 ? 3 : 6
    const count = index === 2 ? 17 : 9
    const width = 4.972 / count, height = 1.713 / levels
    box(p, wood, 0, 1.862, -2.328, 5.12, 1.788, 0.105)
    for (let k = 0; k <= count; k++)
      box(p, oak, (k - count / 2) * width, 1.872, -2.021, 0.025, 1.804, 0.544)
    for (let row = 0; row <= levels; row++) {
      const y = 1.008 + row * height
      box(p, oak, 0, y, -2.022, 5.052, 0.038, 0.554)
      if (row === levels) continue
      for (let k = 0; k < count; k++) {
        const x = (k - (count - 1) / 2) * width
        const r = Math.sin(k * 35 + row * 716 + index * 5) ** 2
        if (r < 0.09) continue
        const h = (height - 0.084) * (0.48 + r * 0.52)
        box(p, stock[Math.floor(3.99 * r)], x, y + 0.028 + h / 2, -1.956, width - 0.046, h, 0.405)
        box(p, brass, x, y + h * 0.59, -1.747, width * 0.479, 0.051, 0.008)
      }
    }
  }
  const shade = stock[6]
  for (const s of [-1, 1]) {
    const lamp = group(p, s * 1.174, 2.303 + 0.037 * index, -1.031)
    rod(lamp, iron, [0, 0.14, 0], [0, 1.08, 0], 0.012, 7)
    lathe(lamp, iron, 0, 0, 0, [[0.313, 0.03], [0.297, 0.08], [0.114, 0.147],
      [0.064, 0.172], [0.051, 0.221], [0, 0.225]], 18)
    ring(lamp, brass, 0, 0.038, 0, 0.306, 0.011, 18).rotation.x = PI / 2
    ball(lamp, shade, 0, 0.023, 0, 0.154, 0.146, 0.154, 14)
  }
}

export function office(scene, wood, oak, brass, iron) {
  const front = group(scene, -4.26, 0, 0)
  front.rotation.y = PI / 2
  const schedule = timetable()
  const stock = ['#926640', '#243730', '#703b29', '#643c26'].map((color) =>
    new T.MeshStandardMaterial({ color, roughness: 0.83, emissive: color, emissiveIntensity: 0.28 }))
  stock.push(
    new T.MeshBasicMaterial({ map: tex('met436528.jpg'), color: '#cfb69e' }),
    new T.MeshBasicMaterial({ map: tex('met436535.jpg'), color: '#d6c5a8' }),
    new T.MeshBasicMaterial({ color: '#ffce7c' }),
  )
  const bronze = brass.clone()
  bronze.color.set('#876138')
  bronze.roughness = 0.57
  const frosted = new T.MeshStandardMaterial({
    color: '#907660', roughness: 0.36, transparent: true, opacity: 0.246, depthWrite: false,
  })
  for (const [index, label] of ['PARCELS', 'WAITING ROOM', 'BOOKING OFFICE', 'TELEGRAPH'].entries()) {
    const x = -10 + index * 6
    const room = group(front, x, 0, 0)
    furnishings(room, index, wood, oak, iron, brass, stock)
    box(room, wood, 0, 3.622, 0, 3.04, 0.551, 0.109, 0.026)
    box(room, brass, 0, 3.622, 0.052, 2.98, 0.508, 0.025, 0.012)
    flat(room, plaque(label), 0, 3.622, 0.066, 2.94, 0.48)
    if (index % 2 === 0) {
      bookingDesk(room, wood, oak, bronze, iron)
      const panel = index === 0 ? -1.65 : 1.65
      box(room, wood, panel, 1.826, 0.079, 0.834, 1.217, 0.099, 0.018)
      box(room, brass, panel, 1.826, 0.144, 0.737, 1.111, 0.014, 0.002)
      flat(room, schedule, panel, 1.826, 0.152, 0.709, 1.078)
    } else flat(room, frosted, 0, 1.788, -0.113, 1.523, 1.245)
  }
  combine(front)
}
