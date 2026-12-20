import * as T from 'three'
import {
  canvas,
  scene as train,
  wood,
  burl,
  dark,
  cross,
  trim,
  green,
  old,
  bright,
  gold,
  black,
  bone,
  contact,
} from '../../engine/geometry/kit'

export function interior(fov, environment = train.environment) {
  const scene = new T.Scene()
  scene.environment = environment
  scene.environmentIntensity = 0.73
  const camera = new T.PerspectiveCamera(fov, innerWidth / innerHeight, 0.015, 60)
  const palette = { wood, burl, dark, cross, trim, green, old, bright, gold, black, bone }
  for (const key of Object.keys(palette)) palette[key] = palette[key].clone()
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function dispose() {
    const materials = new Set()
    scene.traverse((o) => {
      if (o.isMesh) o.geometry.dispose()
      if (o.material) materials.add(o.material)
      o.shadow?.dispose()
    })
    for (const mat of materials) {
      if (mat.map?.isCanvasTexture && mat.map !== contact) mat.map.dispose()
      mat.dispose()
    }
    scene.clear()
  }
  return { scene, camera, palette, resize, dispose }
}

export function glaze(color, opacity, flecks = 800) {
  const map = canvas(512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, color + 'fb')
    g.addColorStop(0.65, color + '34')
    g.addColorStop(1, color + 'ba')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    let seed = 77
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < flecks; i++) {
      const x = random() * 512,
        y = random() * 512,
        r = random() ** 3 * 2 + 0.25
      c.fillStyle = '#10212478'
      c.beginPath()
      c.ellipse(x, y, r, r * 1.4, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#f2f8ffb0'
      c.fillRect(x - r * 0.6, y + r * 0.4, r, 1)
      if (i % 14 === 0) {
        c.fillStyle = '#ebe9df29'
        c.fillRect(x, y - random() * 160, r, 86)
      }
    }
  })
  return new T.MeshStandardMaterial({
    map,
    transparent: true,
    opacity,
    roughness: 0.19,
    metalness: 0.45,
    depthWrite: false,
  })
}

export function bloom(color, opacity) {
  const map = canvas(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [t, a] of [
      [0, 'ff'],
      [0.18, '66'],
      [0.54, '17'],
      [1, '00'],
    ])
      g.addColorStop(t, '#ffffff' + a)
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  return new T.SpriteMaterial({
    map,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
}

export function plaque(text, width = 768, height = 144, background = '#172b26', ink = '#f9dfa3') {
  const map = canvas(width, height, (c) => {
    c.fillStyle = background
    c.fillRect(0, 0, width, height)
    c.strokeStyle = c.fillStyle = ink
    c.lineWidth = 3
    c.strokeRect(6, 6, width - 12, height - 12)
    c.lineWidth = 1
    c.strokeRect(12, 12, width - 24, height - 24)
    c.font = 'bold ' + height * 0.59 + 'px Georgia'
    c.textAlign = 'center'
    c.fillText(text, width / 2, height * 0.71, width * 0.83)
    for (const x of [23, width - 23]) {
      c.beginPath()
      c.arc(x, height * 0.5, 4, 0, Math.PI * 2)
      c.fill()
    }
  })
  return new T.MeshStandardMaterial({
    map,
    roughness: 0.42,
    emissiveMap: map,
    emissiveIntensity: 0.25,
    emissive: 0xffffff,
  })
}
