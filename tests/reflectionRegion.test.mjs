import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { reflectionRegion } from '../src/engine/render/reflectionRegion.ts'

function setup() {
  const camera = new T.PerspectiveCamera(90, 1, 0.01, 100)
  const room = new T.Group()
  const mirror = new Reflector(new T.PlaneGeometry(2, 2), { textureWidth: 400, textureHeight: 400 })
  const region = reflectionRegion(mirror, room, 10)
  return { camera, room, mirror, region, target: mirror.getRenderTarget() }
}

test('reflection bounds mirror X, include filter padding and restore only culled meshes', () => {
  const { camera, room, mirror, region, target } = setup()
  mirror.position.set(1, 0, -4)
  mirror.updateMatrixWorld()
  const inside = new T.Mesh(new T.BoxGeometry(0.01, 0.01, 0.01))
  const outside = inside.clone()
  const hidden = inside.clone()
  inside.position.set(-0.3, 0, 0)
  outside.position.set(-2, 0, 0)
  hidden.visible = false
  room.add(inside, outside, hidden)
  room.updateMatrixWorld()
  assert.ok(region.prepare(camera))
  assert.ok(target.scissorTest)
  const { x, y, width, height } = target.scissor
  assert.ok(x >= 89 && x <= 90 && x + width === 210)
  assert.ok(y >= 139 && y <= 140 && y + height >= 260)
  assert.ok(inside.visible)
  assert.ok(!outside.visible)
  region.restore()
  assert.ok(outside.visible)
  assert.ok(!hidden.visible)
})

test('a reflector crossing the camera can enter and leave the frame', () => {
  const { camera, mirror, region, target } = setup()
  mirror.rotation.y = -Math.PI / 2
  mirror.position.x = 0.5
  mirror.updateMatrixWorld()
  assert.ok(region.prepare(camera))
  assert.ok(target.scissorTest)
  assert.equal(target.scissor.x, 0)
  assert.ok(target.scissor.width >= 110 && target.scissor.width <= 111)
  region.restore()
  mirror.position.x = 2
  mirror.updateMatrixWorld()
  assert.equal(region.prepare(camera), false)
  mirror.rotation.y = 0
  mirror.position.set(0, 0, -0.5)
  mirror.updateMatrixWorld()
  assert.ok(region.prepare(camera))
  assert.equal(target.scissorTest, false)
})
