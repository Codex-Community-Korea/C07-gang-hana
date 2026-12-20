import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { foundry, relight } from './metal'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { paint, tex, paper, bindery, line, text, ellipse, grain, fit, rng, wash } from './materials.js'

const pi = Math.PI,
  V = T.Vector3,
  S = T.MathUtils.smoothstep
const ease = (t) => S(t, 0, 1)
export const W = 508,
  H = 620
const surface = (d, y) =>
  4 + 10 * Math.sin((pi * d) / W) - 5 * Math.exp(-d / 21) + 0.45 * Math.cos(d * 0.023 + y * 0.024)
function add(p, o, x = 0, y = 0, z = 0) {
  p.add(o)
  o.position.set(x, y, z)
  return o
}
export function group(p, ...pos) {
  return add(p, new T.Group(), ...pos)
}
export function mesh(p, g, m, ...pos) {
  const o = add(p, new T.Mesh(g, m), ...pos)
  o.castShadow = o.receiveShadow = true
  return o
}
export function mat(color, roughness = 0.82, metalness = 0, args = {}) {
  return new T.MeshStandardMaterial({ color, roughness, metalness, ...args })
}
export function box(p, w, h, d, m, x, y, z, r = 0) {
  return mesh(p, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
}
export function plane(p, w, h, m, ...pos) {
  return mesh(p, new T.PlaneGeometry(w, h), m, ...pos)
}
function disc(p, r, depth, m, x, y, z, r2 = r) {
  const o = mesh(p, new T.CylinderGeometry(r, r2, depth, 48), m, x, y, z)
  o.rotation.x = pi / 2
  return o
}
function ball(p, r, m, x, y, z, s = 1) {
  const o = mesh(p, new T.SphereGeometry(r, 24, 16), m, x, y, z)
  o.scale.z = s
  return o
}
function ring(p, r, d, m, x, y, z) {
  return mesh(p, new T.TorusGeometry(r, d, 10, 60), m, x, y, z)
}
function path(p, pts, d, m) {
  const curve = new T.CatmullRomCurve3(pts.map((t) => new V(...t)))
  return mesh(p, new T.TubeGeometry(curve, Math.max(22, pts.length * 6), d, 8), m)
}
function sheet(p, w, h, m, n = 60, b = 14) {
  const o = mesh(p, new T.PlaneGeometry(w, h, n, b), m)
  const g = o.geometry,
    pos = g.attributes.position,
    uv = g.attributes.uv
  o.frustumCulled = false
  o.bend = (fn) => {
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      pos.setXYZ(i, ...fn(u, v))
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
    g.boundingSphere = null
  }
  return o
}
function ribbon(p, red, gold) {
  const m = group(p, 0, -260, -5)
  const cord = sheet(m, 24, 100, red, 12, 24)
  cord.bend((u, v) => [
    (u - 0.5) * 24 + 4 * Math.sin(v * 5),
    -107 * (1 - v) + (1 - Math.abs(u - 0.5) * 2) * 10 * (1 - v) ** 9,
    2 * Math.cos(v * 8) - 12 * (1 - v) ** 4,
  ])
  for (const x of [-9, 9])
    path(
      m,
      Array.from({ length: 22 }, (_, i) => {
        const v = i / 21
        return [x + 4 * Math.sin(v * 5), -105 * (1 - v), 0.2 + 2 * Math.cos(v * 8) - 12 * (1 - v) ** 4]
      }),
      0.43,
      gold,
    )
}
function makeDeck(parent, left, art, materials) {
  const { img, leather, brass, antique, red, fibre } = materials
  const side = left ? -1 : 1,
    board = group(parent)
  const layer = group(board, side * 264, 0, -28)
  box(layer, 540, 660, 12, leather, 0, 0, 0, 6)
  const p = paint(536, 656)
  bindery(p, img, 536, 656, left)
  const rough = tex(img.leatherR)
  rough.colorSpace = T.NoColorSpace
  const cover = mat('#ffdbc1', 0.85, 0.078, {
    map: tex(p),
    roughnessMap: rough,
    normalMap: leather.normalMap,
    normalScale: new T.Vector2(0.35, 0.35),
  })
  cover.userData.tooled = true
  const face = plane(layer, 536, 656, cover, 0, 0, -6.12)
  face.rotation.y = pi
  const inner = paint(536, 656)
  bindery(inner, img, 536, 656, false)
  plane(
    layer,
    536,
    656,
    mat('#c8905e', 0.8, 0.08, { map: tex(inner), normalMap: leather.normalMap }),
    0,
    0,
    6.1,
  )

  const metal = materials.fitPart
  metal('lining', layer, 0, 0, 6.28, 0, 1, left)
  if (left) metal('cover', layer, 0, 0, -6.29).rotation.y = pi
  batch(layer)
  const rand = rng(left ? 4 : 11),
    p0 = paint(500, 56, 2)
  p0.fillStyle = '#c69f6b'
  p0.fillRect(0, 0, 500, 56)
  for (let i = 0; i < 80; i++) {
    const y = i * 0.7
    line(p0, 0, y, 500, y + rand() * 0.7, rand() > 0.5 ? '#ffeac37b' : '#3116087e', rand() * 0.9)
  }
  const edge = mat('#efdeb9', 0.92, 0, { map: tex(p0) })
  const stock = mat('#e6ca97', 0.96, 0, { normalMap: fibre, normalScale: new T.Vector2(0.26, 0.26) })
  for (let i = 0; i < 11; i++) {
    const extent = 518 - 0.63 * i + (rand() - 0.52) * 3.3,
      h = 637 - 1.12 * i + rand() * 3
    const top = box(
      board,
      extent,
      h,
      2.06,
      i % 2 ? edge : stock,
      side * extent * 0.5,
      rand() * 2 - 1,
      -21 + i * 1.904,
      0.78,
    )
    top.rotation.z = 0.0048 * (rand() - 0.5)
  }
  for (let i = 0; i < 6; i++) {
    const half = sheet(board, 510, 621, stock, 34, 8)
    const drift = rand(),
      top = rand() * 2
    half.bend((u, v) => {
      const d = (left ? 1 - u : u) * (516.5 - 1.14 * i + drift * 0.86),
        y = (v - 0.5) * (632 - 1.67 * i + top)
      const w = surface(d, y) * (0.39 + 0.107 * i) - 3.65 + i * 0.55
      return [d * side + 0.37 * drift * Math.cos(y * 0.1), y, w]
    })
  }
  const page = sheet(
    board,
    W,
    H,
    mat(0xffffff, 0.92, 0, {
      map: tex(art),
      normalMap: fibre,
      normalScale: new T.Vector2(0.34, 0.34),
      side: T.DoubleSide,
    }),
  )
  page.bend((u, v) => {
    let d = (left ? 1 - u : u) * W,
      y = (v - 0.5) * H
    const corner = Math.max(0, Math.abs(y) - 302) * Math.max(0, d - 499)
    return [side * (d - 0.04 * corner), y - Math.sign(y) * corner * 0.038, surface(d, y) + 1]
  })
  page.castShadow = false
  board.redraw = () => {
    page.material.map.needsUpdate = true
  }
  board.face = page
  board.cover = layer
  return board
}
function turning(parent) {
  const a = paint(W, H, 2),
    b = paint(W, H, 2)
  const front = sheet(parent, W, H, mat('#fffdf5', 0.91, 0, { map: tex(a) }), 60, 20)
  const back = sheet(parent, W, H, mat('#fffdf5', 0.91, 0, { map: tex(b), side: T.BackSide }), 60, 20)
  const uv = back.geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i))
  const use = (p, q) => {
    a.drawImage(p, 0, 0, W, H)
    b.drawImage(q, 0, 0, W, H)
    front.material.map.needsUpdate = back.material.map.needsUpdate = true
  }
  return {
    use,
    bind(first, second) {
      front.material.map = first
      back.material.map = second
    },
    draw(t) {
      front.visible = back.visible = t > 0 && t < 1
      if (!front.visible) return
      const v = ease(t),
        swing = Math.sin(v * pi)
      let x, z
      front.bend((u, k) => {
        if (!u) {
          x = 0
          z = 1.7
        } else {
          const a = pi * v + swing * (1.26 * (0.601 - u) + 0.29 * (0.5 - k))
          x += (Math.cos(a) * W) / 60
          z += (Math.sin(a) * W) / 60
        }
        const y = (k - 0.5) * H + 15 * u ** 3 * swing
        const stack = 3 + 21 * v ** 2 * (1 - Math.exp(-u * 24))
        const base = surface(W * u, y) + stack
        return [x, y, z + base * (1 - swing) + 12 * u * swing]
      })
      const g = back.geometry,
        src = front.geometry
      for (const key of ['position', 'normal']) {
        g.attributes[key].copyArray(src.attributes[key].array)
        g.attributes[key].needsUpdate = true
      }
    },
  }
}
export function pin(p, brass, ruby, x, y, z) {
  const q = group(p, x, y, z)
  disc(q, 2, 7, brass, 0, 0, 2)
  disc(q, 6, 2, brass, 0, 0, 4, 5)
  ring(q, 5.7, 0.88, brass, 0, 0, 5)
  ball(q, 5.52, ruby, 0, 0, 5.1, 0.74)
  return q
}
export function createCard(p, w, h, c, brass, color, tilt = 0) {
  const q = group(p),
    m = mat('#fff9f2', 0.87, 0, { map: tex(c), side: T.DoubleSide })
  q.rotation.z = tilt
  const skin = sheet(q, w, h, m, 18, 10)
  const back = sheet(q, w, h, mat('#b59870', 0.92, 0, { side: T.DoubleSide }), 18, 10)
  for (const [i, o] of [skin, back].entries())
    o.bend((u, v) => {
      const x = (u - 0.5) * w,
        y = (v - 0.5) * h
      const curl = (1 - v) ** 4 * (u ** 4 * 4.2 + (1 - u) ** 6 * 2.4) + 2 * u ** 3 * v ** 3
      return [x, y, curl + 0.8 * Math.sin(3 * u + v) - i * 0.68]
    })
  q.tack = pin(q, brass, color, 0, h / 2 - 11, 1)
  q.front = skin
  q.bind = (x, y, tx, ty) => {
    const f = (lx, ly) =>
      surface(-(x + lx * Math.cos(tilt) - ly * Math.sin(tilt)), y + lx * Math.sin(tilt) + ly * Math.cos(tilt)) +
      1
    for (const o of [skin, back]) {
      const a = o.geometry.attributes.position
      for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) + f(a.getX(i), a.getY(i)) - 14)
      a.needsUpdate = true
      o.geometry.computeVertexNormals()
    }
    q.tack.position.set(tx, ty, f(tx, ty) - 12.4)
    const shadow = paint(w + 40, h + 40, 1.4)
    for (const [b, d, ink] of [
      [15, 7, '#1a0e08ac'],
      [4, 2, '#18080398'],
    ]) {
      shadow.shadowColor = ink
      shadow.shadowBlur = b
      shadow.shadowOffsetX = d * 0.5
      shadow.shadowOffsetY = d
      shadow.fillStyle = '#241202'
      shadow.fillRect(20, 20, w, h)
    }
    const shadowMaterial = new T.MeshBasicMaterial({
      map: tex(shadow),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
    const ambient = sheet(q, w + 40, h + 40, shadowMaterial, 26, 19)
    ambient.bend((u, v) => {
      const lx = (u - 0.5) * (w + 40),
        ly = (v - 0.5) * (h + 40)
      return [lx, ly, f(lx, ly) - 13.63]
    })
    ambient.castShadow = ambient.receiveShadow = false
    q.shadow = ambient
  }
  return q
}
export function thread(parent, material) {
  const o = mesh(parent, new T.BufferGeometry(), material)
  o.frustumCulled = false
  const indices = [],
    n = 36,
    k = 7,
    pos = new T.BufferAttribute(new Float32Array((n + 1) * k * 3), 3)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k; j++) {
      const a = i * k + j,
        b = i * k + ((j + 1) % k)
      indices.push(a, b, a + k, b, b + k, a + k)
    }
  const g = o.geometry
  g.setIndex(indices)
  g.setAttribute('position', pos)
  o.stretch = (a, b, wave = 0, slack = 1) => {
    const d = b.clone().sub(a),
      l = d.length() || 1,
      dx = d.x / l,
      dy = d.y / l
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        t = Math.sin(pi * u),
        f = wave * t * Math.sin(u * 2 * pi),
        s = t * Math.min(l * 0.06, 16) * slack
      for (let j = 0; j < k; j++) {
        const r = (j * 2 * pi) / k + u * 23,
          x = Math.cos(r) * 1.13
        pos.setXYZ(
          i * k + j,
          a.x + d.x * u - dy * (x + f),
          a.y + d.y * u + dx * (x + f) - s,
          a.z + d.z * u + Math.sin(r) * 1.13 + 2 * t,
        )
      }
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
  }
  return o
}
function shadowMat(w, h, blur, opacity, form = 'rect') {
  const pad = blur * 2,
    c = paint(w + pad * 2, h + pad * 2, 1)
  c.shadowBlur = blur
  c.shadowColor = '#000'
  c.fillStyle = '#090303'
  if (form === 'oval') {
    c.beginPath()
    c.ellipse(pad + w * 0.5, pad + h * 0.5, w * 0.5, h * 0.5, 0, 0, Math.PI * 2)
    c.fill()
  } else c.fillRect(pad, pad, w, h)
  return new T.MeshBasicMaterial({ map: tex(c), transparent: true, opacity, depthWrite: false })
}
export function contactShadow(p, x, y, z, w, h, blur, opacity, form) {
  const o = plane(p, w + 4 * blur, h + 4 * blur, shadowMat(w, h, blur, opacity, form), x, y, z)
  o.castShadow = o.receiveShadow = false
  return o
}
function desk(parent, materials) {
  const { img, leather, brass, antique, red, fitPart } = materials
  const wn = tex(img.woodN)
  wn.colorSpace = T.NoColorSpace
  const wood = mat('#795137', 0.55, 0, {
    map: tex(img.wood),
    normalMap: wn,
    normalScale: new T.Vector2(0.78, 0.78),
  })
  const desk = plane(parent, 3600, 2550, wood, 0, 0, -73)
  desk.rotation.z = 0.12
  const pad = group(parent, -69, 6, -63)
  pad.rotation.z = -0.021
  const cover = paint(1650, 896, 1.3)
  bindery(cover, img, 1650, 896, false)
  const padM = mat('#688280', 0.61, 0.03, {
    map: tex(cover),
    normalMap: leather.normalMap,
    normalScale: new T.Vector2(0.76, 0.76),
  })
  box(pad, 1658, 902, 11, leather, 0, 0, -3, 5)
  plane(pad, 1650, 896, padM, 0, 0, 3)
  const pen = fitPart('nib', parent, 624, -141, -36, -0.096, 1.06)
  contactShadow(parent, 628, -110, -57, 26, 406, 14, 0.93, 'oval').rotation.z = pen.rotation.z
  const foot = contactShadow(parent, -667, 205, -58, 259, 258, 30, 0.93, 'oval')
  contactShadow(parent, -670, -100, -57, 344, 214, 12, 0.77).rotation.z = 0.33
  const roundShadow = contactShadow(parent, 641, 191, -47, 164, 165, 17, 0.43, 'oval')
  const handleShadow = contactShadow(parent, 747, 63, -45, 38, 181, 17, 0.82, 'oval')
  handleShadow.rotation.z = 0.71
  contactShadow(parent, -603, 76, -55, 270, 178, 16, 0.8).rotation.z = -0.24
  const lampRig = new T.Group()
  fitPart('lamp', lampRig, 0, 0, 0, -0.2, 0.919)
  const shade = fitPart('shade', lampRig, 0, 0, 0, -0.22, 0.919)

  shade.traverse((o) => {
    o.castShadow = false
  })
  for (const o of shade.children) {
    const g = o.geometry,
      a = g.attributes.position
    for (let i = 0; i < a.count; i++) {
      const lean = ease((a.getZ(i) - 303) / 101)
      a.setX(i, a.getX(i) + (a.getY(i) < -10 && a.getX(i) > 90 ? 72 : 72 * lean))
    }
    g.computeVertexNormals()
  }
  function locate(x = -701, y = 292, scale = 1.03, tilt = 0.098) {
    lampRig.position.set(x, y, -57)
    lampRig.scale.setScalar(scale)
    foot.position.set(x, y, -58)
    foot.scale.setScalar(scale)
    shade.rotation.z = tilt - 0.22
  }
  locate()
  const glassTool = fitPart('lens', parent, 655, 210, -24, 0.71, 1.07)
  glassTool.traverse((o) => {
    o.castShadow = false
  })
  const notes = group(parent, 832, 210, -52)
  notes.rotation.z = 0.27
  const parcel = paint(564, 351)
  paper(parcel, img, 564, 351, 2, true)
  text(parcel, 'Correspondence', 97, 64, 46, '#301d12', 'left', 'Scriptorium')
  for (let j = 0; j < 7; j++) {
    line(parcel, 30, 93 + 31 * j, 476, 93 + 31 * j, '#472a1355', 0.6)
    text(
      parcel,
      [
        'Have you ever seen a man more afraid of a sound',
        'than of the deed which made it? I shall wait by',
        'the drawing room, if it pleases you. Come alone.',
        'The fire has gone out, and it is bitterly cold.',
        'You will find my card on the mantelpiece.',
        'Yours in haste,',
        '                       E. Hawthorne',
      ][j],
      30,
      91 + 31 * j,
      24,
      '#29180b',
      'left',
      'Scriptorium',
    )
  }
  for (let j = 0; j < 6; j++)
    wash(parcel, 60 + Math.sin(j * 12.4) * 36, 205 + 33 * Math.cos(j * 6.1), 10 + j, '#2f1d12cc')
  plane(notes, 520, 305, mat('#af9476', 0.92, 0, { map: tex(parcel) }))
  const lens = paint(164, 164, 3)
  lens.save()
  lens.translate(82, 82)
  lens.scale(1.19, 1.19)
  lens.translate(177, 0)
  lens.rotate(-0.27)
  lens.drawImage(parcel.canvas, -260, -152.5, 520, 305)
  lens.restore()
  const gla = lens.createRadialGradient(82, 82, 15, 82, 82, 83)
  gla.addColorStop(0, '#7a994c00')
  gla.addColorStop(0.77, '#321c0930')
  gla.addColorStop(0.937, '#150f067d')
  gla.addColorStop(1, '#f2c99099')
  lens.fillStyle = gla
  lens.fillRect(0, 0, 164, 164)
  lens.globalCompositeOperation = 'screen'
  for (let j = 0; j < 4; j++) {
    const q = -0.21 + j * 0.12
    lens.strokeStyle = 'rgba(255,243,210,' + (0.24 - j * 0.022) + ')'
    lens.lineWidth = 4
    lens.beginPath()
    lens.ellipse(82, 82, 68, 69, 0.86, -2 + q, -1.89 + q)
    lens.stroke()
  }
  const magnified = mesh(
    parent,
    new T.CircleGeometry(80, 88),
    mat('#b8a57b', 0.24, 0.26, { map: tex(lens) }),
    655,
    210,
    -40,
  )
  magnified.castShadow = false
  const mail = group(parent, -677, -105, -52)
  mail.rotation.z = 0.33
  const p = paint(338, 211)
  paper(p, img, 338, 211, 2, true)
  for (const s of [0, 338]) {
    line(p, s, 211, 163, 75, '#86563095', 1)
    line(p, s, 0, 169, 114, '#59351b42', 5)
    line(p, s, 1, 169, 114, '#825737', 1.2)
    line(p, s, 0, 169, 112, '#fff0d4', 1)
  }
  const folded = sheet(mail, 338, 211, mat('#b4916b', 0.94, 0, { map: tex(p) }), 18, 10)
  folded.bend((u, v) => [
    (u - 0.5) * 338,
    (v - 0.5) * 211,
    1 + u ** 5 * v ** 3 * 6 + 2 * Math.abs(2 * u - 1) ** 3,
  ])
  const wax = mat('#671b12', 0.31)
  const waxBody = disc(mail, 26, 5, wax, 0, -5, 4, 29)
  const a = waxBody.geometry.attributes.position
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i)
    const f = 1 + 0.05 * Math.sin(Math.atan2(x, z) * 7) + 0.034 * Math.sin(Math.atan2(x, z) * 11)
    a.setX(i, x * f)
    a.setZ(i, z * f)
  }
  ring(mail, 21, 2.4, wax, 0, -5, 6)
  for (let i = 0; i < 2; i++)
    path(
      mail,
      [
        [i ? 12 : -12, 4, 7],
        [0, -16, 7],
      ],
      1.7,
      wax,
    )
  for (let i = 0; i < 28; i++)
    ball(mail, 1, wax, 16 * Math.cos((i * pi) / 14), 16 * Math.sin((i * pi) / 14) - 5, 7, 0.92)
  const docket = group(parent, -196, 49, -54)
  docket.rotation.z = -0.23
  const card = paint(323, 453, 2)
  paper(card, img, 323, 453, 2, true)
  text(card, 'Vesper Rail', 159, 59, 47, '#1b332b', 'center', 'Scriptorium')
  text(card, 'PASSENGER SERVICE', 160, 79, 11, '#683922', 'center', 'Caslon', 2)
  for (const k of [8, 11]) {
    card.strokeStyle = '#5a4431'
    card.lineWidth = k === 8 ? 1.32 : 0.54
    card.strokeRect(k, k, 323 - 2 * k, 453 - 2 * k)
  }
  for (const k of [18, 21, 91, 94, 391, 395]) line(card, 20, k, 303, k, '#3f3022', 0.83)
  const rand = rng(81)
  card.save()
  card.beginPath()
  card.ellipse(161, 175, 124, 63, 0, 0, Math.PI * 2)
  card.clip()
  for (let k = 0; k < 5; k++) {
    let z = 137 + 25 * k
    for (let i = 13; i < 303; i += 1.24) {
      const y = z + 11 * Math.cos(i * 0.038 + k) + 8 * Math.sin(i * 0.081 + 2 * k) + 3 * rand()
      line(card, i, y, i - 8, y + 11 + rand() * 8, '#48321f', rand() * 0.6 + 0.3)
    }
  }
  card.restore()
  for (const k of [1, 0.973]) ellipse(card, 161, 175, 126 * k, 66 * k, '#513622', 1.43)
  text(card, 'Westbound', 161, 278, 24, '#432f21', 'center', 'Caslon', 1.1)
  const entries = ['Veyrholt', 'Thornweir', 'Morrowfen']
  for (let j = 0; j < 3; j++) {
    text(card, entries[j], 40, 310 + 29 * j, 16, '#45281a', 'left', 'Caslon')
    line(card, 37, 316 + 29 * j, 284, 316 + 29 * j, '#472e1d', 0.75)
  }
  text(card, 'Autumn   •   1894', 162, 424, 21, '#6f2d20', 'center', 'Scriptorium')
  const leaflet = sheet(docket, 323, 453, mat('#e3c394', 0.92, 0, { map: tex(card) }), 23, 18)
  leaflet.bend((u, v) => [(u - 0.5) * 323, (v - 0.5) * 453, 3 * (1 - u) ** 8 + 1.4 * Math.sin(u * 12 + v * 5)])
  contactShadow(parent, -196, 49, -58, 322, 453, 10, 0.74).rotation.z = docket.rotation.z
  const loose = group(parent, -615, 80, -49)
  loose.rotation.z = -0.24
  const print = paint(260, 170)
  paper(print, img, 260, 170, 3)
  fit(print, img.room, 9, 9, 242, 144)
  plane(loose, 260, 170, mat('#ba9066', 0.89, 0, { map: tex(print) }))
  fitPart('clasp', loose, 53, -73, 3, 0.16)
  fitPart('clasp', parent, -585, -253, -54, -0.69)
  fitPart('clasp', parent, -639, -303, -54, 0.81)
  return { desk, lampRig, locate, lens: glassTool, letter: magnified, contacts: [roundShadow, handleShadow] }
}
export function batch(p, skip = []) {
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert(),
    plan = new Map()
  p.traverse((o) => {
    if (
      o.isMesh &&
      o.castShadow &&
      !skip.includes(o) &&
      !o.bend &&
      !o.material.transparent &&
      !o.material.isMeshPhysicalMaterial
    ) {
      const list = plan.get(o.material) || []
      list.push(o)
      plan.set(o.material, list)
    }
  })
  for (const [m, items] of plan) {
    if (items.length < 2) continue
    const gs = []
    for (const o of items) {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
      if (!m.map && !m.normalMap) g.deleteAttribute('uv')
      gs.push(g)
    }
    if (!gs.every((g) => Object.keys(g.attributes).length === Object.keys(gs[0].attributes).length)) continue
    const united = mergeGeometries(gs)
    if (!united) continue
    for (const o of items) o.removeFromParent()
    mesh(p, united, m)
    gs.forEach((g) => g.dispose())
  }
}
function riffle(book, img) {
  const leaves = []
  const rand = rng(1894)
  for (let j = 0; j < 5; j++) {
    const p = paint(W, H, 1.35)
    paper(p, img, W, H, j, true)
    const a = ['Notes on the 14th', 'A private letter', 'Westbound', 'From the archive', 'An inventory'][j]
    text(p, a, 56, 87, 34, '#6a4434', 'left', 'Scriptorium')
    line(p, 51, 104, 449, 104, '#643f2757')
    const rows = [
      [
        'There is a mark inside the hinge.',
        'A grain of polished wood is still caught',
        'where the two halves meet.',
        'Have the joiner bring his smallest rule.',
        '',
        'Sketch of the lower panel',
        '   as seen from the hall.',
      ],
      [
        'My dear Hawthorne,',
        '',
        'I have kept the room just as it was,',
        'even the chair by the window.',
        'I fear that if I move it I shall forget',
        'how the light fell across his hands.',
        '',
        'Yours always,   A.',
      ],
      [
        'Things to bring on the journey',
        '',
        'One spare pair of cuffs.',
        'A bottle of ink, tightly corked.',
        'The small field glass, in its leather case.',
        'A clean page for each witness.',
        '',
        'Letters to leave with the porter.',
        'Return the book to V. before leaving.',
      ],
      [
        'I found this print among his papers.',
        'The frame has gone, but the backing',
        'still bears a fine line of gold.',
        '',
        'I shall take it with me.',
      ],
      [
        'Returned to the family',
        '',
        'A silver pencil, badly worn.',
        'One key, engraved with a star.',
        'Two letters tied with a length of silk.',
        'A single glove, left hand.',
        '',
        'Still missing',
        '',
        'The other glove.',
      ],
    ][j]
    for (let i = 0; i < 15; i++) {
      line(p, 51, 151 + i * 27, 449, 151 + i * 27, '#77451933', 0.69)
      if (rows[i]) text(p, rows[i], 58, 149 + i * 27, 18, '#644126aa', 'left', 'Scriptorium')
    }
    if (j === 0) {
      for (let i = 0; i < 3; i++) {
        p.strokeStyle = '#644126aa'
        p.lineWidth = 1
        p.strokeRect(112 + i * 6, 363 + i * 6, 252 - i * 12, 141 - i * 12)
      }
      for (let i = 0; i < 4; i++) ellipse(p, 142 + i * 65, 428, 22, 26, '#785a48', 1)
    }
    if (j % 2) {
      p.save()
      p.translate(318, 456)
      p.rotate(-0.087)
      fit(p, j === 1 ? img.room : img.D, -113, -77, 226, 149)
      p.restore()
    }
    leaves.push(mat('#faf1d6', 0.9, 0, { map: tex(p), side: T.DoubleSide }))
  }
  leaves.forEach((m) => {
    m.userData.print = true
  })
  const n = 13,
    sheets = Array.from({ length: n }, (_, i) => {
      const skin = sheet(book, W, H, leaves[i % leaves.length], 40, 12)
      skin.userData = {
        delay: i * 0.033 + rand() * 0.012 + 0.014 * Math.sin(i * 1.14),
        twist: (rand() - 0.42) * 0.362,
        bow: 0.79 + rand() * 0.56,
      }
      return skin
    })
  return (progress) => {
    for (const [i, o] of sheets.entries()) {
      const { delay, twist, bow } = o.userData
      const t = ease((progress - 0.076 - delay) / 0.396)
      o.visible = t > 0 && t < 1
      if (!o.visible) continue
      const f = Math.sin(pi * t)
      const flutter = Math.sin(22 * t + delay * 6) * f * 1.8
      let x,
        z,
        step = W / 40
      o.bend((u, v) => {
        if (u === 0) {
          x = 0
          z = 4 + 4 * f
        } else {
          const angle =
            t * pi + f * ((0.61 - u) * bow * 1.41 + twist * (v - 0.5) + 0.065 * Math.sin(12 * u + i + t * 8))
          x += Math.cos(angle) * step
          z += Math.sin(angle) * step
        }
        const bend = (1 - f) * surface(u * W, H * (v - 0.5)) + 42 * (1 - t) ** 3
        return [
          x,
          H * (v - 0.5) + f * twist * 86 * u * u + f * u * 2.5 * Math.sin(u * 6 + t * 13 + i),
          z + bend + (f * 6 + flutter) * u ** 5 * Math.cos(pi * v),
        ]
      })
    }
  }
}
export function makeScene(renderer, img, left, right, environment = null) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(22, 1, 10, 5200)
  const studio = environment || new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  const env = pmrem.fromScene(studio, 0.02)
  scene.environment = env.texture
  scene.environmentIntensity = 0.195
  studio.dispose()
  pmrem.dispose()
  const n = tex(img.leatherN)
  n.colorSpace = T.NoColorSpace
  const leather = mat('#4e2820', 0.67, 0.02, { map: tex(img.leather), normalMap: n })
  const brass = mat('#ecb963', 0.32, 0.82),
    antique = mat('#9e662e', 0.41, 0.75)
  const ruby = mat('#a21b16', 0.23, 0.18),
    red = mat('#6b1213', 0.88, 0, { side: T.DoubleSide })
  const fibre = tex(img.fibre)
  fibre.colorSpace = T.NoColorSpace
  const materials = { img, fibre, leather, brass, antique, red, ruby, fitPart: foundry(img.hardware) }
  const world = group(scene),
    book = group(world, 0, 0, -24)
  const pad = group(world),
    tools = desk(pad, materials)
  batch(pad)
  pad.add(tools.lampRig)
  const bookAO = contactShadow(world, 0, 0, -59, 1062, 643, 52, 0.91)
  const back = makeDeck(book, false, right, materials),
    front = makeDeck(book, true, left, materials)
  const insert = group(book)
  insert.add(front.face)
  insert.face = front.face
  insert.redraw = front.redraw
  batch(front)
  batch(back, [back.face])
  const spine = mesh(book, new T.CylinderGeometry(20, 20, 652, 32), leather, 0, 0, -21)
  spine.scale.z = 0.72
  const binding = group(book)
  const bound = sheet(binding, 100, 650, leather, 24, 8)
  bound.material = leather.clone()
  bound.material.side = T.DoubleSide
  bound.bend((u, v) => [-19 * Math.sin(u * pi), (v - 0.5) * 649, 29 - 55 * Math.cos(pi * u)])
  for (let j = -2; j <= 2; j++) {
    const rib = (y) =>
      Array.from({ length: 25 }, (_, i) => [
        -20 * Math.sin((pi * i) / 24),
        y,
        29 - 55.8 * Math.cos((pi * i) / 24),
      ])
    path(binding, rib(123 * j), 4, leather)
    for (const side of [-1, 1]) path(binding, rib(123 * j + side * 4.53), 0.98, antique)
  }
  batch(binding)
  ribbon(back, red, brass)
  const fold = turning(book, img)
  const needle = group(book, 0, 0, 1)
  for (let j = -280; j < 290; j += 56) {
    for (let k = 0; k < 2; k++) ball(needle, 2.5, antique, 0, j + 14 * k, 1)
    path(
      needle,
      [
        [0, j, 1],
        [0, j + 7, 2],
        [0, j + 14, 1],
      ],
      0.92,
      brass,
    )
  }
  const key = new T.DirectionalLight(0xffefdb, 1.62)
  key.position.set(-728, 562, 824)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -850, right: 850, top: 810, bottom: -810, near: 10, far: 2300 })
  key.shadow.bias = -0.00022
  key.shadow.normalBias = 1.15
  key.shadow.radius = 5.6
  scene.add(key, new T.HemisphereLight(0xffefd9, 0xb1a39d, 0.13))
  const lamp = new T.PointLight(0xffdead, 136000, 1490, 2)
  lamp.position.set(-470, 278, 417)
  scene.add(lamp)
  const edge = new T.DirectionalLight(0xffefd7, 0.43)
  edge.position.set(200, -600, 330)
  scene.add(edge)
  const fan = riffle(book, img)
  const fly = paint(W, H, 1.75)
  paper(fly, img, W, H, 1, true)
  for (let i = 0; i < 17; i++) line(fly, 51, 86 + i * 28, 469, 86 + i * 28, '#5f37132a', 0.67)
  text(fly, 'Private notes', 253, 59, 26, '#6b4934', 'center', 'Scriptorium')
  const inner = front.face.clone()
  inner.material = mat('#e5d4b7', 0.93, 0, { map: tex(fly), side: T.BackSide })
  inner.material.map.repeat.x = -1
  inner.material.map.offset.x = 1
  inner.position.z = -0.42
  insert.face.material.side = T.FrontSide
  insert.add(inner)
  const ruler = materials.fitPart('rule', book, 186, -11, 18)
  const counter = materials.fitPart('token', book, 0, 0, 23)
  ruler.visible = counter.visible = false
  const probes = relight(scene, !environment)
  function pose(open, turn, aspect, focus = 0, zoom = 1) {
    const f = ease((open - 0.54) / 0.43),
      t = ease((open - 0.02) / 0.42),
      lift = Math.sin(t * pi)
    binding.visible = t < 0.93
    binding.scale.z = Math.max(0.02, 1 - t)
    binding.position.z = -25 * t
    binding.position.x = 3 * t
    front.rotation.y = (1 - t) * pi
    front.position.z = (1 - t) * 58 + lift * 6
    front.position.x = 3 * (1 - t)
    insert.rotation.y = pi * (1 - f)
    insert.position.z = 48 * (1 - f) + 7 * Math.sin(f * pi)
    insert.position.x = 1.5 * Math.sin(f * pi)
    fan(open)
    needle.visible = open > 0.71
    book.rotation.z = (1 - t) * 0.094 + 0.014
    bookAO.scale.x = 0.5 + 0.5 * t
    bookAO.position.x = 269 * (1 - t)
    bookAO.rotation.z = book.rotation.z
    book.position.y = 10 - 28 * (1 - t)
    fold.draw(turn)
    const translation = ease((open - 0.02) / 0.61)
    const height =
      (Math.max(774, 1260 / aspect) * (1 + 0.279 * Math.sin(open * pi) + 0.173 * Math.sin(turn * pi))) / zoom
    const d = height / (2 * Math.tan((camera.fov * pi) / 360))
    const x = (1 - translation) * 250 + focus * translation
    camera.aspect = aspect
    camera.position.set(
      x + 22 + lift * 130,
      -d * (0.306 + 0.337 * (1 - translation) + 0.134 * Math.sin(open * pi)),
      d * (1 + 0.04 * lift),
    )
    camera.lookAt(x, 46 * lift + 78 * Math.sin(pi * open) + 72 * Math.sin(pi * turn) - 2, -16)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
  }
  function dispose() {
    const all = new Set()
    scene.traverse((o) => {
      if (o.geometry) all.add(o.geometry)
      if (o.material) {
        all.add(o.material)
        for (const t of Object.values(o.material)) if (t?.isTexture) all.add(t)
      }
    })
    all.forEach((o) => o.dispose())
    probes?.dispose()
    env.dispose()
    key.shadow.dispose()
  }
  return { scene, camera, ruler, counter, tools, book, fold, front: insert, back, materials, pose, dispose,
    lights: { key, lamp, edge } }
}
