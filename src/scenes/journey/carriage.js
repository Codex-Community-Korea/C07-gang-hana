import * as T from 'three'
import {
  ball,
  box,
  canvas,
  combine,
  leather,
  piping,
  flat,
  group,
  lathe,
  PI,
  rod,
  ring,
  tex,
  wire,
} from '../../engine/geometry/kit'
import { bloom, glaze, interior } from './interior'
import { bounceLight, gardenLight, ownFittings } from './bounce'
import { casement, marquetry } from '../train/fittings'
import { curtain, seat } from '../train/textiles'
import { createLightAtlas } from '../../engine/render/atlas'
import { estate } from './estate'

const { sin, cos } = Math
const { smoothstep, clamp } = T.MathUtils

function avenue(world) {
  const forest = group(world)
  const maps = [tex('grove0.webp'), tex('grove1.webp')]
  const foliage = maps.map(
    (map) => new T.MeshLambertMaterial({ map, alphaTest: 0.34, color: 0xad9179, side: T.DoubleSide }),
  )
  let seed = 297
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  for (let i = 0; i < 168; i++) {
    const x = random() * 117 - 76,
      z = -7 - random() * 48
    if (Math.abs(x) < (z < -29 ? 19 : 6)) continue
    const h = random() * 11 + 7,
      w = h * (0.56 + random() * 0.39)
    const k = Math.floor(random() * 32)
    const tree = flat(forest, foliage[k >> 4], x, h * 0.48, z, w, h)
    tree.rotation.y = 0.61 * (random() - 0.5)
    const uv = tree.geometry.attributes.uv
    for (let j = 0; j < uv.count; j++) {
      uv.setXY(
        j,
        (uv.getX(j) * 0.996 + 0.002 + (k % 4)) * 0.25,
        (uv.getY(j) * 0.996 + 0.002 + 3 - Math.floor((k % 16) / 4)) * 0.25,
      )
    }
  }
  const trunks = new T.MeshPhongMaterial({ color: '#3b332e' })
  for (let i = 0; i < 9; i++) {
    const x = -5 - i * 5.51,
      z = -3.4 + (random() - 0.5) * 1.45
    const p = group(forest, x, 0, z)
    lathe(
      p,
      trunks,
      0,
      0,
      0,
      [
        [0.51, 0],
        [0.31, 0.18],
        [0.24, 1],
        [0.22, 2.25],
        [0.148, 4.15],
        [0.085, 6.6],
      ],
      9,
    )
    for (const s of [-1, 1])
      wire(
        p,
        trunks,
        [
          [0, 2.1, 0],
          [s * 0.37, 3.07, 0],
          [s * 1.6, 4.65, 0.3],
          [s * 3, 5.5, 0],
        ],
        0.091,
        false,
        8,
        6,
      )
  }
  const soil = canvas(512, 512, (c) => {
    c.fillStyle = '#3d372f'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 20000; i++) {
      c.fillStyle = ['#171c1670', '#735e454b', '#9f67403a', '#b0784f8a', '#e099492d'][i % 5]
      c.fillRect(random() * 512, random() * 512, random() * 6 + 1, random() * 4 + 1)
    }
  })
  soil.repeat.set(18, 12)
  const gravel = new T.MeshPhongMaterial({
    map: soil,
    bumpMap: soil,
    bumpScale: 0.08,
    shininess: 24,
    specular: 0x282420,
  })
  flat(world, gravel, 0, -0.02, -22, 119, 76).rotation.x = -PI / 2
  const lawn = new T.MeshLambertMaterial({ map: soil, color: '#9fb373' })
  for (const s of [-1, 1]) flat(world, lawn, 34.24 * s, 0, -31, 62, 49).rotation.x = -PI / 2
  const border = new T.MeshLambertMaterial({ color: '#716452' })
  for (const s of [-1, 1]) {
    for (let i = 0; i < 18; i++) box(forest, border, 3.075 * s, 0.055, -7.2 - 1.43 * i, 0.238, 0.127, 1.42)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = 4.04 * s,
        z = -9 - 5.34 * i
      const bush = flat(forest, foliage[i % 2], x, 1.05, z, 3.35, 3.84)
      const uv = bush.geometry.attributes.uv
      for (let j = 0; j < uv.count; j++)
        uv.setXY(j, (uv.getX(j) * 0.994 + 0.003 + (i % 4)) * 0.25, 0.25 * (0.68 * uv.getY(j) + 1.31))
    }
  }
  combine(forest)
  return () => maps.forEach((map) => map.dispose())
}

function compartment(room) {
  const {
    scene,
    palette: { wood, burl, dark, trim, gold, old, bright },
  } = room
  const cab = group(scene, 0, 0, -0.64)
  const upholstery = group(scene, 0, 0, -0.64)
  const own = ownFittings()
  const seatModel = seat(createLightAtlas('train'), upholstery, 0, 1, 1.32, 0)
  seatModel.removeFromParent()
  own(seatModel)
  seatModel.traverse((part) => {
    const m = part.material
    if (m?.normalMap === leather.normalMap) {
      m.color.set('#7e3731')
      m.roughness = 0.78
    }
    if (m?.color?.equals(piping.color)) m.color.set('#421712')
  })
  const frame = group(cab, 0, 0.275, 0.034)
  frame.scale.y = 0.713
  casement(frame, 0, 1.631, false)
  own(frame)
  const crimson = new T.MeshStandardMaterial({ color: '#5c2024', roughness: 0.86, side: T.DoubleSide })
  const glow = bloom(0xffab57, 0.5)
  const glass = new T.MeshBasicMaterial({
    color: new T.Color().setScalar(3.47),
    map: canvas(256, 256, (c) => {
      const gold = c.createLinearGradient(0, 0, 0, 256)
      for (const [p, tint] of [[0, '#7d4223'], [0.18, '#ffaf51'], [0.48, '#ffedac'],
        [0.73, '#ffcc82'], [0.94, '#cd7435'], [1, '#6b3416']]) gold.addColorStop(p, tint)
      c.fillStyle = gold
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#62301818'
      for (let x = 0; x < 256; x += 4) c.fillRect(x, 0, 1, 256)
    }),
  })
  for (const [y, height] of [
    [0.402, 0.805],
    [2.021, 0.511],
  ]) {
    box(cab, wood, 0, y, 0, 2.86, height, 0.084)
    box(cab, trim, 0, y, 0.045, 1.41, height * 0.78, 0.096, 0.028)
    box(cab, burl, 0, y, 0.098, 1.338, height * 0.67, 0.03, 0.025)
  }
  for (const y of [0.665, 0.706, 0.779, 1.797, 1.843]) {
    box(cab, dark, 0, y, 0.05, 2.6, 0.039, 0.136, 0.008)
    box(cab, old, 0, y + 0.017, 0.121, 2.6, 0.008, 0.012, 0.003)
  }
  const detailing = group(cab, 0, 0, 0.102)
  marquetry(detailing, 0, 0.381, 1.358, 0.638)
  marquetry(detailing, 0, 2.019, 1.358, 0.44)
  own(detailing)
  flat(cab, glaze('#a6afa9', 0.3, 1480), 0, 1.289, 0, 1.595, 0.976)
  box(cab, burl, 0, 2.19, 0.86, 3, 0.115, 2.28)
  box(cab, wood, 0, -0.04, 0.86, 3, 0.115, 2.28)
  rod(cab, gold, [-0.91, 1.77, 0.176], [0.91, 1.77, 0.176], 0.012, 14)
  const drops = []
  for (const s of [-1, 1]) {
    box(cab, wood, s * 1.037, 1.27, 0, 0.541, 2.4, 0.135)
    box(cab, burl, s * 0.975, 1.27, 0.055, 0.29, 1.61, 0.065, 0.017)
    box(cab, dark, s * 0.811, 1.27, 0.068, 0.084, 1.51, 0.122, 0.012)
    box(cab, gold, s * 0.775, 1.27, 0.128, 0.008, 1.49, 0.012)
    box(cab, crimson, s * 1.25, 1.163, 0.91, 0.14, 2.35, 1.82, 0.035)
    const bench = seatModel.clone()
    bench.position.set(0.96 * s, 0, 1.055)
    bench.scale.z = 0.91
    bench.rotation.y = -s * PI / 2
    upholstery.add(bench)
    const lantern = group(cab, s * 0.961, 1.433, 0.242)
    const bracket = group(lantern, 0, -0.177, -0.152)
    ball(bracket, old, 0, 0, 0, 0.062, 0.079, 0.014)
    for (const r of [0.039, 0.053]) ring(bracket, gold, 0, 0, 0.01, r, 0.0027)
    for (const y of [-0.061, 0.061]) ball(bracket, bright, 0, y, 0.011, 0.005)
    wire(bracket, old, [[0, 0, 0.01], [0, 0, 0.054], [0, -0.045, 0.102],
      [0, -0.042, 0.137], [0, -0.016, 0.152], [0, 0.029, 0.152]], 0.011, false, 32, 12)
    lathe(lantern, old, 0, 0, 0, [
      [0, -0.192], [0.031, -0.191], [0.032, -0.185], [0.019, -0.175],
      [0.028, -0.159], [0.045, -0.14], [0.052, -0.129], [0.052, -0.114],
      [0.066, -0.102], [0.074, -0.098], [0.074, -0.083], [0.062, -0.077], [0, -0.077],
    ])
    lathe(lantern, glass, 0, 0, 0, [
      [0, -0.084], [0.062, -0.084], [0.063, -0.023], [0.07, 0.068], [0.07, 0.095], [0, 0.095],
    ], 12)
    lathe(lantern, gold, 0, 0, 0, [
      [0, 0.09], [0.081, 0.09], [0.081, 0.098], [0.074, 0.103],
      [0.068, 0.104], [0.052, 0.119], [0.029, 0.129], [0.026, 0.147], [0, 0.147],
    ])
    ball(lantern, old, 0, 0.153, 0, 0.015, 0.016, 0.015)
    ring(lantern, old, 0, 0.186, 0, 0.023, 0.0038)
    for (const [r, y] of [[0.071, -0.082], [0.075, -0.096], [0.05, -0.126],
      [0.072, 0.088], [0.081, 0.098], [0.033, 0.14]]) {
      ring(lantern, bright, 0, y, 0, r, 0.0031).rotation.x = PI / 2
    }
    for (let k = 0; k < 6; k++) {
      const frame = group(lantern)
      frame.rotation.y = ((k + 0.5) * PI) / 3
      rod(frame, old, [0, -0.083, 0.063], [0, 0.09, 0.071], 0.0036)
      for (const side of [-1, 1])
        wire(frame, gold, [[0, 0.005, 0.068], [0.009 * side, 0.057, 0.069],
          [0.019 * side, 0.071, 0.067], [0.034 * side, 0.084, 0.059]], 0.0015, false, 13)
    }
    const glowSprite = new T.Sprite(glow)
    glowSprite.scale.setScalar(0.78)
    glowSprite.position.z = 0.066
    lantern.add(glowSprite)
    const lamp = new T.PointLight('#ffc077', 0.21, 1.92)
    lamp.position.set(s * 0.885, 1.45, -0.243)
    scene.add(lamp)
    const cloth = curtain(upholstery, -0.85 * s, -s)
    cloth.position.set(0.824 * s, 1.77, 0.176)
    cloth.rotation.y = PI / 2
    cloth.scale.set(1.16, 0.723, 1.04)
    own(cloth)
    cloth.traverse((part) => {
      if (part.material?.color?.getHex() === 0x852d37) part.material.color.set('#ae4541')
    })
    drops.push(cloth)
  }
  box(cab, old, -0.524, 0.67, 0.146, 0.079, 0.118, 0.026, 0.014)
  rod(cab, gold, [-0.524, 0.673, 0.151], [-0.524, 0.673, 0.213], 0.018)
  rod(cab, bright, [-0.524, 0.673, 0.213], [-0.32, 0.673, 0.213], 0.017)
  ball(cab, gold, -0.314, 0.673, 0.213, 0.026, 0.022, 0.024)
  combine(cab)
  for (const root of [cab, upholstery]) root.traverse((part) => {
    part.castShadow = false
  })
  bounceLight(room, [cab, upholstery], [[-1.22, 0, -0.64], [1.22, 2.14, 1.21]], [9, 8, 7],
    (axis, side, [x, y]) =>
      axis === 2 && !side && Math.abs(x) < 0.66 && y > 0.8 && y < 1.77 ? [4.6, 5.36, 6.4] : null,
  )
  return drops
}

export function carriage() {
  const room = interior(63)
  const { scene, camera } = room
  camera.far = 108
  scene.background = new T.Color('#adbbbf')
  scene.fog = new T.FogExp2('#87949b', 0.014)
  const sky = new T.HemisphereLight('#b1c3df', '#43332c', 1.19)
  const sun = new T.DirectionalLight('#ffdbad', 3.48)
  sun.position.set(-46, 28, 2)
  sun.target.position.set(-8, 2, -21)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -37, right: 37, top: 24, bottom: -24, near: 0.1, far: 99 })
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  sun.shadow.radius = 3
  sun.shadow.bias = -0.00014
  sun.shadow.normalBias = 0.042
  const world = group(scene, 0, -1.07, 0)
  world.add(sun, sun.target, sky)
  const sources = estate(world)
  const disposeTrees = avenue(world)
  gardenLight(room, world, sources, sun, sky)
  const tassels = compartment(room)
  const rain = canvas(64, 64, (c) => {
    c.fillStyle = '#0a100da6'
    c.beginPath()
    c.ellipse(32, 32, 21, 28, 0, 0, PI * 2)
    c.fill()
    c.fillStyle = '#f0faffdf'
    c.beginPath()
    c.ellipse(26, 18, 6, 7, 0.23, 0, PI * 2)
    c.fill()
    c.strokeStyle = '#d9f3ffe7'
    c.lineWidth = 3
    c.beginPath()
    c.arc(32, 35, 18, 0.4, 2)
    c.stroke()
  })
  const beads = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({ map: rain, transparent: true, depthWrite: false, opacity: 0.63, size: 0.013 }),
  )
  const pos = new T.BufferAttribute(new Float32Array(54 * 3), 3)
  beads.geometry.setAttribute('position', pos)
  beads.renderOrder = 2
  scene.add(beads)
  let yaw = 0,
    pitch = 0
  function step(t) {
    const progress = Math.min(1, t / 9)
    const speed = 1 - smoothstep(progress, 0.54, 1)
    const jolt = (sin(8 * t) + 0.33 * sin(17 * t) + 0.17 * sin(27 * t)) * speed
    world.position.x = 38 * (1 - progress) ** 2 * (1 + progress)
    world.position.y = -1.07 - 0.023 * jolt
    // Keep the cached shadow projection attached to the passing avenue.
    world.updateWorldMatrix(true, false)
    sun.updateMatrixWorld()
    sun.target.updateMatrixWorld()
    sun.shadow.updateMatrices(sun)
    const settle = 1 - smoothstep(t, 5.7, 9.15)
    const rise = smoothstep(t, 3.1, 9.2)
    camera.position.set(0.011 * cos(t * 4) * speed, 1.269 + 0.034 * rise + 0.015 * jolt, 0.628 - 0.428 * rise)
    camera.rotation.set(0.066 * rise + 0.009 * jolt + pitch * settle, yaw * settle, 0.005 * sin(t * 5.2) * speed, 'YXZ')
    for (const drop of tassels) drop.rotation.x = sin(t * 4.9) * speed * 0.0094
    for (let i = 0; i < pos.count; i++) {
      const p = (i * 0.712 + t * (0.012 + 0.016 * sin(i * 0.65) ** 4)) % 1
      pos.setXYZ(
        i,
        sin(i * 236.17) * 0.675 + 0.003 * sin(i + p * 68),
        1.765 - 0.967 * (p * 0.42 + p ** 3 * 0.58),
        -0.636,
      )
    }
    pos.needsUpdate = true
    room.resize()
  }
  step(0)
  return {
    ...room,
    step,
    look(dx, dy) {
      yaw = clamp(yaw - dx * 0.0022, -0.43, 0.43)
      pitch = clamp(pitch - dy * 0.0022, -0.28, 0.28)
    },
    dispose() {
      beads.geometry.dispose()
      disposeTrees()
      room.dispose()
    },
  }
}
