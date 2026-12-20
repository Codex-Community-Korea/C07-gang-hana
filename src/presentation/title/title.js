import * as T from 'three'
import { makeScene, W, H } from '../folio/bindery'
import { paint } from '../folio/materials'
import { leaf, frontispiece, heading, option } from './print'
import { evening } from './evening'
import './title.css'

export function titleScreen(renderer, img) {
  const splash = document.getElementById('splash')
  const start = document.getElementById('start')
  const full = document.getElementById('fullStart')
  const left = leaf(img, true), base = leaf(img, false), right = paint(W, H)
  frontispiece(left)
  heading(base)
  const desk = makeScene(renderer, img, left, right)
  const { scene, camera, book, pose, back, dispose } = desk
  const lighting = evening(desk)
  const events = new AbortController()
  const listen = (node, name, fn) => node.addEventListener(name, fn, { signal: events.signal })
  const rows = [[start, 403], [full, 486]]
  start.textContent = '게임 시작'
  splash.classList.add('desk')
  let dirty = true
  function print() {
    right.drawImage(base.canvas, 0, 0, W, H)
    for (const [button, y] of rows) {
      if (!button.hidden)
        option(right, button.textContent, y, button.matches(':hover,:focus-visible'), button === start ? 33 : 22)
    }
    back.redraw()
    dirty = true
  }
  for (const [button] of rows)
    for (const event of ['pointerenter','pointerleave','focus','blur']) listen(button, event, print)
  listen(window, 'resize', () => { dirty = true })
  print()

  function align(button, y) {
    const pt = (x, offset) => new T.Vector3(x, H/2-y+offset, 14).applyMatrix4(book.matrixWorld).project(camera)
    const a = pt(76, 33), b = pt(W-76, -33)
    Object.assign(button.style, {
      left: (1+a.x)*50 + '%', top: (1-a.y)*50 + '%',
      width: (b.x-a.x)*50 + '%', height: (a.y-b.y)*50 + '%',
    })
  }
  function draw(now) {
    if (!lighting(now, dirty)) return
    dirty = false
    const aspect = innerWidth / innerHeight
    pose(1, 0, aspect)
    camera.fov = 31
    const portrait = aspect < 1.03
    const height = portrait ? Math.max(750, 600/aspect) : Math.max(916, 1230/aspect)
    const d = height / (2*Math.tan(camera.fov*Math.PI/360))
    const x = portrait ? 251 : 0
    camera.position.set(x+70, -d*0.53, d*0.848)
    camera.lookAt(x, 67, -14)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    for (const [button,y] of rows) align(button,y)
    const tone = renderer.toneMapping
    renderer.toneMapping = T.NoToneMapping
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
    renderer.toneMapping = tone
  }
  return {
    draw,
    dispose() {
      events.abort()
      splash.classList.remove('desk')
      for (const [button] of rows) button.removeAttribute('style')
      dispose()
    },
  }
}
