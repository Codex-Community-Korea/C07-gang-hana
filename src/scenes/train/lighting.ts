import * as T from 'three'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import { defaults } from '../../engine/render/grade'
import { tex } from '../../engine/geometry/kit'
export function setLandscape(scene: T.Scene) {
  const hills = tex('hills.jpg')
  hills.mapping = T.EquirectangularReflectionMapping
  scene.background = hills
  scene.backgroundIntensity = 2.15
}
export function lightTrain(scene: T.Scene) {
  RectAreaLightUniformsLib.init()
  for (let z of [-0.83, 0.67]) {
    const area = new T.RectAreaLight(0xfff0de, 2.55, 0.86, 0.94)
    area.position.set(1.195, 1.36, z)
    area.lookAt(-0.2, 0.91, z - 0.21)
    scene.add(area)
  }
  scene.backgroundRotation.y = 2.51
  const sun = new T.DirectionalLight(0xffe1a9, 6.4)
  sun.position.set(4, 1.2 + 4 * defaults.elevation, 4 * defaults.azimuth)
  sun.target.position.y = 1.2
  scene.add(sun, sun.target)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  Object.assign(sun.shadow.camera, { left: -2.35, right: 2.35, top: 2.36, bottom: -2.36, near: 0.18, far: 11 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.002
  sun.shadow.bias = -0.00009
  sun.shadow.radius = 5

  return sun
}
export function captureEnvironment(scene: T.Scene, renderer: T.WebGLRenderer) {
  const probe = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType })
  const cube = new T.CubeCamera(0.03, 175, probe)
  cube.position.set(0.04, 1.3, -0.31)
  cube.update(renderer, scene)
  scene.environment = probe.texture
  scene.environmentIntensity = 0.85
}
