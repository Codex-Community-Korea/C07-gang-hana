import * as T from 'three'
import { fittings } from './metal'
import script from '@fontsource/allura/files/allura-latin-400-normal.woff2?inline'
import roman from '@fontsource/eb-garamond/files/eb-garamond-latin-600-normal.woff2?inline'
import hangul from '@fontsource/noto-serif-kr/files/noto-serif-kr-korean-500-normal.woff2?inline'
import letterpress from './assets/letterpress.webp?inline'
import fibre from './assets/fibre.webp?inline'
import rose from './assets/rose.webp?inline'
import steward from './assets/steward.webp?inline'
import roseA from './assets/folio-0.mp3?inline'
import roseB from './assets/folio-1.mp3?inline'
import martinA from './assets/folio-2.mp3?inline'
import butlerA from './assets/folio-4.mp3?inline'
import vale from './assets/vale.webp?inline'
import evidence from './assets/blake.webp?inline'
import etch from './assets/etch.webp?inline'
import G from './assets/folio-glasses.webp?inline'
import B from './assets/folio-doorway.webp?inline'
import D from './assets/folio-door.webp?inline'
import room from './assets/folio-room.webp?inline'
import secretary from './assets/folio-3.mp3?inline'
import butler from './assets/folio-5.mp3?inline'

export const painted = { R: rose, B: steward, M: vale }
export const speech = {
  M: secretary,
  B: butler,
  R0: roseA,
  R1: roseB,
  M0: martinA,
  M1: secretary,
  B0: butlerA,
  B1: butler,
}
const files = {
  letterpress,
  rose,
  steward,
  fibre,
  G,
  B,
  D,
  room,
  M: vale,
  etch,
  evidence,
  paper: 'Paper001_2K-JPG_Color.jpg',
  leather: 'brown_leather_albedo_2k.jpg',
  leatherN: 'brown_leather_nor_gl_1k.jpg',
  leatherR: 'brown_leather_rough_1k.jpg',
  wood: 'walnut_veneer_diff_2k.jpg',
  woodN: 'walnut_veneer_nor_gl_1k.jpg',
}
let loading
export function stock() {
  return (loading ??= Promise.all([
    ...Object.entries({ Scriptorium: script, Caslon: roman, FolioKR: hangul }).map(async ([name, url]) => {
      const face = new FontFace(name, 'url(' + url + ')')
      document.fonts.add(await face.load())
    }),
    fittings().then((asset) => ['hardware', asset]),
    ...Object.entries(files).map(async ([id, url]) => {
      const im = new Image()
      im.src = window.__vestige?.[url] || url
      await im.decode()
      return [id, im]
    }),
  ])
    .then((v) => Object.fromEntries(v.slice(3)))
    .catch((err) => {
      loading = null
      throw err
    }))
}
export function rng(seed = 15) {
  return () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
}
export function paint(w, h, f = 2) {
  const c = document.createElement('canvas')
  c.width = Math.round(w * f)
  c.height = Math.round(h * f)
  const p = c.getContext('2d')
  p.scale(c.width / w, c.height / h)
  return p
}
export function tex(src) {
  const t = new T.CanvasTexture(src.canvas || src)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
export function line(c, x, y, u, v, ink = '#6d3e25', weight = 1) {
  c.strokeStyle = ink
  c.lineWidth = weight
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}
export function text(c, t, x, y, s = 17, ink = '#291911', align = 'left', face = 'FolioKR', tracking = 0) {
  c.save()
  c.font = s + 'px ' + face + ',FolioKR,serif'
  c.fillStyle = ink
  c.textAlign = align
  c.letterSpacing = tracking + 'px'
  c.fillText(t, x, y)
  c.restore()
}
export function ellipse(c, x, y, r, s, ink, w = 1, angle = 0) {
  c.strokeStyle = ink
  c.lineWidth = w
  c.beginPath()
  c.ellipse(x, y, r, s, angle, 0, Math.PI * 2)
  c.stroke()
}
export function fit(c, img, x, y, w, h, zoom = 1, s = 0.5, t = 0.5) {
  const k = Math.max(w / img.width, h / img.height) * zoom
  c.drawImage(img, (img.width - w / k) * s, (img.height - h / k) * t, w / k, h / k, x, y, w, h)
}
export function wash(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col)
  g.addColorStop(1, 'transparent')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
export function paper(c, img, w, h, seed = 1, isPage = false) {
  const rand = rng(seed + 14)
  c.save()
  c.fillStyle = ['#fbe8c5', '#fdeac9', '#e9d5af', '#fcf1d9'][seed % 4]
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'multiply'
  c.globalAlpha = 0.55
  const a = rand() * 500,
    b = rand() * 430
  c.drawImage(img.paper, a, b, 1200, 1450, 0, 0, w, h)
  c.save()
  if (seed % 2) {
    c.translate(w, 0)
    c.scale(-1, 1)
  }
  if (seed === 3) {
    c.translate(0, h)
    c.scale(1, -1)
  }
  c.globalCompositeOperation = 'source-over'
  c.globalAlpha = isPage ? 0.67 : 0.76
  c.drawImage(img.letterpress, 18, 28, img.letterpress.width - 42, img.letterpress.height - 52, 0, 0, w, h)
  c.restore()
  c.globalAlpha = 1
  for (let i = 0; i < (isPage ? 150 : 35); i++) {
    const x = rand() * w,
      y = rand() * h
    wash(c, x, y, rand() * 36 + 4, '#ac671306')
  }
  c.globalCompositeOperation = 'source-over'
  for (let i = 0; i < (isPage ? 2400 : 330); i++) {
    const x = rand() * w,
      y = rand() * h
    c.fillStyle = rand() > 0.6 ? '#6c300726' : '#faf4da8a'
    c.fillRect(x, y, 0.25 + rand() ** 6 * 1.4, 0.5 + rand() ** 4)
  }
  for (let i = 0; i < 4; i++) {
    const q = i % 2 ? h : w
    const g = c.createLinearGradient(0, 0, 0, isPage ? 23 : 7)
    g.addColorStop(0, '#7c380743')
    g.addColorStop(0.22, '#b068171c')
    g.addColorStop(1, 'transparent')
    c.fillStyle = g
    c.fillRect(0, 0, q, 25)
    for (let j = 0; j < 85; j++) wash(c, rand() * q, rand() * 5, rand() * 5, '#69330816')
    c.translate(q, 0)
    c.rotate(Math.PI / 2)
  }
  c.restore()
}
export function landscape(c, img, x, y, w, h, zoom = 1) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.filter = 'sepia(.76) grayscale(.28) contrast(.89) brightness(1.13)'
  fit(c, img, x, y, w, h, zoom)
  c.filter = 'none'
  c.globalCompositeOperation = 'multiply'
  c.fillStyle = '#fff3dd'
  c.fillRect(x, y, w, h)
  const r = rng()
  for (let i = 0; i < 2700; i++) {
    c.fillStyle = i % 4 ? '#00000022' : '#ffeab888'
    c.fillRect(x + r() * w, y + r() * h, 0.7, 0.75)
  }
  c.strokeStyle = '#2e160a80'
  c.lineWidth = 2
  c.strokeRect(x, y, w, h)
  c.restore()
}
export function grain(c, w, h, s = 0) {
  const p = rng(31 + s)
  for (let i = 0; i < 42000; i++) {
    c.fillStyle = p() > 0.52 ? '#fee8bd18' : '#28120b31'
    c.fillRect(w * p(), h * p(), 0.2 + p() * 0.9, 0.35 + p() * 1.2)
  }
}
export function bindery(c, img, w, h, front) {
  c.fillStyle = front ? '#723021' : '#243832'
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'multiply'
  c.globalAlpha = 0.63
  fit(c, img.leather, 0, 0, w, h)
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
  const foil = '#d8a259'
  function rim(pad, r, col, weight) {
    c.lineWidth = weight
    c.beginPath()
    c.roundRect(pad, pad, w - 2 * pad, h - 2 * pad, r)
    c.strokeStyle = col
    c.stroke()
  }
  rim(6, 13, '#190b08', 4)
  rim(8, 11, '#ad7f553f', 1)
  c.setLineDash([3, 2.3])
  rim(11, 9, '#d7af76bb', 1.15)
  c.setLineDash([])
  rim(19, 7, '#1d0f09', 3.6)
  rim(21, 6, '#f3c37f66', 1)
  rim(29, 1, foil, 1.4)
  rim(33, 1, foil, 0.55)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(i % 2 ? w - 33 : 33, i > 1 ? h - 33 : 33)
    c.scale(i % 2 ? -1 : 1, i > 1 ? -1 : 1)
    for (let j = 0; j < 2; j++) {
      c.beginPath()
      c.moveTo(0, 38)
      c.bezierCurveTo(18, 2, 18, 44, 6, 26)
      c.bezierCurveTo(0, 12, 48, 17, 36, 4)
      c.bezierCurveTo(29, 0, 26, 16, 36, 9)
      c.strokeStyle = foil
      c.lineWidth = 1.3
      c.stroke()
      c.transform(0, 1, 1, 0, 0, 0)
    }
    c.restore()
  }
  if (front) {
    c.save()
    c.translate(w / 2, h * 0.43)
    for (let i = 0; i < 96; i++) {
      c.rotate(Math.PI / 48)
      line(c, 0, -115, 0, i % 12 ? (i % 3 ? -111 : -106) : -94, foil, 1)
      if (i % 12 === 0) {
        line(c, 0, -137, 6, -116, foil, 1.25)
        line(c, 0, -137, -6, -116, foil, 1.25)
        line(c, 0, -122, 0, -116, foil, 2)
      }
    }
    for (let r of [118, 115, 92, 89]) ellipse(c, 0, 0, r, r, foil, r === 92 ? 2 : 0.7)
    ellipse(c, 0, 0, 103, 103, foil, 0.8)
    text(c, 'E. Hawthorne', 0, 239, 42, foil, 'center', 'Scriptorium')
    text(c, 'V E S T I G E', 0, 184, 28, foil, 'center', 'Caslon', 4)
    text(c, 'PRIVATE   •   MDCCCXCIV', 0, -197, 13, foil, 'center', 'Caslon', 2)
    c.restore()
    for (let i = 0; i < 3; i++)
      line(c, 45 + i * 3, 32, 45 + i * 3, h - 32, i % 2 ? '#efa65457' : '#0e0207a8', 2)
  }
  grain(c, w, h)
  const rand = rng(front ? 63 : 19)
  const v = c.createLinearGradient(0, 0, w, 0)
  v.addColorStop(0, '#170905aa')
  v.addColorStop(0.042, '#cc8c4733')
  v.addColorStop(0.077, '#13090598')
  v.addColorStop(0.087, '#e9a25e2a')
  v.addColorStop(0.11, '#1e090321')
  v.addColorStop(0.88, '#1c080316')
  v.addColorStop(0.98, '#15080676')
  v.addColorStop(1, '#ecb57c46')
  c.fillStyle = v
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 85; i++) {
    let x = rand() * w,
      y = rand() * h
    wash(c, x, y, rand() * 98, '#1604042a')
    if (front) line(c, x, y, x + rand() * 26, y + rand() * 13, '#d7a2683b', rand() * 0.94)
  }
  for (let i = 0; i < 27000; i++) {
    const x = rand() * w,
      y = rand() * h,
      d = Math.min(x, y, w - x, h - y)
    if (d > rand() ** 5 * 68) continue
    c.fillStyle = rand() > 0.5 ? '#d9a66166' : '#25090260'
    c.fillRect(x, y, 0.7 + rand() * 2.6, 0.5 + rand() * 1.85)
  }
}
