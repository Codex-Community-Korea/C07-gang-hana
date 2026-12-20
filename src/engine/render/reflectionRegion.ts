import * as T from 'three'
import type { Reflector } from 'three/addons/objects/Reflector.js'

export function reflectionRegion(plate: Reflector, room: T.Object3D, padding: number) {
  const target = plate.getRenderTarget()
  const { width, height } = target
  const corners = plate.geometry.getAttribute('position')
  // Clip the quad before perspective division, with a pixel of slack at screen edges.
  const perimeter = [0, 1, 3, 2]
  const edges = [
    new T.Vector4(1, 0, 0, 1),
    new T.Vector4(-1, 0, 0, width + 1),
    new T.Vector4(0, 1, 0, 1),
    new T.Vector4(0, -1, 0, height + 1),
  ]
  const polygon = Array.from({ length: 8 }, () => new T.Vector4())
  const scratch = polygon.map(() => new T.Vector4())
  const pixels = new T.Matrix4().makeScale(-width / 2, height / 2, 0).setPosition(width / 2, height / 2, 0)
  const project = new T.Matrix4()
  const crop = new T.Matrix4()
  const inverse = new T.Matrix4()
  const flip = new T.Matrix4().makeScale(1, 1, -1)
  const frustum = new T.Frustum()
  const hidden: T.Mesh[] = []

  function cull(object: T.Object3D) {
    if (!(object instanceof T.Mesh) || object.children.length || !object.frustumCulled) return
    if (object.material instanceof T.ShaderMaterial || frustum.intersectsObject(object)) return
    object.visible = false
    hidden.push(object)
  }

  function prepare(camera: T.Camera) {
    target.scissorTest = false
    // The reflection camera mirrors screen X. Reflector supplies its own depth clipping.
    project
      .copy(pixels)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse)
      .multiply(plate.matrixWorld)
    let input = polygon,
      output = scratch,
      count = perimeter.length
    for (let i = 0; i < count; i++) {
      const j = perimeter[i]
      input[i].set(corners.getX(j), corners.getY(j), 0, 1).applyMatrix4(project)
    }
    for (const edge of edges) {
      let n = 0
      let a = input[count - 1],
        da = edge.dot(a)
      for (let i = 0; i < count; i++) {
        const b = input[i],
          db = edge.dot(b)
        if (da * db < 0) output[n++].lerpVectors(a, b, da / (da - db))
        if (db >= 0) output[n++].copy(b)
        a = b
        da = db
      }
      if (!n) return false
      count = n
      const temp = input
      input = output
      output = temp
    }

    let left = width,
      bottom = height,
      right = 0,
      top = 0
    for (let i = 0; i < count; i++) {
      const point = input[i]
      if (point.w <= 0) return true
      const x = point.x / point.w,
        y = point.y / point.w
      left = Math.min(left, Math.floor(x) - padding)
      bottom = Math.min(bottom, Math.floor(y) - padding)
      right = Math.max(right, Math.ceil(x) + padding)
      top = Math.max(top, Math.ceil(y) + padding)
    }
    left = Math.max(0, left)
    bottom = Math.max(0, bottom)
    right = Math.min(width, right)
    top = Math.min(height, top)
    const w = right - left,
      h = top - bottom
    if (w <= 0 || h <= 0) return false
    if (w === width && h === height) return true
    target.scissor.set(left, bottom, w, h)
    target.scissorTest = true
    crop.makeScale(2 / w, 2 / h, 1).setPosition(-(left + right) / w, -(bottom + top) / h, 0)
    inverse.copy(plate.matrixWorld).invert()
    frustum.setFromProjectionMatrix(crop.multiply(project).multiply(flip).multiply(inverse))
    room.traverseVisible(cull)
    return true
  }

  function restore() {
    for (const mesh of hidden) mesh.visible = true
    hidden.length = 0
  }
  return { prepare, restore }
}
