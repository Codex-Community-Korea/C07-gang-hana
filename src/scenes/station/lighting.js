import * as T from 'three'
import { LightProbeGridWebGL } from 'three/addons/lighting/LightProbeGridWebGL.js'
import { decode } from '../../engine/decode'
import lightField from './platform.bin?url&inline'

export function lighting(scene) {
  const data = new Uint16Array(decode(lightField).buffer)
  const texels = 64 * 64 * 4
  const faces = Array.from(
    { length: 6 },
    (_, i) => new T.DataTexture(data.subarray(i * texels, (i + 1) * texels), 64, 64, T.RGBAFormat, T.HalfFloatType),
  )
  const environment = new T.CubeTexture(faces)
  environment.type = T.HalfFloatType
  environment.generateMipmaps = false
  environment.minFilter = T.LinearFilter
  environment.needsUpdate = true
  scene.environment = environment
  scene.environmentIntensity = 0.64
  const probes = new LightProbeGridWebGL(9.2, 6.6, 21, 8, 7, 21)
  probes.position.set(-0.46, 3.08, -2)
  probes.updateBoundingBox()
  const { x, y, z } = probes.resolution
  const grid = new T.Data3DTexture(data.subarray(6 * texels), x, y, 7 * (z + 2))
  grid.type = T.HalfFloatType
  grid.minFilter = grid.magFilter = T.LinearFilter
  grid.needsUpdate = true
  probes.texture = grid
  scene.add(probes)
  const sun = new T.DirectionalLight('#fff2de', 2.26)
  sun.position.set(3.8, 10.5, -3.15)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.35, far: 32 })
  sun.shadow.normalBias = 0.014
  sun.shadow.bias = -0.00012
  sun.shadow.radius = 3
  scene.add(sun, new T.HemisphereLight('#d7e2ff', '#726153', 0.37))
  for (const x of [-3.94, 3.47]) {
    const lamp = new T.PointLight('#ffb567', x < 0 ? 8 : 5, 5.8)
    lamp.position.set(x, 2.3, -2)
    scene.add(lamp)
  }
  const window = new T.PointLight('#ffcf96', 4.8, 4.9)
  window.position.set(-2.04, 2.67, -2.33)
  const skylight = new T.PointLight('#bedfff', 5.7, 4.2)
  skylight.position.set(0.88, 2.68, -5.12)
  scene.add(window, skylight)
  return () => {
    sun.shadow.dispose()
    grid.dispose()
    environment.dispose()
    scene.environment = null
  }
}
