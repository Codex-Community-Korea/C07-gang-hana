import * as T from 'three'
import {
  ball,
  box,
  canvas,
  contact,
  wear,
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

function weather(c, width, height, opacity) {
  c.save()
  c.globalCompositeOperation = 'overlay'
  c.globalAlpha = opacity
  c.filter = 'grayscale(1)'
  c.drawImage(wear.image, 0, 0, width, height)
  c.restore()
}

function dampGravel(material) {
  const indirect = material.onBeforeCompile
  material.customProgramCacheKey = () => 'wet-avenue'
  material.onBeforeCompile = (shader) => {
    indirect(shader)
    shader.fragmentShader = 'uniform vec3 origin;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
        vec2 uv = roomPos.xz;
        vec3 height = texture2D(abrasion,uv*vec2(.28,.124)).rgb-.5;
        vec3 ripple = texture2D(abrasion,uv*vec2(1.17,3.78)).rgb-.5;
        float track = abs(abs(uv.x+.065*sin(uv.y*.75)+height.x*.13)-.855);
        float rut = 1.-smoothstep(.03,.179,track);
        float verge = smoothstep(1.66,3.1,abs(uv.x));
        float lane = smoothstep(4.75,7.,-uv.y);
        float water = smoothstep(-.01,.127,height.y + .29*height.z + .21*ripple.g + lane*(rut*.047-verge*.14));
        float fade = (1.-.7*verge*lane)*smoothstep(-32.,-28.,uv.y);
        outgoingLight *= fade*(1.-.19*rut*lane+.61*height.r+.63*ripple.b);

        vec3 view = normalize(roomPos+origin-cameraPosition);
        vec3 ray = reflect(view,vec3(0.,1.,0.));
        vec2 face = roomPos.xy + ray.xy * (32.+uv.y)/max(-ray.z,.01);
        face += vec2(height.x+ripple.b,height.b+ripple.r)*vec2(2.4,6.5);
        float wetSky = smoothstep(10.,16.,face.y+max(0.,abs(face.x)-4.)*.65);
        float windowGlow = exp(-pow(abs(mod(face.x,2.1)-1.05),2.)*1.91)
                         * exp(-abs(face.y-5.8)*.68)*step(abs(face.x),4.);
        float lamps = exp(-2.85*abs(abs(face.x)-1.92)-1.34*abs(face.y-2.48));
        vec3 reflected = mix(vec3(.088,.098,.14),vec3(.79,.89,1.),wetSky);
        reflected += (windowGlow*.72+lamps*2.)*vec3(1.,.52,.15);
        float fresnel = pow(1.-max(0.,-view.y),3.);
        outgoingLight = mix(outgoingLight,reflected*fade,(.12+.56*fresnel)*water);
        #include <opaque_fragment>
      `,
    )
  }
}

function avenue(world) {
  const forest = group(world)
  const maps = [tex('grove0.webp'), tex('grove1.webp')]
  const foliage = maps.map(
    (map) => new T.MeshLambertMaterial({ map, alphaTest: 0.34, color: 0xb09e89, side: T.DoubleSide }),
  )
  let seed = 297
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  const sky = new T.MeshBasicMaterial({
    fog: false,
    map: canvas(1024, 512, (c) => {
      const gradient = c.createLinearGradient(0, 0, 0, 512)
      for (const [at, color] of [[0, '#667485'], [0.35, '#938f90'], [0.59, '#ddccb6'],
        [0.738, '#c9c4bb'], [0.8, '#707172'], [1, '#555651']]) gradient.addColorStop(at, color)
      c.fillStyle = gradient
      c.fillRect(0, 0, 1024, 512)
      weather(c, 1024, 512, 0.34)
    }),
  })
  flat(world, sky, -11, 13.3, -58.5, 137, 44)
  const shade = new T.MeshBasicMaterial({ map: contact, opacity: 0.74, depthWrite: false, color: '#201d21' })
  const shadow = (x, z, width, depth) => {
    const shadePatch = flat(forest, shade, x, 0.009, z, width, depth)
    shadePatch.rotation.x = -PI / 2
  }
  for (const s of [-1, 1]) {
    shadow(3.41 * s, -5.77, 3.1, 2.4)
    shadow(2.759 * s, -7.37, 1.27, 5.32)
    shadow(3.42 * s, -18.48, 2.4, 50)
    shadow(8.02 * s, -33.23, 26, 7.75)
  }
  shadow(0, -31.66, 8, 4.4)
  for (let i = 0; i < 254; i++) {
    const x = random() * 117 - 76,
      z = -7 - random() * 48
    if (Math.abs(x) < (z < -29 ? 19 : 6)) continue
    const h = random() * 11 + 7,
      w = h * (0.56 + random() * 0.39)
    const k = Math.floor(random() * 32)
    const tree = flat(forest, foliage[k >> 4], x, h * 0.48, z, w, h)
    tree.rotation.y = 0.61 * (random() - 0.5)
    tree.castShadow = true
    const uv = tree.geometry.attributes.uv
    for (let j = 0; j < uv.count; j++) {
      uv.setXY(
        j,
        (uv.getX(j) * 0.996 + 0.002 + (k % 4)) * 0.25,
        (uv.getY(j) * 0.996 + 0.002 + 3 - Math.floor((k % 16) / 4)) * 0.25,
      )
    }
  }
  const bark = canvas(512, 512, (c) => {
    c.fillStyle = '#4b372d'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 680; i++) {
      const x = random() * 512, y = random() * 607 - 107
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x - 7, y + 53, x + 5, y + 46, x - 4, y + 94)
      c.strokeStyle = ['#190d0b8e', '#846c5746', '#98877c49', '#15100f59'][i % 4]
      c.lineWidth = random() ** 2 * 8 + 1
      c.stroke()
    }
    weather(c, 512, 512, 0.72)
  })
  bark.repeat.set(1, 3.51)
  const trunks = new T.MeshPhongMaterial({ map: bark, bumpMap: bark, bumpScale: 0.021, specular: 0x1d1c1c })
  for (let i = 0; i < 9; i++) {
    const x = -5.6 - i * 5.51 + (random() - 0.5) * 1.36,
      z = -3.7 + (random() - 0.5) * 1.45
    const p = group(forest, x, 0, z)
    p.rotation.z = (random() - 0.5) * 0.21
    p.scale.setScalar(0.77 + random() * 0.57)
    shadow(x, z, 3, 2.3)
    const trunk = lathe(p, trunks, 0, 0, 0, [
      [0.45, -0.18], [0.33, 0.11], [0.252, 0.42], [0.221, 0.72],
      [0.233, 1.2], [0.208, 1.89], [0.18, 2.46], [0.152, 3.57], [0.114, 4.66], [0.068, 6.6],
    ], 22)
    const pos = trunk.geometry.attributes.position
    for (let j = 0; j < pos.count; j++) {
      const a = pos.getX(j), b = pos.getY(j), c = pos.getZ(j)
      const r = 1 + 0.074 * sin(24 * a + 33 * c + b * 2.7) + 0.1 * sin(7 * a + 8 * b + c)
      pos.setXYZ(j, a * r + 0.022 * sin(2.8 * b), b, c * r)
    }
    trunk.geometry.computeVertexNormals()
    for (const s of [-1, 1]) {
      const base = 1.86 + random() * 1.55
      const twig = wire(p, trunks, [[0, base, 0], [s * 0.25, base + 0.36, 0], [s * 1.07, base + 0.83, -0.1],
        [s * 1.38, base + 1.55, 0.08], [s * 2.7, base + 2.37, 0]], 0.068, false, 15, 8)
      const uv = twig.geometry.attributes.uv
      for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getY(j) * 0.37, uv.getX(j) * 0.48)
    }
  }
  const soil = canvas(1024, 1024, (c) => {
    c.fillStyle = '#534b42'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 47000; i++) {
      const x = random() * 1024, y = random() * 1024, w = random() ** 4 * 6 + 1
      c.fillStyle = ['#171c1670', '#735e454b', '#a6876944', '#b1987e62', '#170f0b8d'][i % 5]
      c.fillRect(x, y, w, w * 0.68)
    }
    weather(c, 1024, 1024, 0.91)
  })
  soil.repeat.set(23, 15)
  const gravel = new T.MeshPhongMaterial({
    map: soil, bumpMap: soil, bumpScale: 0.017, shininess: 28, specular: 0x2e2e2e,
  })
  flat(world, gravel, 0, -0.02, -22, 119, 76).rotation.x = -PI / 2
  const lawn = new T.MeshLambertMaterial({ map: soil, color: '#90ad69' })
  for (const s of [-1, 1]) flat(world, lawn, 34.24 * s, 0, -31, 62, 49).rotation.x = -PI / 2
  const border = new T.MeshLambertMaterial({ color: '#716452' })
  const leaves = ['#935235', '#7b3a1c', '#ac7b38', '#d3a062', '#693e24'].map(
    (color) => new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
  )
  const leaf = new T.PlaneGeometry(1, 0.73)
  const points = leaf.attributes.position
  points.setXY(0, -0.5, 0)
  points.setXY(1, 0.084, 0.286)
  points.setXY(2, -0.037, -0.32)
  points.setXY(3, 0.5, 0)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 18; i++) box(forest, border, 3.075 * s, 0.055, -7.2 - 1.43 * i, 0.238, 0.127, 1.42)
    for (let i = 0; i < 560; i++) {
      const x = (3.11 - 2.88 * random() ** 5) * s
      const z = -4.2 - random() ** 2 * 25
      const size = random() * 0.099 + 0.027
      const blade = new T.Mesh(leaf, leaves[i % leaves.length])
      blade.position.set(x, -0.004 + random() * 0.015, z)
      blade.scale.setScalar(size)
      blade.receiveShadow = true
      forest.add(blade)
      blade.rotation.set(-PI / 2 + random() * 0.34, 0, random() * PI)
    }
    for (let i = 0; i < 12; i++) {
      const x = (3.77 + random() * 1.14) * s, z = -7.8 - 2.06 * i
      const h = random() * 1.25 + 0.89
      shadow(x, z, 4.09, 3.12)
      for (const angle of [0, -s * 1.13]) {
        const bush = flat(forest, foliage[i % 2], x, h * 0.382, z, 3.14, h * 1.21)
        bush.rotation.y = angle
        const uv = bush.geometry.attributes.uv
        for (let j = 0; j < uv.count; j++)
          uv.setXY(j, (uv.getX(j) * 0.994 + 0.003 + (i % 4)) * 0.25, 0.25 * (0.625 * uv.getY(j) + 1.31))
      }
    }
  }
  combine(forest)
  shade.transparent = true
  return { gravel, dispose: () => maps.forEach((map) => map.dispose()) }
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
  const road = avenue(world)
  gardenLight(room, world, sources, sun, sky)
  dampGravel(road.gravel)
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
    const focus = smoothstep(t, 6.39, 10.81)
    camera.fov = 63 - focus * 6
    camera.position.set(0.011 * cos(t * 4) * speed, 1.269 + 0.034 * rise + 0.015 * jolt, 0.628 - 0.428 * rise)
    camera.rotation.set(
      0.066 * rise + 0.009 * jolt + 0.018 * focus + pitch * settle,
      yaw * settle,
      0.005 * sin(t * 5.2) * speed,
      'YXZ',
    )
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
      road.dispose()
      room.dispose()
    },
  }
}
