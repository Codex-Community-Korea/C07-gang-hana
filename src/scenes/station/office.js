import * as T from 'three'
import { box, canvas, combine, flat, group, PI, rod, wear } from '../../engine/geometry/kit'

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

export function office(scene, wood, oak, brass, iron) {
  const front = group(scene, -4.26, 0, 0)
  front.rotation.y = PI / 2
  const schedule = timetable()
  for (const [index, label] of ['PARCELS', 'WAITING ROOM', 'BOOKING OFFICE', 'TELEGRAPH'].entries()) {
    const x = -10 + index * 6
    box(front, wood, x, 3.622, 0, 3.04, 0.551, 0.109, 0.026)
    box(front, brass, x, 3.622, 0.052, 2.98, 0.508, 0.025, 0.012)
    flat(front, plaque(label), x, 3.622, 0.066, 2.94, 0.48)
    if (index % 2 === 0) {
      for (const s of [-1, 1]) {
        const panel = x + 1.65 * s
        box(front, wood, panel, 1.826, 0.079, 0.834, 1.217, 0.099, 0.018)
        box(front, oak, panel, 1.826, 0.128, 0.799, 1.174, 0.031, 0.008)
        box(front, brass, panel, 1.826, 0.144, 0.737, 1.111, 0.014, 0.002)
        flat(front, schedule, panel, 1.826, 0.152, 0.709, 1.078)
      }
    }
    if (index === 2 || index === 0) {
      box(front, oak, x, 1.098, 0.281, 1.44, 0.052, 0.338, 0.021)
      box(front, brass, x, 1.089, 0.449, 1.419, 0.018, 0.014)
      for (const s of [-1, 1]) {
        rod(front, iron, [x + s * 0.47, 1.067, 0.36], [x + s * 0.47, 0.743, 0.052], 0.029)
        for (let j = 1; j < 5; j++)
          rod(front, brass, [x + s * 0.132 * j, 1.15, 0.072], [x + s * 0.132 * j, 2.403, 0.072], 0.009, 7)
      }
      box(front, wood, x, 1.562, 0.079, 1.388, 0.045, 0.045)
    }
  }
  combine(front)
}
