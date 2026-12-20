import * as T from 'three'
import { canvas, wear, PI } from '../../engine/geometry/kit'

function light(c, x, y, r, color, power) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, '#f4994300')
  c.fillStyle = g
  c.globalAlpha = power
  c.fillRect(0, 0, c.canvas.width, c.canvas.height)
}

function drape(c, width, reverse) {
  c.save()
  if (reverse) {
    c.translate(512, 0)
    c.scale(-1, 1)
  }
  for (let i = 0; i < 9; i++) {
    const top = width * (1 - i / 8)
    const waist = top * 0.42
    const foot = top * 0.7
    const color = c.createLinearGradient(top, 0, top - 24, 0)
    color.addColorStop(0, '#2c160f')
    color.addColorStop(0.19, '#713120')
    color.addColorStop(0.44, '#57201a')
    color.addColorStop(1, '#130c0b')
    c.fillStyle = color
    c.beginPath()
    c.moveTo(top, 0)
    c.bezierCurveTo(top + 5, 216, waist + 12, 273, waist, 327)
    c.quadraticCurveTo(waist, 378, foot, 512)
    c.lineTo(0, 512)
    c.lineTo(0, 0)
    c.fill()
    c.strokeStyle = i === 0 ? '#c984499c' : '#ac683a5c'
    c.lineWidth = 3
    c.stroke()
  }
  c.fillStyle = '#ac693d'
  c.fillRect(0, 325, width * 0.45, 6)
  c.restore()
}

function lobby() {
  const wall = canvas(768, 512, (c) => {
    c.fillStyle = '#644333'
    c.fillRect(0, 0, 768, 512)
    for (let x = 0; x < 768; x += 12) {
      c.fillStyle = '#e4b67214'
      c.fillRect(x, 0, 4, 512)
    }
    for (const x of [204, 550]) light(c, x, 146, 286, '#f4aa51', 0.84)
    c.globalAlpha = 1
    c.fillStyle = '#311f15'
    c.fillRect(0, 333, 768, 179)
    c.fillStyle = '#a87b52'
    c.fillRect(0, 333, 768, 6)
    c.globalCompositeOperation = 'overlay'
    c.filter = 'grayscale(1)'
    c.globalAlpha = 0.42
    c.drawImage(wear.image, 0, 0, 768, 512)
  })
  const lead = canvas(512, 240, (c) => {
    c.fillStyle = '#544a36'
    c.fillRect(0, 0, 512, 240)
    for (let j = 0; j < 5; j++) {
      for (let i = -1; i < 9; i++) {
        c.fillStyle = (i + j) % 5 === 0 ? '#734729' : j % 2 ? '#817555' : '#4b5040'
        const x = i * 64 + (j % 2) * 32
        c.beginPath()
        c.moveTo(x, j * 60)
        c.lineTo(x + 32, j * 60 - 60)
        c.lineTo(x + 64, j * 60)
        c.lineTo(x + 32, j * 60 + 60)
        c.closePath()
        c.fill()
        c.lineWidth = 3
        c.strokeStyle = '#2c2118'
        c.stroke()
      }
    }
    c.globalCompositeOperation = 'overlay'
    c.filter = 'grayscale(1)'
    c.globalAlpha = 0.46
    c.drawImage(wear.image, 0, 0, 512, 240)
  })
  const clear = new T.MeshStandardMaterial({
    color: '#887b63', transparent: true, depthWrite: false, opacity: 0.19, roughness: 0.43,
  })
  return [
    new T.MeshBasicMaterial({ map: wall, color: '#af907a' }),
    new T.MeshStandardMaterial({ map: lead, emissiveMap: lead, emissive: '#ffd59f', emissiveIntensity: 0.42 }),
    clear,
  ]
}

function seat(c) {
  c.save()
  c.beginPath()
  c.roundRect(12, 336, 457, 238, 41)
  c.clip()
  c.fillStyle = '#18211b'
  c.fillRect(0, 0, 512, 512)
  for (const y of [344, 445]) {
    c.strokeStyle = '#060808'
    c.lineWidth = 8
    c.beginPath()
    c.roundRect(18, y, 444, 231, 45)
    c.stroke()
    c.strokeStyle = '#826e45'
    c.lineWidth = 2
    c.stroke()
  }
  c.translate(232, 417)
  c.rotate(PI / 4)
  for (let i = -3; i <= 2; i++)
    for (let j = -3; j <= 2; j++) {
      const x = i * 74,
        y = j * 74
      const relief = c.createRadialGradient(x + 20, y + 22, 1, x + 37, y + 37, 46)
      relief.addColorStop(0, '#4b4d36')
      relief.addColorStop(0.6, '#233023')
      relief.addColorStop(1, '#1d251d')
      c.fillStyle = relief
      c.fillRect(x, y, 74, 74)
    }
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      const x = i * 74,
        y = j * 74
      const pinch = c.createRadialGradient(x, y, 0, x, y, 33)
      pinch.addColorStop(0, '#0a0d0d')
      pinch.addColorStop(0.46, '#0a0d0da9')
      pinch.addColorStop(1, '#0a0d0d00')
      c.fillStyle = pinch
      c.fillRect(x - 33, y - 33, 66, 66)
      c.fillStyle = '#3e4433'
      c.beginPath()
      c.arc(x, y, 5, 0, PI * 2)
      c.fill()
    }
  c.restore()
}

export function glazing(coach) {
  if (!coach) return lobby()
  const rain = canvas(512, 512, (c) => {
    c.fillStyle = '#6b6b6b'
    c.fillRect(0, 0, 512, 512)
    c.globalAlpha = 0.29
    c.drawImage(wear.image, 0, 0, 512, 512)
    for (let i = 0; i < 1900; i++) {
      c.fillStyle = i % 2 ? '#929292' : '#b8b8b8'
      const r = Math.random() ** 3 * 1.8 + 0.24
      c.beginPath()
      c.ellipse(Math.random() * 512, Math.random() * 512, r, r * (i % 11 ? 1.3 : 6), 0, 0, 2 * PI)
      c.fill()
    }
  })
  rain.colorSpace = T.NoColorSpace
  return [0, 1, 2].map((i) => {
    const panes = canvas(512, 512, (c) => {
      {
        c.fillStyle = '#171718'
        c.fillRect(0, 0, 512, 512)
        c.fillStyle = '#655240'
        c.fillRect(91, 112, 326, 227)
        c.fillStyle = '#251a11'
        for (const x of [84, 235, 366]) c.fillRect(x, 95, 39, 288)
        c.fillRect(0, 137, 512, 33)
        c.fillRect(0, 287, 512, 78)
        light(c, 226, i === 1 ? 229 : 172, 350, '#f7c281', i === 2 ? 0.35 : 0.94)
        c.globalAlpha = 1
        seat(c)
        drape(c, i === 2 ? 318 : 136, false)
        drape(c, i === 1 ? 224 : 156, true)
      }
      c.globalCompositeOperation = 'source-over'
      c.globalAlpha = 0.09
      c.drawImage(wear.image, 0, 0, 512, 512)
      c.globalAlpha = 1
      const g = c.createLinearGradient(0, 0, 0, 512)
      for (const [p, color] of [
        [0, '#181213a4'],
        [0.25, '#18121310'],
        [0.6, '#18121300'],
        [1, '#180e09b3'],
      ])
        g.addColorStop(p, color)
      c.fillStyle = g
      c.fillRect(0, 0, 512, 512)
    })
    return new T.MeshStandardMaterial({
      map: panes,
      color: 0x574236,
      emissiveMap: panes,
      emissive: 0xffdeae,
      emissiveIntensity: 0.65,
      bumpMap: rain,
      bumpScale: 0.016,
      roughness: 0.51,
      roughnessMap: rain,
      metalness: 0.21,
    })
  })
}
