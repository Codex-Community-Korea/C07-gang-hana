import { bindBack } from '../../app/back'
import * as T from 'three'
import { makeScene, W, H } from '../folio/bindery'
import { paint } from '../folio/materials'
import { folioAudio } from '../folio/sound'
import { titleMusic } from './music'
import { leaf, frontispiece, heading, option, westbound } from './print'
import { preferencesPage, setting } from './settings'
import { evening } from './evening'
import { railway } from './railway'
import { watch } from './watch'
import { study } from './reflections'
import { departure } from './departure'
import './title.css'

export function titleScreen(renderer, img) {
  const splash = document.getElementById('splash')
  const start = document.getElementById('start')
  const full = document.getElementById('fullStart')
  const veil = document.getElementById('veil')
  let base, prefs, audio, music
  const left = paint(W, H), home = leaf(img, false), right = paint(W, H)
  const printed = leaf(img, true)
  frontispiece(printed)
  const reverse = paint(W,H)
  reverse.drawImage(printed.canvas,0,0,W,H)
  left.drawImage(printed.canvas,0,0,W,H)
  heading(home)
  const desk = makeScene(renderer, img, left, right, study())
  const { scene, camera, book, pose, fold, back, dispose } = desk
  const folded = paint(W,H)
  folded.drawImage(printed.canvas,0,0,W,H)
  const unfold = railway(book,img), wind = watch(book,img,folded)
  const leave = departure(book,img,reverse)
  const lighting = evening(desk)
  const events = new AbortController()
  const listen = (node, name, fn, capture = false) =>
    node.addEventListener(name, fn, { signal: events.signal, capture })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const smooth = T.MathUtils.smoothstep
  let dirty = true, page = 0, target = 0, last = 0, focusAfterTurn = false
  let approach = reduced.matches ? 1 : 0, departing = false
  let focus = 1, hold = 1.1

  function button(label) {
    const el = document.createElement('button')
    el.textContent = label
    splash.append(el)
    return el
  }
  const menu = [{ el: start, y: 399 }, { el: button('설정'), y: 480 }]
  menu[1].el.hidden = true
  const options = []
  const controls = [...menu]
  const current = () => target ? options : menu
  right.drawImage(home.canvas, 0, 0, W, H)

  function print() {
    if (departing) {
      right.drawImage(leaf(img,false).canvas,0,0,W,H)
      westbound(right)
      back.redraw()
      return
    }
    right.drawImage((target ? base : home).canvas, 0, 0, W, H)
    for (const row of current()) {
      const hot = page === target && row.el.matches(':hover,:focus-visible')
      if (row.change) {
        setting(right, row, hot)
        row.el.setAttribute('aria-label', row.label + ' ' + row.value())
      } else option(right, row.el.textContent, row.y, hot, target ? 24 : 33)
    }
    back.redraw()
    dirty = true
  }
  function reveal() {
    for (const row of controls) row.el.hidden = !current().includes(row)
    if (focusAfterTurn) current()[target ? 0 : 1].el.focus({preventScroll:true})
    print()
  }
  function turn(to, keyboard) {
    if (page !== target || target === to) return
    hold = 0
    focus = departing ? 1 : approach
    focusAfterTurn = keyboard
    if (to) fold.use(right.canvas, departing ? reverse.canvas : folded.canvas)
    target = to
    for (const { el } of controls) el.hidden = true
    if (to) print()
    audio.foley('turn')
  }
  function change(row, direction) {
    row.change(direction)
    audio.mute(prefs.muted)
    music.mute(prefs.muted)
    audio.foley('tick')
    print()
  }
  listen(start, 'click', () => {
    music?.depart()
    if (!splash.classList.contains('desk') || reduced.matches) return
    departing = true
    veil.style.opacity = '0'
    turn(1, false)
  }, true)
  listen(menu[1].el, 'click', e => turn(1, !e.detail))
  function bind(row) {
    if (row.change) listen(row.el, 'click', e =>
      change(row, e.detail && e.clientX < row.el.getBoundingClientRect().left + row.el.offsetWidth*.67 ? -1 : 1))
    for (const event of ['pointerenter','pointerleave','focus','blur'])
      listen(row.el, event, () => { if (page === target) print() })
  }
  function ready(preferences) {
    splash.classList.add('desk')
    prefs = preferences
    const pageStock = preferencesPage(img, prefs, !full.hidden)
    base = pageStock.base
    full.hidden = true
    audio = folioAudio(prefs.muted, () => {})
    music = titleMusic(prefs.muted)
    start.textContent = '게임 시작'
    options.push(...pageStock.settings.map(row => ({ ...row, el: button(row.label) })))
    options.push({ el: button('돌아가기'), y: 503 })
    controls.push(...options)
    listen(options.at(-1).el, 'click', e => turn(0, !e.detail))
    controls.forEach(bind)
    reveal()
  }
  listen(window, 'resize', () => { dirty = true })
  function moveCamera(value) {
    if (!prefs || page || target || departing) return
    focus = value
    hold = 0
    dirty = true
  }
  listen(splash, 'wheel', e => {
    if (!e.ctrlKey && e.deltaY) moveCamera(e.deltaY < 0 ? 1 : 0)
  })
  listen(splash, 'click', e => {
    if (e.target === splash) moveCamera(1)
  })
  bindBack(splash, () => {
    if (page === target) target ? turn(0,true) : moveCamera(0)
  }, events.signal)
  listen(window, 'keydown', e => {
    if (!prefs || e.altKey || e.ctrlKey || e.metaKey || splash.hidden || !splash.classList.contains('desk')) return
    music.unlock()
    const key = e.code === 'Backspace' ? 'Escape' : e.code
    if (!['Enter','Space','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(key)) return
    e.stopImmediatePropagation()
    if (key === 'Tab') return
    e.preventDefault()
    if (page !== target || e.repeat) return
    const rows = current(), i = rows.findIndex(row => row.el === document.activeElement)
    const row = rows[Math.max(0,i)]
    if (key === 'Escape') return target ? turn(0,true) : moveCamera(0)
    if (key === 'Enter' || key === 'Space') return row.el.click()
    const step = key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (row.change) {
        row.el.focus()
        change(row,step)
      } else turn(+(step === 1),true)
    } else rows[(i + step + rows.length) % rows.length].el.focus()
  }, true)

  function align(el, y) {
    const pt = (x, offset) => new T.Vector3(x, H/2-y+offset, 14).applyMatrix4(book.matrixWorld).project(camera)
    const a = pt(63, 34), b = pt(W-63, -34)
    Object.assign(el.style, {
      left: (1+a.x)*50 + '%', top: (1-a.y)*50 + '%',
      width: (b.x-a.x)*50 + '%', height: (a.y-b.y)*50 + '%',
    })
  }
  function frame(aspect) {
    const portrait = aspect < 1.03
    const far = portrait ? Math.max(750, 600/aspect) : Math.max(916, 1230/aspect)
    const f = departing ? smooth(page,.64,1) : 0
    const lift = departing ? Math.sin(f*Math.PI) : 0
    const close = Math.max(380,390/aspect)
    const height = T.MathUtils.lerp(far, close, f) + 105*lift
    const wide = 1-smooth(approach,0,1)
    const span = portrait ? Math.max(1030,1030/aspect) : Math.max(1320, 2120/aspect)
    const d = T.MathUtils.lerp(height,span,wide) / (2*Math.tan(31*Math.PI/360))
    const x = T.MathUtils.lerp(portrait ? 251 : 0, 254, f)
    camera.fov = 31
    camera.far = 15000
    camera.position.set(
      T.MathUtils.lerp(x+70+92*f+91*lift,146,wide),
      -d*(.53-.32*f+.14*lift+.151*wide),
      d*(.848+.115*f-.206*wide),
    )
    camera.lookAt(x*(1-wide)+15*wide, 67-49*f+67*lift+153*wide, -14+68*wide)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function draw(now) {
    const moving = page !== target
    if (!lighting.draw(now, dirty || moving || (hold <= 0 && approach !== focus))) return
    const dt = Math.min(.064, (now-last)/1000)
    last = now
    if (prefs && hold > 0) hold -= dt
    if (hold <= 0 && approach !== focus && (!page && !target || departing)) {
      const stride = reduced.matches ? 1 : dt / (target ? .68 : focus ? 2.6 : 1.65)
      approach = focus ? Math.min(1,approach+stride) : Math.max(0,approach-stride)
      dirty = true
    }
    if (moving) {
      const step = reduced.matches ? 1 : dt / (departing ? 2.16 : 1.25)
      page = target ? Math.min(1, page+step) : Math.max(0, page-step)
      if (departing) veil.style.opacity = String(smooth(page,.83,1))
      else if (target === page) reveal()
    }
    if (dirty || moving) {
      const aspect = innerWidth / innerHeight
      const flip = smooth(page,0,departing ? .35 : .55)
      pose(1, flip, aspect)
      if (departing) leave(flip,smooth(page,.35,.62))
      frame(aspect)
      if (page === target) for (const { el, y } of current()) align(el,y)
      dirty = false
    }
    wind(departing ? 0 : smooth(page,.55,1), reduced.matches ? 0 : now*.001)
    unfold(smooth(approach,.3,.94)*(1-smooth(page,0,departing ? .22 : .36)), reduced.matches ? 0 : now*.001, page < (departing ? .3 : .48))
    const tone = renderer.toneMapping
    renderer.toneMapping = T.NoToneMapping
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
    renderer.toneMapping = tone
  }
  return {
    draw,
    ready,
    prepare() {
      pose(1,0,innerWidth/innerHeight)
      const objects = new T.Group()
      scene.traverseVisible(o=>{
        if (o.material) objects.children.push(o)
      })
      const tone = renderer.toneMapping
      renderer.toneMapping = T.NoToneMapping
      try {
        return renderer.compileAsync(objects,camera,scene)
      } finally {
        renderer.toneMapping = tone
      }
    },
    get departing() {
      return departing && page < 1
    },
    dispose() {
      events.abort()
      music?.depart()
      audio.dispose()
      splash.classList.remove('desk')
      start.removeAttribute('style')
      for (const { el } of controls) if (el !== start) el.remove()
      lighting.dispose()
      dispose()
    },
  }
}
