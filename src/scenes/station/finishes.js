import * as T from 'three'
import { wear } from '../../engine/geometry/kit'

export function finish(source, color = source.color, roughness = source.roughness) {
  const m = source.clone()
  for (const key of ['map', 'roughnessMap', 'normalMap', 'bumpMap']) if (m[key]) m[key] = m[key].clone()
  m.color.set(color)
  m.roughness = roughness
  return m
}

export function patina(color, roughness = 0.64, metalness = 0.25, relief = 0.011) {
  const grain = wear.clone()
  grain.colorSpace = T.NoColorSpace
  return new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    roughnessMap: grain,
    bumpMap: grain,
    bumpScale: relief,
  })
}
