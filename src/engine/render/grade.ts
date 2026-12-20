import * as T from 'three'
import { globals, scene, room, solar } from '../geometry/kit'
export const defaults = {
  ...solar,
  exposure: 1.047,
  sky: 2.11,
  sun: 13.3,
  fill: 2.49,
  haze: 1.19,
  env: 1.32,
  bounce: 3.75,
  warmth: 1.027,
  saturation: 0.788,
  contrast: 1.046,
  bloom: 0.59,
  black: 0.042,
  seat: 1.75,
  russet: 1.26,
  panel: 1.34,
  paper: 0.773,
  carpet: 1.01,
  brass: 0.75,
  forest: 0.95,
  plush: 0.868,
  seatGloss: 0.812,
  woodGloss: 0.915,
  hideGloss: 0.741,
  amber: 1.034,
  occlusion: 1.84,
}
export function grading(renderer, sun: T.DirectionalLight) {
  const windows = scene.children.filter((o) => o instanceof T.RectAreaLight)
  const materials = new Map()
  room.traverse((o: any) => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial || materials.has(o.material)) return
    const m = o.material,
      c = m.color,
      source = m.map?.image?.src || ''
    const name =
      source.includes('walnut') || source.includes('rosewood')
        ? 'panel'
        : source.includes('leather')
          ? c.r < c.g
            ? 'seat'
            : 'russet'
          : m.metalness > 0.68
            ? 'brass'
            : m.map?.image?.width === 1536
              ? 'carpet'
              : m.map?.image?.width >= 950 && c.r > 0.46
                ? 'paper'
                : c.r > 0.106 && c.g < 0.04 && m.side === 2
                  ? 'plush'
                  : 'other'
    if (name !== 'other') materials.set(m, { name, color: c.clone(), rough: m.roughness })
  })
  function update(values: Partial<typeof defaults>) {
    const p = { ...defaults, ...values }
    renderer.toneMappingExposure = p.exposure
    scene.backgroundIntensity = p.sky
    globals.slope.value.set(p.azimuth, p.elevation)
    sun.position.set(4, 1.2 + 4 * p.elevation, 4 * p.azimuth)
    sun.intensity = p.sun
    sun.color.setRGB(1, 0.759 / p.warmth, 0.4 / (p.warmth * p.warmth))
    for (const light of windows) light.intensity = p.fill
    scene.environmentIntensity = p.env
    for (const k of ['bounce', 'haze', 'saturation', 'contrast', 'bloomScale', 'black', 'occlusion', 'forest'])
      globals[k].value = p[k === 'bloomScale' ? 'bloom' : k]
    for (const [m, c] of materials) {
      m.color.copy(c.color).multiplyScalar(p[c.name])
      if (c.name === 'seat') m.roughness = c.rough * p.seatGloss
      if (c.name === 'russet') m.roughness = c.rough * p.hideGloss
      if (c.name === 'panel') {
        m.roughness = c.rough * p.woodGloss
        m.color.g *= p.amber
        m.color.b *= p.amber
      }
    }
  }
  update(defaults)
  return update
}
