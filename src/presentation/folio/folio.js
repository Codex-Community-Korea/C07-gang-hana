import { bindBack } from '../../app/back'
import * as T from 'three'
import { stock, paint, paper, text, line, tex } from './materials'
import { makeScene, createCard, group, thread, mat, plane, W, H } from './bindery'
import { stockPage, makePrint, index, detail, ledger, transcript, travel } from './leaves'
import { records, order, links, investigation } from '../../cases/blake/case'
import { comparisonVoice, reportVoice, thoughts } from '../../cases/blake/dialogue.js'
import { verdictPage, paintDrag } from './verdict'
import { folioAudio } from './sound'
import { mount } from './frame'
import { inspectionGlass } from './lens'
import { observation } from './study'
import { visit } from './interview'

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const V = T.Vector3
const layout = {
  R: [-396, 108, 134, 166, 0.073, -46, 67],
  M: [-253, 99, 135, 166, -0.037, 44, 68],
  B: [-107, 112, 131, 162, -0.085, 39, 66],
  G: [-366, -83, 198, 152, 0.083, -76, 57],
  D: [-149, -85, 208, 144, -0.052, 84, 57],
  a: [-402, -221, 138, 49, 0.035, 1, 18],
  b: [-253, -220, 136, 49, -0.017, -19, 18],
  c: [-108, -220, 135, 49, 0.025, 1, 18],
}

export async function prepareFolio(options, img) {
  const frame = mount(options, true)
  const book = build(frame, img, options, true)
  await book.prepare()
}

export async function openFolio(options = {}) {
  const cache = options.cache
  if (cache?.rest) {
    const previous = cache.rest
    cache.rest = null
    if ((previous.shared || previous.travel === !!options.travel) && !previous.lost()) return previous.resume(options)
    previous.release()
  }
  const frame = mount(options)
  try {
    const img = await stock()
    return build(frame, img, options)
  } catch (e) {
    frame.remove()
    throw e
  }
}
function build(frame, img, options, shared = false) {
  const { canvas, bar, signal } = frame
  let trip = options.travel
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  r.shadowMap.enabled = true
  r.shadowMap.type = T.PCFShadowMap
  const L = paint(W, H, 3),
    R = paint(W, H, 3)
  const left = stockPage(img, true, 3),
    right = stockPage(img, false, 0)
  const { scene, camera, ruler, counter, tools, fold, front, back, pose, materials, dispose } = makeScene(
    r,
    img,
    L,
    R,
  )
  const { brass, ruby, antique } = materials
  const loupe = inspectionGlass(r, scene, camera, tools)
  function magnifier(v) {
    if (closing || moving || angle < 1 || drag || inspecting || stamped) return
    if (!lastEvent) uv.set(-0.18, 0.14)
    loupe.set(v)
    canvas.style.cursor = v ? 'none' : 'default'
    keyboard = hover = ''
    if (v) audio.foley('rustle')
    else {
      audio.foley('pin')
      dirty = true
    }
    frame.glass(v)
    wake()
  }
  let report = options.report
  const floating = report ? paint(236, 182, 2) : null
  const carried = report
    ? plane(
        front,
        236,
        182,
        new T.MeshBasicMaterial({
          map: tex(floating),
          transparent: true,
          depthTest: false,
          depthWrite: false,
        }),
      )
    : null
  if (carried) {
    carried.visible = false
    carried.renderOrder = 50
    carried.rotation.z = 0.035
  }
  let stamped = null
  const s = investigation(clamp(options.progress || 0, 0, 3))
  if (s.count) s.view = links[s.count - 1].result
  s.lesson = options.lesson
  s.seen = options.seen
  s.traced = options.traced
  s.muted = options.muted
  s.heard = options.heard
  s.missing = (id) => !!s.seen && (s.needsStatement(id) || (['G', 'D'].includes(id) && !s.seen.has(id)))
  if (s.missing('G')) s.view = ['D', 'M', 'B'].find((id) => !s.missing(id)) || 'G'
  let inspecting = false
  if (!trip && options.draft) Object.assign(s, options.draft)
  if (options.latest && !s.selected) s.view = options.latest
  let closed = shared,
    t = 0,
    angle = 0,
    flip = 0,
    direction = 0,
    moving = false,
    zoom = 1,
    scale = 1,
    focus = 0,
    aim = 0
  let narrow = false,
    hover = '',
    point = new V(),
    lastEvent,
    drag = null,
    drawn = false,
    dirty = true,
    auto = 0,
    settle = 0
  let last = 0,
    raf = 0,
    willRead = '',
    keyboard = '',
    controls = [],
    actionRects = [],
    closing = false,
    manual = false
  let lo = 0,
    hi = 1
  let pageFocus = 0,
    dropAt = -1,
    saved = false,
    flick = -1,
    land = false
  const audio = folioAudio(options.muted, (playing) => {
    s.speaking = playing
    dirty = true
    wake()
  }, options.narrator)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const table = group(front),
    cards = {},
    tabs = {},
    picks = []
  const strand = mat('#9d1614', 0.78, 0, { side: T.DoubleSide })
  const cords = [0, 1, 2, 3].map(() => thread(table, strand))
  for (const cord of cords) cord.visible = false
  if (!trip) {
    for (const [id, [x, y, w, h, tilt, tx, ty]] of Object.entries(layout)) {
      const print = makePrint(img, id, w, h)
      const q = createCard(table, w, h, print, brass, antique, tilt)
      q.bind(x, y, tx, ty)
      q.position.set(x, y, 14)
      q.userData = { id, x, y, w, h, tilt, lift: 0, gain: 0 }
      cards[id] = q
      picks.push(q.front, ...q.tack.children)
      for (const child of q.children) child.userData.id = id
      for (const child of q.tack.children) child.userData.id = id
    }
    for (const [id, caption, y] of [
      ['board', '단서', 165],
      ['ledger', '추론', 90],
      ...(s.heard ? [['statements', '진술', 15]] : []),
      ...(report ? [['conclusion', '결론', -60]] : []),
    ]) {
      const tab = group(front, -520, y, 0.8),
        p = paint(80, 51, 3)
      tab.rotation.z = id === 'board' ? 0.025 : -0.016
      const m = mat('#fff3df', 0.91, 0, { map: tex(p), side: T.DoubleSide })
      const strip = plane(tab, 80, 51, m)
      m.userData.fabric = true
      m.side = T.FrontSide
      const rear = plane(tab, 80, 51, mat(id === 'board' ? '#702118' : '#d9ba7f', 0.95), 0, 0, -1)
      rear.rotation.y = Math.PI
      strip.userData.id = id
      picks.push(strip)
      tabs[id] = { tab, p, m, caption }
    }
  }
  const rc = new T.Raycaster(),
    uv = new T.Vector2(),
    dragPlane = new T.Plane(new V(0, 0, 1), -19)
  const fromWorld = new T.Matrix4()
  function resize() {
    if (inspecting || closed) return
    fitDisplay()
    dirty = true
    wake()
  }
  function fitDisplay() {
    narrow = innerWidth / innerHeight < 1.11
    const ratio = Math.max(1, Math.min(2, Math.sqrt(3560000 / (innerWidth * innerHeight))))
    if (r.getPixelRatio() !== ratio || canvas.width !== Math.floor(innerWidth * ratio) ||
        canvas.height !== Math.floor(innerHeight * ratio)) {
      r.setDrawingBufferSize(innerWidth, innerHeight, ratio)
    }
  }
  function print(c, page, isLeft, hot = '', apply = () => {}) {
    const pageStock = isLeft ? left : right
    if (page === 3) {
      c.drawImage(pageStock, 0, 0, W, H)
      const item = drag?.moved ? drag.item : null
      verdictPage(c, img, report, hot, apply, isLeft, stamped ? Math.max(0.001, t - stamped) : 0, item)
    } else if (page === 2) transcript(c, img, pageStock, s, hot, apply, isLeft)
    else if (page === 1) ledger(c, img, pageStock, s, hot, apply, isLeft)
    else if (isLeft) index(c, pageStock, s)
    else detail(c, img, pageStock, s, hot, apply)
  }
  const sheets = [{ c: L, map: front.face.material.map }, { c: R, map: back.face.material.map }]
  function corner(c, leftSide, accent) {
    c.save()
    if (leftSide) {
      c.translate(W, 0)
      c.scale(-1, 1)
    }
    c.translate(W, H)
    const n = accent ? 45 : 24
    c.beginPath()
    c.moveTo(-n, 0)
    c.lineTo(0, -n)
    c.lineTo(-n * 0.72, -n * 0.7)
    c.closePath()
    c.shadowColor = '#392316a8'
    c.shadowBlur = n * 0.68
    c.shadowOffsetY = -2
    const g = c.createLinearGradient(0, 0, -n * 0.6, -n * 0.67)
    g.addColorStop(0, '#613716')
    g.addColorStop(0.65, '#b78755')
    g.addColorStop(1, '#ffe9bc')
    c.fillStyle = g
    c.fill()
    c.restore()
  }
  function version(page, side, hot) {
    if (trip) return ['train', hot, ...trip.entries].join('|')
    const evidence = [s.lesson?.owner, s.lesson?.introducedTime, s.identifying, s.count, s.heard?.size, s.seen?.size, s.traced?.size]
    if (page === 0 && side === 0) return 'index'
    if (page === 0) return JSON.stringify([hot, evidence, s.view, s.selected, s.target, s.review,
      s.sweep, s.decision, s.mark, s.note, s.muted, s.speaking])
    if (page === 1) return JSON.stringify([hot, evidence, s.retract])
    if (page === 2) return JSON.stringify([hot, s.heard.size, s.quote, s.muted, s.speaking])
    return JSON.stringify([hot, evidence, report.category, report.snapshot(), report.selected, report.error,
      report.reviewing, stamped && t, drag?.moved && drag.item])
  }
  function leaf(page, side, hot = '') {
    const slot = page * 2 + side
    if (!sheets[slot]) {
      const c = paint(W, H, 3)
      sheets[slot] = { c, map: tex(c) }
    }
    const sheet = sheets[slot]
    const leftSide = side === 0
    const key = version(page, side, hot)
    if (sheet.key !== key) {
      const { c } = sheet
      const rects = []
      const add = (id, x, y, w, h) => rects.push({ id, x, y, w, h, side })
      if (trip) travel(c, img, leftSide ? left : right, trip, leftSide, hot, add)
      else {
        print(c, page, leftSide, hot, add)
        if (leftSide === (page !== 0)) {
          corner(c, leftSide, hot === 'corner')
          add('corner', leftSide ? 0 : W - 45, H - 46, 45, 46)
        }
      }
      sheet.key = key
      sheet.rects = rects
      sheet.map.needsUpdate = true
    }
    return sheet
  }
  function redraw() {
    const hot = keyboard || hover
    const mark = moving || tabs[hot] || cards[hot] ? '' : hot
    const a = leaf(moving ? lo : s.page, 0, mark)
    const b = leaf(moving ? hi : s.page, 1, mark)
    front.face.material.map = a.map
    back.face.material.map = b.map
    if (moving) fold.bind(leaf(lo, 1).map, leaf(hi, 0).map)
    actionRects = moving ? [] : a.rects.concat(b.rects)
    for (const [id, { p, m, caption, tab }] of Object.entries(tabs)) {
      const accent = id === ['board', 'ledger', 'statements', 'conclusion'][s.page],
        on = id === hot
      tab.position.x = on ? -530 : -523
      if (tab.userData.accent === accent) continue
      tab.userData.accent = accent
      const g = p.createLinearGradient(0, 0, 80, 0)
      const c = accent ? '#ffe3ad' : '#421e11'
      g.addColorStop(0, accent ? '#722016' : '#b48858')
      g.addColorStop(0.18, accent ? '#983123' : '#e9c891')
      g.addColorStop(0.57, accent ? '#7b2018' : '#d2a671')
      g.addColorStop(0.88, '#422212')
      p.fillStyle = g
      p.fillRect(0, 0, 80, 51)
      p.setLineDash([3, 1.9])
      line(p, 4, 5, 76, 5, c, 0.63)
      line(p, 4, 46, 76, 46, c, 0.63)
      text(p, caption, 30, 32, 16, c, 'center')
      m.map.needsUpdate = true
    }
    controls = [...(!trip && !s.page ? s.available : []), ...actionRects.map((a) => a.id)]
    dirty = false
    frame.status(trip ? null : s, narrow, pageFocus, zoom)
  }
  function cast(e) {
    lastEvent = e
    uv.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    rc.setFromCamera(uv, camera)
    fromWorld.copy(front.matrixWorld).invert()
    const ray = rc.ray.clone().applyMatrix4(fromWorld)
    ray.intersectPlane(dragPlane, point)
    const hit = rc.intersectObjects(
      picks.filter((q) => !trip && q.parent.visible && q.parent.parent.visible),
      false,
    )[0]
    if (hit) {
      const id = hit.object.userData.id
      if (s.page && cards[id]) return ''
      return id
    }
    const page = rc.intersectObjects([front.face, back.face], false)[0]
    if (!page) return ''
    const side = page.object === back.face ? 1 : 0,
      x = page.uv.x * W,
      y = (1 - page.uv.y) * H
    const item = actionRects.find(
      (a) => a.side === side && x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h,
    )
    return item?.id || ''
  }
  function cue(id) {
    if (hover !== id || keyboard) {
      const before = hover
      hover = id
      keyboard = ''
      if ((before && !cards[before]) || (id && !cards[id])) dirty = true
      else frame.status(trip ? null : s, narrow, pageFocus, zoom)
      canvas.style.cursor =
        id === 'sweep' ||
        id === 'corner' ||
        id === 'sequence' ||
        id.startsWith('time') ||
        (s.page === 3 && report.card(id))
          ? 'grab'
          : id.startsWith('quote')
            ? 'text'
            : id
              ? 'pointer'
              : s.selected && !s.target
                ? 'crosshair'
                : 'default'
    }
    wake()
  }
  function target(q, lift = 0) {
    return q.tack.position
      .clone()
      .applyEuler(q.rotation)
      .add(q.position)
      .add(new V(0, 0, 4 + lift))
  }
  function instruments() {
    const task = angle === 1 && !closing && !trip && !s.page && !moving && !s.review ? s.rule?.result : null
    ruler.visible = task === 'a'
    counter.visible = ruler.visible || task === 'b'
    if (ruler.visible) {
      const a = s.sweep * Math.PI * 0.5,
        f = Math.max(0.344, a) + 0.101
      ruler.rotation.z = a
      counter.scale.setScalar(0.408)
      counter.position.set(186 + 140.47 * Math.cos(f), -11 + 140.47 * Math.sin(f), 20)
      counter.rotation.z = f
    } else if (counter.visible) {
      const grip = drag?.grip && drag.moved
      counter.scale.setScalar(grip ? 1.46 : 1.24)
      counter.position.set(
        grip ? clamp(point.x, 57, 455) : [254, 119, 391][1 + s.decision],
        grip ? clamp(point.y, -195, 158) : s.decision === -1 ? -147 : 116,
        grip ? 55 : 20,
      )
      counter.rotation.z = grip ? 0.06 : -0.079
    }
  }
  function place(dt) {
    table.visible = (moving ? lo === 0 : s.page === 0) && !trip
    if (!table.visible) return false
    let animate = false
    const picked = keyboard || hover,
      ending = drag?.id && cards[drag.id] && drag.moved ? drag.id : ''
    const start = ending || s.selected,
      finish = ending ? null : s.target
    for (const [id, q] of Object.entries(cards)) {
      q.visible = s.available.includes(id)
      if (!q.visible) continue
      const u = q.userData,
        on = [start, finish].includes(id),
        over = picked === id
      const lift = (over ? 6 : 0) + (on ? 3 : 0),
        snap = 1 - Math.exp(-dt * 19)
      u.lift += (lift - u.lift) * snap
      if (Math.abs(lift - u.lift) > 0.02) animate = true
      const age = t - dropAt,
        just = s.count && id === links[s.count - 1].result && age < 0.4
      const drop = just ? Math.max(0, 1 - age / 0.38) ** 3 : 0
      if (just) animate = true
      q.position.z = 17.3 + u.lift + drop * 125
      q.position.y = u.y + drop * 38
      q.rotation.z = u.tilt + u.lift * 0.003 + drop * 0.23
      q.rotation.x = -0.006 - u.lift * 0.002 + drop * 0.22
      q.shadow.position.z = -3.3 - u.lift
      q.shadow.visible = !just
      q.shadow.material.opacity = 0.73 - u.lift * 0.056
      q.tack.children.at(-1).material = on || over ? ruby : brass
      q.front.material.color.set(
        over ? '#fff9e8' : on ? '#fff0d1' : '#f6ebdc',
      )
      q.front.material.emissive.set(over ? '#201307' : '#000000')
    }
    for (let i = 0; i < 3; i++) {
      const o = cords[i],
        q = links[i]
      o.visible = i < s.count
      if (o.visible) {
        const a = target(cards[q.ids[0]]),
          b = target(cards[q.ids[1]])
        o.stretch(a, b, 0, i === 0 ? 0.8 : 1.35)
      }
    }
    const line = cords[3]
    line.visible = !!start && !s.review
    if (line.visible) {
      const a = target(cards[start])
      const snap = finish || (cards[picked] && picked !== start ? picked : null)
      const b = snap ? target(cards[snap]) : point.clone().setZ(25)
      if (!snap && (keyboard || point.x > 0)) b.copy(a).add(new V(46, -25, 2))
      else if (!snap) {
        b.x = clamp(b.x, -574, 502)
        b.y = clamp(b.y, -312, 312)
      }
      const tail = t - settle
      if (tail < 0.4) animate = true
      line.stretch(a, b, tail < 0.4 ? Math.sin(tail * 39) * 9 * Math.exp(-tail * 11) : 0, snap ? 0.93 : 1.07)
    }
    return animate
  }
  function turn(to, held = false) {
    if (trip || to === s.page || moving || to < 0 || to > (report ? 3 : s.heard ? 2 : 1) || stamped) return
    if (drag && !held) releaseTurn()
    if (to === 3 || s.page === 3) report.refresh()
    if (to === 3) pageFocus = 0
    if (loupe.held) magnifier(false)
    audio.stop()
    auto = 0
    s.retract = false
    hover = keyboard = ''
    manual = held
    lo = Math.min(to, s.page)
    hi = Math.max(to, s.page)
    dirty = true
    moving = true
    direction = to === hi ? 1 : -1
    flip = direction === 1 ? 0 : 1
    audio.foley('turn')
    wake()
  }
  function goto(id) {
    hover = keyboard = ''
    audio.stop()
    s.cancel()
    s.view = id
    if (s.page) turn(0)
    else audio.foley('lift')
    pageFocus = 1
    dirty = true
    wake()
  }
  function result() {
    const owner = s.identifying
    if (s.conclude()) {
      audio.stop()
      if (!owner) audio.foley('write')
      dropAt = t
      hover = keyboard = ''
      if (owner) {
        pageFocus = 0
        turn(1)
        s.lesson.ask()
      }
      options.onChange?.(s.count)
    } else {
      audio.foley('snap')
      if (s.correction) audio.think(s.correction)
    }
  }
  function interview(id = '') {
    if (s.lesson?.guided) {
      if (!s.lesson.owner) return
      id = 'M'
    }
    if (!options.study || inspecting || closing || moving || angle < 1 || stamped) return
    if (loupe.held) magnifier(false)
    auto = 0
    audio.stop()
    inspecting = true
    drag = null
    keyboard = hover = ''
    frame.lift(true)
    visit(options.study, id, s.heard, s.seen, s.muted, (last) => {
      if (!s.selected && last) s.view = last
      audio.foley('place')
      inspecting = false
      frame.lift(false)
      dirty = true
      resize()
    })
  }
  function inspect(id) {
    if (s.lesson?.guided) return goto(id)
    if (!options.study || inspecting) return
    if (['R', 'M', 'B'].includes(id)) return goto(id)
    if (options.time) {
      options.time(id)
      close()
      return
    }
    if (s.selected && s.selected !== id) s.view = s.selected
    else s.view = id
    auto = 0
    audio.stop()
    inspecting = true
    drag = null
    keyboard = hover = ''
    frame.lift(true)
    observation(
      options.study,
      id,
      (seen) => {
        audio.foley('place')
        if (seen) s.seen.add(id)
        if (!s.selected && seen) s.view = id
        else if (!seen && s.missing(s.view)) s.view = ['G', 'D', 'M', 'B'].find((id) => !s.missing(id)) || 'G'
        inspecting = false
        frame.lift(false)
        dirty = true
        resize()
      },
      { source: options.watch, renderer: r, env: scene.environment, audio },
    )
  }
  function pick(id) {
    if (closing || moving || angle < 0.999 || stamped) return
    if (id === 'conclusion') return toReport()
    if (s.page === 3 && !['corner', 'board', 'ledger', 'statements'].includes(id)) {
      audio.stop()
      const selected = report.selected
      const category = report.category
      report.choose(id)
      if (id === 'seal' && report.error) {
        const cue = reportVoice(report.snapshot(), report.cards)
        if (cue) {
          report.error = thoughts[cue]
          audio.think(cue)
        }
      }
      if (report.sealed) {
        stamped = t
        audio.foley('seal')
        bar.hidden = true
      } else {
        if (id === 'seal' || id === 'review') audio.foley(report.error ? 'snap' : 'place')
        else if (id === 'revise' || category !== report.category) audio.foley('rustle')
        else if (selected !== report.selected) {
          if (report.selected || id === 'remove') audio.foley('lift')
          else audio.foley('place')
        }
        if (narrow) {
          if (id.startsWith('card:') && report.selected) pageFocus = 1
          if ((id.startsWith('slot:') && !report.selected) || id === 'remove') pageFocus = 0
        }
      }
      dirty = true
      wake()
      return
    }
    if (id !== 'sweepAuto' && id !== 'sweep') auto = 0
    if (!id) {
      if (!s.page && s.selected) {
        audio.stop()
        s.cancel()
        audio.foley('snap')
      }
    } else if (id === 'trace') return inspect(s.view)
    else if (id === 'hall') return interview()
    else if (cards[id]) {
      if (!s.selected && s.heard && ['R', 'M', 'B'].includes(id)) return goto(id)
      if (!s.identifying && s.needsStatement(id)) return goto(id)
      if (!s.identifying && s.missing(id)) return inspect(id)
      auto = 0
      audio.stop()
      s.pick(id)
      if (!s.identifying && s.target && !s.rule) audio.think(comparisonVoice(s.selected, s.target, s.count))
      settle = t
      audio.foley(s.selected ? 'pin' : 'snap')
      if (narrow && s.target) pageFocus = 1
    } else if (id === 'corner') turn(s.page ? 0 : 1)
    else if (id === 'ledger' || id === 'board' || id === 'statements') {
      turn(id === 'board' ? 0 : id === 'ledger' ? 1 : 2)
      pageFocus = 0
    } else if (id.startsWith('jump')) {
      s.quote = id.slice(4)
      turn(2)
      pageFocus = 1
    } else if (id.startsWith('profile')) {
      return goto(id.slice(7))
    } else if (id.startsWith('call')) return interview(id.slice(4))
    else if (id.startsWith('hear')) {
      audio.stop()
      s.quote = id.slice(4)
      if (narrow) pageFocus = 1
      audio.foley('rustle')
    } else if (id.startsWith('play')) audio.play(id.slice(4))
    else if (id === 'sweep' || id === 'sweepAuto') {
      audio.stop()
      auto = t
      s.note = ''
      audio.foley('turn')
    } else if (id === 'sequence') {
      audio.stop()
      s.note = ''
      audio.foley('pin')
    } else if (id === 'confirm') result()
    else if (id === 'bounce') {
      audio.foley('snap')
      s.note = thoughts[37]
      audio.think(37)
    } else if (id.startsWith('time') || id.startsWith('quote')) {
      audio.stop()
      s.note = ''
      s.decision = +id.at(-1)
      audio.foley('write')
    } else if (id === 'voice') audio.play(s.target ? 'M' : s.view)
    else if (id === 'follow') goto(s.rule.result)
    else if (id === 'retry') {
      audio.stop()
      const first = s.selected
      s.cancel()
      s.selected = first
      s.view = first
      audio.foley('snap')
      pageFocus = 0
    } else if (id === 'clear') {
      audio.stop()
      s.cancel()
      audio.foley('snap')
      pageFocus = 0
    } else if (id === 'pick') {
      s.pick(s.view)
      pageFocus = 0
      audio.foley('pin')
    } else if (id === 'undo' || id === 'keep') {
      s.retract = id === 'undo'
      audio.foley(s.retract ? 'lift' : 'place')
    } else if (id === 'delete') {
      s.undo()
      s.retract = false
      options.onChange?.(s.count)
      audio.foley('erase')
    } else if (id.startsWith('inspect')) goto(id.slice(7))
    else if (id.startsWith('read')) {
      willRead = id.slice(4)
      close()
    }
    dirty = true
    wake()
  }
  function toReport() {
    if (!report || inspecting || closing || moving || stamped || angle < 1) return
    turn(s.page === 3 ? 0 : 3)
  }
  options.openReport = toReport
  function close() {
    if (closing || (stamped && t - stamped < 0.8)) return
    if (carried) carried.visible = false
    if (moving) {
      moving = false
      manual = false
      flip = +!!s.page
      dirty = true
    }
    if (!trip)
      options.onDraft?.({
        view: s.view,
        selected: s.selected,
        target: s.target,
        sweep: s.sweep,
        decision: s.decision,
        review: s.review,
        note: s.note,
      })
    loupe.set(false)
    closing = true
    drag = null
    audio.stop()
    audio.foley(reduced ? 'land' : 'cover')
    bar.hidden = true
    signal.hidden = true
    options.onDismiss?.()
    wake()
  }
  function backOne() {
    if (stamped) return
    if (loupe.held) {
      magnifier(false)
      return
    }
    if (manual) {
      drag = null
      manual = false
      direction *= -1
      wake()
      return
    }
    if (s.page === 3 && (drag || report.selected || report.reviewing)) {
      audio.stop()
      releaseTurn()
      report.refresh()
      audio.foley('place')
      dirty = true
      wake()
      return
    }
    if (!s.page && (drag || s.selected)) {
      s.mark = null
      const first = !drag && s.target ? s.selected : ''
      drag = null
      auto = 0
      s.cancel()
      s.selected = first
      if (first) s.view = first
      audio.stop()
      audio.foley('snap')
      pageFocus = 0
      dirty = true
      wake()
    } else if (s.retract) pick('keep')
    else if (s.page) turn(0)
    else close()
  }
  function down(e) {
    if (inspecting || e.button !== 0 || angle < 1 || moving || closing || stamped) return
    if (loupe.held) {
      magnifier(false)
      return
    }
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    const id = cast(e)
    cue(id)
    const grip = id === 'sequence' || id === 'time' + s.decision
    if (grip || id === 'sweep' || cards[id] || s.page === 3) audio.stop()
    drag = { id, x: e.clientX, y: e.clientY, moved: false, grip, fromX: point.x }
    if (grip) {
      s.note = ''
      canvas.style.cursor = 'grabbing'
    }
    if (id === 'sweep') {
      auto = 0
      canvas.style.cursor = 'grabbing'
    }
    if (s.page === 3 && !report.reviewing) {
      const item = report.card(id)
      if (item) {
        paintDrag(floating, img, report.cards[item], item)
        carried.material.map.needsUpdate = true
        drag.item = item
      }
    }
  }
  function move(e) {
    if (loupe.held) {
      cast(e)
      wake()
      return
    }
    if (manual) {
      flip = clamp(
        (direction === 1 ? 0 : 1) + (drag.x - e.clientX) / Math.min(innerHeight * 1.07, innerWidth * 0.74),
        0.001,
        0.999,
      )
      wake()
      return
    }
    if (inspecting || angle < 1 || moving || closing || stamped) return
    const id = cast(e)
    if (drag) {
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) {
        drag.moved = true
        if (drag.item || cards[drag.id] || drag.grip) audio.foley('lift')
        else if (drag.id === 'sweep') audio.foley('rustle')
      }
      if (drag.item && drag.moved) {
        if (!carried.visible) dirty = true
        carried.position.copy(point)
        carried.position.z = 23
        carried.visible = true
        if (narrow && e.clientX > innerWidth * 0.87) pageFocus = 1
        if (narrow && e.clientX < innerWidth * 0.13) pageFocus = 0
        cue(id.startsWith('slot:') ? id : '')
        canvas.style.cursor = 'grabbing'
        return
      }
      if (drag.grip && drag.moved) {
        cue(id === 'time0' || id === 'time1' ? id : '')
        canvas.style.cursor = 'grabbing'
        wake()
        return
      }
      if (drag.id.startsWith('quote') && drag.moved) {
        const idx = +drag.id.at(-1),
          edge = [174, 211, 446][idx]
        const x = clamp(drag.fromX, 54, edge)
        s.mark = { idx, x, delta: clamp(point.x, 54, edge) - x }
        dirty = true
        wake()
        return
      }
      if (drag.id === 'corner' && drag.moved) {
        turn(s.page ? 0 : 1, true)
        canvas.style.cursor = 'grabbing'
        return
      }
      if (drag.id === 'sweep' && drag.moved) {
        s.sweep = clamp(Math.atan2(Math.max(0, point.y + 11), Math.max(0.01, point.x - 186)) / (Math.PI / 2))
        s.note = ''
        dirty = true
        wake()
        return
      }
    }
    if (zoom > 1 && !narrow && !drag && (e.clientX < innerWidth * 0.055 || e.clientX > innerWidth * 0.945))
      aim = (e.clientX < innerWidth * 0.5 ? -1 : 1) * 195
    cue(id)
  }
  function releaseTurn() {
    if (carried?.visible) {
      carried.visible = false
      canvas.style.cursor = 'default'
      dirty = true
    }
    if (s.mark) {
      s.mark = null
      dirty = true
    }
    if (manual) {
      if (direction > 0 ? flip < 0.22 : flip > 0.78) direction *= -1
      manual = false
      canvas.style.cursor = 'default'
    }
    drag = null
    wake()
  }
  function up(e) {
    if (e.button !== 0 || !drag) return
    if (manual) {
      releaseTurn()
      return
    }
    const { id, moved, grip, item } = drag,
      dest = cast(e)
    drag = null
    if (item && moved) {
      carried.visible = false
      canvas.style.cursor = 'default'
      const to = id.startsWith('slot:') && point.x < 0 ? 'remove' : dest
      const placed = report.move(id, to)
      audio.foley(placed ? 'place' : 'snap')
      dirty = true
      wake()
      return
    }
    if (grip && moved) {
      canvas.style.cursor = 'grab'
      if (dest === 'time0' || dest === 'time1') pick(dest)
      else audio.foley('snap')
      dirty = true
      wake()
      return
    }
    if (s.mark) {
      const draw = Math.abs(s.mark.delta) > 14
      s.mark = null
      dirty = true
      wake()
      if (draw || id === dest) pick(id)
      return
    }
    if (moved && cards[id]) {
      if (s.identifying && cards[dest] && id !== dest) {
        s.cancel()
        s.selected = s.view = id
        return pick(dest)
      }
      if (s.needsStatement(id)) return goto(id)
      if (s.missing(id)) return inspect(id)
      if (s.needsStatement(dest)) return goto(dest)
      if (s.missing(dest)) return inspect(dest)
      s.cancel()
      s.view = id
      if (id !== dest && cards[dest]) {
        s.selected = id
        pick(dest)
      } else {
        audio.foley('snap')
        dirty = true
        wake()
      }
    } else if (moved && id === 'sweep') {
      canvas.style.cursor = 'grab'
      if (s.sweep > 0.81) {
        s.sweep = 1
        audio.foley('pin')
      }
      dirty = true
      wake()
    } else if (id === dest) pick(id)
  }
  function key(e) {
    if (inspecting || closed) return
    e.stopImmediatePropagation()
    if (e.ctrlKey || e.altKey || e.metaKey) return
    e.preventDefault()
    if (e.repeat || closing || stamped) return
    const k = e.code
    if (k === 'KeyH') return options.remind?.(s.page === 3)
    if (k === 'KeyN') return close()
    if (s.page === 3 && (k === 'Delete' || k === 'Backspace') && report.selected) return pick('remove')
    if (k === 'KeyV') return toReport()
    if (k === 'Escape') return backOne()
    if (angle < 1 || moving) return
    if (k === 'ArrowRight' || k === 'ArrowLeft') {
      const right = k === 'ArrowRight'
      if (narrow && ((pageFocus === 0 && right) || (pageFocus === 1 && !right))) {
        pageFocus = +right
        dirty = true
        wake()
      } else turn(s.page + (right ? 1 : -1))
      return
    }
    if (k === 'ShiftLeft' || k === 'ShiftRight') {
      magnifier(true)
      return
    }
    if (loupe.held && k === 'Tab') magnifier(false)
    else if (loupe.held) return
    if (k === 'KeyI' && s.seen) return interview()
    if (k === 'KeyT' && s.heard) return turn(s.page === 2 ? 0 : 2)
    if (k === 'KeyZ') return magnify()
    if (k === 'Backspace') return backOne()
    if (k === 'Tab') {
      const i = keyboard ? controls.indexOf(keyboard) : e.shiftKey ? 0 : -1
      keyboard = controls[(i + (e.shiftKey ? -1 : 1) + controls.length) % controls.length] || ''
      if (narrow) pageFocus = actionRects.find((a) => a.id === keyboard)?.side || 0
      dirty = true
      wake()
      return
    }
    if (k === 'Space' || k === 'Enter') {
      const id = keyboard || hover
      keyboard = ''
      if (id) pick(id)
      return
    }
    if (!trip && !s.page && k.startsWith('Digit') && s.available[+k.at(-1) - 1]) {
      const id = s.available[+k.at(-1) - 1]
      keyboard = id
      pick(id)
    }
  }
  function magnify() {
    if (narrow) pageFocus = 1 - pageFocus
    else {
      zoom = zoom === 1 ? 1.24 : 1
      aim = zoom > 1 ? (s.target ? 223 : -218) : 0
    }
    dirty = true
    wake()
  }
  function listen(el, event, f, opts = {}) {
    el.addEventListener(event, f, { ...opts, signal: events.signal })
  }
  const events = new AbortController()
  listen(canvas, 'pointerdown', down)
  listen(canvas, 'pointermove', move)
  listen(canvas, 'pointerup', up)
  listen(canvas, 'pointercancel', releaseTurn)
  bindBack(canvas.getRootNode(), () => {
    if (!inspecting && !closing) backOne()
  }, events.signal)
  listen(
    canvas,
    'wheel',
    (e) => {
      if (inspecting) return
      e.preventDefault()
      if (closing || moving) return
      if (loupe.held) {
        loupe.zoom(e.deltaY)
        wake()
        return
      }
      if (s.rule?.result === 'a' && cast(e) === 'sweep') {
        auto = 0
        s.sweep = clamp(s.sweep - e.deltaY * 0.0026)
        s.note = ''
        dirty = true
      } else if (!narrow) {
        zoom = clamp(zoom - e.deltaY * 0.001, 1, 1.28)
        aim = zoom === 1 ? 0 : clamp((e.clientX / innerWidth - 0.5) * 490, -236, 236)
      }
      wake()
    },
    { passive: false },
  )
  listen(window, 'keydown', key, { capture: true })
  listen(window, 'resize', resize)
  listen(window, 'blur', () => {
    releaseTurn()
    if (loupe.held) magnifier(false)
  })
  listen(
    window,
    'keyup',
    (e) => {
      if (e.key === 'Shift' && loupe.held) magnifier(false)
    },
    { capture: true },
  )
  function bindTools() {
    frame.link(
      close,
      magnify,
      () => turn(s.page ? 0 : 1),
      backOne,
      () => magnifier(!loupe.held),
      options.study ? () => interview() : null,
      () => turn(2),
    )
  }
  bindTools()
  function release() {
    events.abort()
    cancelAnimationFrame(raf)
    raf = 0
    loupe.dispose()
    sheets.forEach(({map}) => map.dispose())
    dispose()
    r.dispose()
    r.forceContextLoss()
    audio.dispose()
  }
  function resume(next) {
    Object.assign(options, next)
    trip = next.travel
    report = next.report
    s.lesson = next.lesson
    s.seen = next.seen
    s.heard = next.heard
    s.traced = next.traced
    for (const { tab } of Object.values(tabs)) tab.visible = !trip
    bindTools()
    report?.refresh()
    stamped = null
    if (!s.selected) {
      if (next.latest) s.view = next.latest
      else if (s.missing(s.view)) s.view = ['G', 'D', 'M', 'B'].find((id) => !s.missing(id)) || 'G'
    }
    s.muted = options.muted
    audio.mute(s.muted)
    closed = closing = land = saved = manual = moving = false
    t = angle = flip = last = auto = focus = aim = raf = 0
    s.page = 0
    s.mark = null
    s.retract = false
    scale = zoom = 1
    hover = keyboard = willRead = ''
    lastEvent = null
    flick = dropAt = -1
    settle = -1
    frame.revive()
    resize()
    return api
  }
  function retainBook() {
    options.cache.rest = { release, resume, shared, travel: !!trip, lost: () => r.getContext().isContextLost() }
  }
  function disposeBook(retain = false) {
    if (closed) return
    closed = true
    cancelAnimationFrame(raf)
    raf = 0
    if (retain && options.cache) {
      retainBook()
    } else release()
    frame.remove()
    if (willRead) trip.read(willRead)
    else options.onClose?.()
  }
  function wake() {
    if (!raf && !closed) raf = requestAnimationFrame(tick)
  }
  function prepareSpreads() {
    const pending = [2, 3, ...(s.heard ? [4, 5] : []), ...(report ? [6, 7] : [])]
    function prepare() {
      if (closed || trip || closing || inspecting) return
      if (!moving && !drag && !auto && !stamped) {
        const slot = pending.shift()
        const page = Math.floor(slot / 2)
        if (s.page !== page) r.initTexture(leaf(page, slot % 2).map)
      }
      if (pending.length) requestAnimationFrame(prepare)
    }
    requestAnimationFrame(prepare)
  }
  function tick(ts) {
    raf = 0
    if (inspecting) return
    const dt = last ? clamp((ts - last) * 0.001, 0.001, 0.05) : 0.016
    t += dt
    last = ts
    if (closing && angle <= 0) return disposeBook(true)
    const prior = angle
    if (closing) angle = Math.max(0, angle - dt / (reduced ? 0.13 : 0.32))
    else angle = options.instant ? 1 : Math.min(1, angle + dt / (reduced ? 0.1 : 0.52))
    if (!saved && angle > 0) {
      if (!closing && !options.instant) audio.foley('open')
      saved = true
    }
    if (!closing && !options.instant && !reduced) {
      const current = Math.floor((angle - 0.3) / 0.033)
      if (current >= 0 && current < 13 && flick !== current) {
        audio.foley('leaf' + current)
        flick = current
      }
      if (angle > 0.91 && !land) {
        audio.foley('land')
        land = true
      }
    }
    if (moving) {
      if (!manual) flip = clamp(flip + (direction * dt) / (reduced ? 0.13 : 0.4))
      const next = flip >= 0.5 ? hi : lo
      if (next !== s.page) {
        s.page = next
        dirty = true
      }
      if (!manual && (flip === 0 || flip === 1)) {
        moving = false
        if (!closing) audio.foley('place')
        dirty = true
      }
    }
    if (auto) {
      const u = clamp((t - auto) / 0.78)
      s.sweep = u * u * (3 - 2 * u)
      dirty = true
      if (u === 1) {
        auto = 0
        audio.foley('pin')
      }
    }
    if (stamped && !closing) {
      if (t - stamped >= 0.8) close()
      else {
        if (t - stamped < 0.4) dirty = true
        wake()
      }
    }
    if (dirty) redraw()
    instruments()
    const changing = place(dt)
    const dest = narrow && angle === 1 ? (pageFocus ? 252 : -252) : aim
    const mag =
      narrow && angle === 1
        ? Math.min(2.18, Math.max(1.17, 1258 / Math.max(577, (innerWidth / innerHeight) * 795)))
        : zoom
    scale += (mag - scale) * (1 - Math.exp(-dt * 10))
    focus += (dest - focus) * (1 - Math.exp(-dt * 10))
    const adjusting = Math.abs(focus - dest) > 0.22 || Math.abs(scale - mag) > 0.001
    if (!adjusting) {
      focus = dest
      scale = mag
    }
    pose(angle, flip, innerWidth / innerHeight, focus, scale)
    const optical = loupe.draw(dt, uv, reduced)
    r.render(scene, camera)
    let next = ''
    if (angle === 1 && !closing && !moving && !inspecting) {
      if (s.identifying && !s.page) {
        if (!s.selected) next = s.view === 'G' ? 'pick' : 'G'
        else if (!s.target) next = s.selected === 'G' ? 'M' : 'G'
        else next = s.rule ? 'confirm' : 'retry'
      } else if (s.lesson?.guided && s.lesson.owner && s.page === 1) next = 'callM'
    }
    frame.guide(next ? api.project(next) : null, !!cards[next])
    if (!drawn) {
      frame.ready()
      drawn = true
    }
    if (angle === 1 && prior !== 1) {
      if (!trip) prepareSpreads()
      frame.show()
      frame.status(trip ? null : s, narrow, pageFocus)
    }
    if (closing) frame.fade(angle)
    if (angle < 1 || optical || closing || changing || (moving && !manual) || auto || adjusting) wake()
  }
  resize()
  const api = {
    async prepare() {
      try {
        fitDisplay()
        redraw()
        pose(0.34, 0.4, innerWidth / innerHeight)
        await r.compileAsync(scene, camera)
        r.render(scene, camera)
        pose(1, 0, innerWidth / innerHeight)
        r.render(scene, camera)
        frame.ready()
        retainBook()
      } catch (error) {
        release()
        throw error
      }
    },
    close,
    dispose: () => disposeBook(),
    get stats() {
      const names = new Set()
      scene.traverse((o) => {
        if (o.material) names.add(o.material)
      })
      return {
        calls: r.info.render.calls,
        triangles: r.info.render.triangles,
        geometries: r.info.memory.geometries,
        textures: r.info.memory.textures,
        materials: names.size,
        dpr: r.getPixelRatio(),
      }
    },
    get state() {
      return {
        ...s,
        angle,
        flip,
        hover,
        closed,
        moving,
        report: report?.snapshot(),
        reviewing: report?.reviewing,
        error: report?.error,
      }
    },
    get inspecting() {
      return inspecting
    },
    get busy() {
      return !!raf
    },
    sample(n, q = 0, rig) {
      if (rig) tools.locate(...rig)
      bar.hidden = n !== 1
      signal.hidden = n !== 1
      pose(n, q, innerWidth / innerHeight)
      r.render(scene, camera)
      return r.info.render.calls
    },
    project(id) {
      const q = cards[id] || tabs[id]?.tab,
        a = actionRects.find((e) => e.id === id)
      if ((!q && !a) || (cards[id] && !s.available.includes(id))) return null
      const v = q
        ? q.getWorldPosition(new V())
        : new V(a.x + a.w / 2 - (a.side ? 0 : W), H / 2 - a.y - a.h / 2, 9).applyMatrix4(
            (a.side ? back : front).matrixWorld,
          )
      v.project(camera)
      return [((1 + v.x) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2]
    },
  }
  return api
}
