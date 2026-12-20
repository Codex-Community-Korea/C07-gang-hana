import * as T from 'three'
import { canvas, wear, PI } from '../../engine/geometry/kit'

function light(c, x, y, r, color, power) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, '#f4994300')
  c.fillStyle = g
  c.globalAlpha = power
  c.fillRect(0, 0, 512, 512)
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

function lobby(c, variation) {
  const rng = Math.random
  c.fillStyle = '#493126'
  c.fillRect(0, 0, 512, 512)
  const x = variation === 0 ? 255 : variation === 1 ? 155 : 336
  light(c, x, 220, 376, '#ffc986', 1)
  c.fillStyle = '#543622'
  c.fillRect(0, 340, 512, 172)
  for (let i = 0; i < 12; i++) {
    c.fillStyle = '#855637'
    c.fillRect(i * 48, 348, 6, 164)
  }
  c.fillStyle = '#261c15'
  c.fillRect(0, 338, 512, 13)
  c.fillRect(x - 3, 0, 6, 209)
  c.beginPath()
  c.ellipse(x, 208, 58, 23, 0, 0, PI * 2)
  c.fill()
  c.fillStyle = '#ffde94'
  c.beginPath()
  c.arc(x, 221, 27, 0, PI)
  c.fill()
  light(c, x, 232, 174, '#ffeb9f', 0.9)
  if (variation !== 0) {
    c.save()
    c.translate(variation === 2 ? 180 : 317, 279)
    c.fillStyle = '#190e0b'
    c.beginPath()
    c.ellipse(0, 7, 39, 49, -0.1, 0, 2 * PI)
    c.fill()
    c.fillRect(-22, 48, 47, 28)
    c.beginPath()
    c.moveTo(-101, 258)
    c.bezierCurveTo(-117, 87, -66, 59, -20, 58)
    c.bezierCurveTo(83, 62, 77, 174, 79, 256)
    c.fill()
    if (variation === 2) {
      c.fillRect(-43, -86, 87, 59)
      c.fillRect(-67, -35, 144, 12)
    } else {
      c.beginPath()
      c.arc(-31, 19, 29, 0, 2 * PI)
      c.fill()
    }
    c.restore()
  }
  c.fillStyle = '#2e2119'
  c.fillRect(0, 392, 512, 120)
  c.filter = 'blur(13px)'
  c.drawImage(c.canvas, 0, 0)
  c.filter = 'none'
  for (let i = 0; i < 510; i++) {
    c.fillStyle = 'rgba(255,214,160,' + rng() * 0.094 + ')'
    c.fillRect(rng() * 512, 0, rng() * 3, 512)
  }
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
      if (coach) {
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
      } else lobby(c, i)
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
      emissiveIntensity: coach ? 0.65 : 1.38,
      bumpMap: rain,
      bumpScale: 0.016,
      roughness: coach ? 0.51 : 0.69,
      roughnessMap: rain,
      metalness: 0.21,
    })
  })
}
