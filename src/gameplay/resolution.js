import * as T from 'three'
import {
  group,
  ball,
  lathe,
  box,
  cylinder,
  ring,
  rod,
  wire,
  canvas,
  flat,
  PI,
  contact,
  wood,
} from '../engine/geometry/kit'
import { fall, bladeAt } from './trace'
const V = T.Vector3,
  e = T.MathUtils.smoothstep,
  lerp = T.MathUtils.lerp
function actor(parent, role, tone) {
  const rose = role === 'rose',
    master = role === 'blake',
    butler = role === 'butler'
  const body = group(parent),
    chest = group(body, 0, 0.853, 0)
  const coat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: { tint: { value: new T.Color(tone) } },
    vertexShader: `varying vec3 n,v;
  void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 n,v;uniform vec3 tint;
  void main(){vec3 N=normalize(n);float rim=pow(1.-abs(dot(normalize(v),N)),2.);
   float sky=.4+.21*dot(N,vec3(-.4,.7,.2))+.96*rim;
   gl_FragColor=vec4(tint*sky*1.31,.43+.47*rim);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`,
  })
  const light = coat.clone()
  light.uniforms.tint.value.multiplyScalar(2.2)
  const dark = coat.clone()
  dark.uniforms.tint.value.multiplyScalar(0.38)
  const form = (p, m, profile) => {
    const mesh = lathe(p, m, 0, 0, 0, profile, 36)
    mesh.scale.x = 0.71
    return mesh
  }
  if (rose) {
    form(body, coat, [
      [0.004, 0.032],
      [0.4, 0.033],
      [0.42, 0.08],
      [0.315, 0.39],
      [0.209, 0.82],
      [0.137, 0.96],
      [0.005, 0.98],
    ])
    for (let i = 0; i < 17; i++) {
      const a = (2 * PI * i) / 17,
        x = Math.sin(a) * 0.71,
        z = Math.cos(a)
      wire(
        body,
        dark,
        [
          [x * 0.41, 0.06, z * 0.41],
          [x * 0.292, 0.463, z * 0.292],
          [x * 0.16, 0.902, z * 0.16],
        ],
        0.006,
      )
    }
  } else
    for (const s of [-1, 1]) {
      const leg = group(body, 0, 0, s * 0.107)
      lathe(leg, coat, 0, 0, 0, [
        [0.063, 0.075],
        [0.08, 0.155],
        [0.07, 0.39],
        [0.086, 0.48],
        [0.103, 0.79],
        [0.1, 0.889],
      ])
      ball(leg, dark, 0.041, 0.069, 0, 0.153, 0.068, 0.07)
    }
  form(chest, coat, [
    [0.01, -0.143],
    [0.207, -0.135],
    [0.188, 0.14],
    [rose ? 0.136 : 0.191, 0.21],
    [0.224, 0.479],
    [0.231, 0.544],
    [0.191, 0.591],
    [0.072, 0.629],
    [0.01, 0.624],
  ])
  ball(chest, light, 0.014, 0.64, 0, 0.072, 0.113, 0.076)
  for (const s of [-1, 1]) {
    const lapel = ball(chest, rose ? light : dark, 0.146, 0.447, s * 0.066, 0.015, 0.165, 0.046)
    lapel.rotation.x = s * 0.365
  }
  for (let i = 0; i < 4; i++) ball(chest, light, 0.14, 0.169 + i * 0.058, 0, 0.01)
  if (butler) for (const s of [-1, 1]) ball(chest, dark, 0.126, 0.587, 0.031 * s, 0.019, 0.022, 0.034)
  const head = group(chest, 0.018, 0.661, 0)
  ball(head, light, 0, 0.113, 0, 0.109, 0.147, 0.1)
  ball(head, light, 0.04, 0.058, 0, 0.074, 0.079, 0.078)
  ball(head, light, 0.11, 0.098, 0, 0.026, 0.034, 0.019)
  ball(head, dark, -0.025, 0.157, 0, 0.119, 0.122, 0.109)
  ball(head, dark, -0.071, 0.111, 0, 0.062, 0.099, 0.104)
  for (const s of [-1, 1]) ball(head, light, -0.006, 0.091, s * 0.098, 0.026, 0.034, 0.015)
  if (rose) ball(head, dark, -0.141, 0.156, 0, 0.066, 0.067, 0.073)
  if (master || butler) ball(head, dark, 0.104, 0.056, 0, 0.019, 0.015, 0.063)
  const arms = [-1, 1].map((s) => {
    const shoulder = new V(0, 0.529, 0.212 * s),
      palm = ball(chest, light, 0, 0, 0, 0.053, 0.072, 0.042)
    const segment = (mat, r) => cylinder(chest, mat, 0, 0, 0, r, 1, r * 0.78)
    const arm = segment(coat, 0.082),
      sleeve = segment(coat, 0.067),
      cuff = segment(light, 0.054)
    ball(chest, coat, ...shoulder.toArray(), 0.094, 0.089, 0.093)
    const elbow = ball(chest, coat, 0, 0, 0, 0.066)
    function join(m, a, b) {
      const dir = b.clone().sub(a)
      m.scale.y = dir.length() + 0.013
      m.position.lerpVectors(a, b, 0.5)
      m.quaternion.setFromUnitVectors(new V(0, 1, 0), dir.normalize())
    }
    return (point) => {
      const end = point ? chest.worldToLocal(point.clone()) : new V(0.09, -0.065, s * 0.26)
      const d = end.clone().sub(shoulder),
        length = d.length()
      const bend = new V(-0.65, -1, s * 0.61).projectOnPlane(d).normalize()
      const mid = elbow.position
        .lerpVectors(shoulder, end, 0.5)
        .addScaledVector(bend, Math.sqrt(Math.max(0, 0.106 - length * length * 0.25)))
      const wrist = mid.clone().lerp(end, 0.812)
      join(arm, mid, shoulder)
      join(sleeve, wrist, mid)
      join(cuff, end, wrist)
      palm.position.copy(end)
    }
  })
  return {
    body,
    chest,
    head,
    pose(hand, other) {
      arms[0](hand)
      arms[1](other)
    },
  }
}
export function reconstruction(study, snd, outcome, drop) {
  const { knife, rose: heardRose, blood, witness, motive } = outcome
  const withdrawal = knife || heardRose
  const end = withdrawal ? 15 : 12
  const desk = end + (witness ? 3 : 0)
  const duration = desk + (motive ? 3.5 : 0)
  const { lens, props } = study,
    saved = lens.clone(),
    stage = group(study.study)
  const blake = actor(stage, 'blake', '#fad093'),
    martin = actor(stage, 'martin', '#dd9270')
  const rose = actor(stage, 'rose', '#a5e9e4'),
    butler = actor(stage, 'butler', '#e3deca')
  const point = new V(),
    handle = new V()
  const brassLight = new T.PointLight(0xffe1bf, 0, 0.87)
  stage.add(brassLight)
  const arc = Array.from({ length: 65 }, (_, i) => props.trace(i / 64).setY(0.004))
  const trace = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(arc), 64, 0.0022, 6, false),
    new T.MeshBasicMaterial({ color: 0xfaca88 }),
  )
  stage.add(trace)
  const spot = ring(stage, new T.MeshBasicMaterial({ color: 0xffd392 }), 0, 0, 0, 0.093, 0.002)
  spot.rotation.x = -PI / 2
  const shadows = []
  props.glasses.traverse((o) => {
    if (o.material?.isMeshBasicMaterial && o.material.polygonOffset) shadows.push(o)
  })
  let beat = 0
  const cues = [
    knife && [1.26, 'zip'],
    [4.4, 'watch'],
    [5.59, 'door'],
    withdrawal && [12.7, 'zip'],
    witness && [end, 'rise'],
  ].filter(Boolean)
  snd.sound('memory')
  function step(time) {
    const t = !withdrawal && witness && time >= end ? time + 3 : time
    const fallTime = Math.min(0.659, t * 0.117),
      slide = e(t, 6.3, 9.7)
    const q = slide > 0 ? 0.68 + slide * 0.32 : fallTime
    const turn = e(fallTime, 0.22, 0.56),
      exit = e(t, 4.86, 8.31),
      bend = e(t, 10.6, 12.25),
      draw = e(t, 12.38, 14.48)
    if (beat < cues.length && t >= cues[beat][0]) snd.sound(cues[beat++][1])
    if (slide > 0) props.poseGlasses(slide)
    else fall(props, fallTime)
    shadows.forEach((o) => (o.visible = q >= 0.52))
    trace.visible = spot.visible = t > 4.6 && t < 9.99
    trace.geometry.setDrawRange(0, Math.round(64 * slide) * 36)
    spot.position.copy(props.glasses.position)
    spot.position.y = 0.006
    props.stains.visible = blood && slide > 0
    drop.visible = blood && t > 1.3 && t < 2.07
    if (drop.visible) {
      const contact = props.glasses.localToWorld(point.set(0.0001, 0.001, -0.031))
      drop.position.set(1.965, 1.314, 0.56).lerp(contact, e(t, 1.3, 1.94))
      drop.scale.setScalar(0.0072)
    }
    props.knife.visible = knife || (heardRose && t > 11.98) || (witness && t >= 15)
    props.poseDoor(props.firstContact * e(t, 5.44, 6.3) + (1 - props.firstContact) * slide)
    bladeAt(props.knife, Math.min(fallTime, 0.6) + 0.4 * draw)
    props.knife.updateMatrixWorld()
    handle.set(0, 0.065, 0).applyMatrix4(props.knife.matrixWorld)
    blake.body.position.set(1.751, 0.017 + 0.132 * turn, 0.563)
    blake.body.rotation.z = PI * 0.5 * turn
    blake.head.rotation.z = -0.18 * turn
    const catchFrame = e(t, 1.37, 1.92) * (1 - e(t, 2.06, 2.72))
    const hand = new V(1.96 - 1.14 * turn, 0.816 - 0.69 * turn, 0.21).lerp(
      new V(2.37, 1.58, 0.505),
      catchFrame,
    )
    blake.pose(hand, new V(1.83 - 1.016 * turn, 0.84 - 0.724 * turn, 0.901))
    martin.body.position.set(2.505 - exit * 3.91, 0, 0.55 - 1.15 * e(t, 4.52, 5.89))
    martin.body.rotation.y = PI - 0.78 * e(t, 3.9, 5.7) + 0.78 * e(t, 5.7, 7) - 2.81 * e(t, 9, 10.56)
    martin.pose(
      knife && t < 3.21
        ? handle.clone().lerp(new V(2.42, 0.82, 0.785), e(t, 2, 3.21))
        : t > 13.8
          ? new V(-0.786, 1.21, -0.26)
          : null,
    )
    rose.body.visible = t > 7.88
    const advance = e(t, 8, 11.88)
    rose.body.position.set(3.94 - advance * 3.404, 0, 0.46 + 0.66 * e(t, 8.4, 10.41))
    rose.body.rotation.y = PI - 0.55 * e(t, 8, 9.28) - 1.02 * e(t, 10, 11.7)
    rose.body.scale.y = 1 - 0.358 * bend
    rose.chest.rotation.z = -0.89 * bend
    rose.head.rotation.z = -0.328 * bend
    rose.pose(props.knife.visible && t > 11.77 ? handle : null, t > 11.77 ? new V(0.35, 0.232, 0.705) : null)
    butler.body.visible = witness && t > 14
    butler.body.position.set(4.32 - 0.776 * e(t, 14, 16), 0, 0.37)
    butler.body.rotation.y = PI
    butler.pose()
    brassLight.intensity = 0
    let fov
    if (motive && time >= desk) {
      const pan = e(time - desk, 0, 3.5)
      lens.position.set(-1.65, 1.48, -0.59 - 0.2 * pan)
      point.set(-2.18, 0.83, -0.62 - 0.16 * pan)
      fov = 49
    } else if (!knife && t < 4.78) {
      const g = props.glasses.position
      point.copy(g)
      lens.position.set(g.x - 0.22, g.y + 0.14, g.z + 0.59)
      fov = 34
    } else if (t < 4.78) {
      const fallView = e(t, 1.96, 4.33)
      lens.position.set(2.123 - 0.348 * fallView, 1.465 + 0.242 * fallView, 1.782 - 0.031 * fallView)
      point.set(2.076 - 0.275 * fallView, 1.276 - 0.936 * fallView, 0.51)
      fov = 57 + 20 * fallView
    } else if (t < 9.43) {
      point.copy(props.glasses.position)
      point.y = 0.058
      const g = props.glasses.position
      const a = -props.door.rotation.y
      lens.position.set(
        g.x - 0.481 * Math.cos(a) - 0.145 * Math.sin(a),
        g.y + 0.192,
        g.z - 0.481 * Math.sin(a) + 0.145 * Math.cos(a),
      )
      brassLight.position.copy(lens.position)
      brassLight.intensity = 0.224
      point.z += 0.015
      point.y = 0.042
      fov = 27
    } else if (t < 11.98) {
      lens.position.set(-0.192, 1.39, 1.77)
      point.set(1.58, 0.855, 0.344)
      fov = 74
    } else if (t < 14.98) {
      lens.position.set(-0.458, 0.824, 0.014)
      point.set(0.419, 0.523 + draw * 0.11, 0.706)
      fov = 58
    } else {
      lens.position.set(-0.91, 1.399, 1.662)
      point.set(1.341, 0.716, 0.33)
      fov = 62
    }
    lens.lookAt(point)
    lens.aspect = innerWidth / innerHeight
    lens.fov = Math.min(99, fov * Math.max(1, 1.51 / lens.aspect))
    lens.updateProjectionMatrix()
    if (motive && time >= desk) return '수령증에는 로즈의 이름이, 은행 전표에는 마틴의 이름이 있었다.'
    if (t < 2.4) return knife ? '마틴이 서 있던 경의 가슴을 찔렀다.' : '경과 단둘이 있던 마틴의 안경이다.'
    if (t < 5.48)
      return blood ? '경의 가슴에서 튄 피가 안경테에 닿았다.' : '피 묻은 안경이 문 안쪽에 떨어졌다.'
    if (t < 9.58) return '로즈가 문을 열자 황동판이 안경을 밀었다.'
    if (t < 12.41) return '경은 이미 양탄자에 쓰러져 있었다.'
    if (t < 15)
      return heardRose ? '로즈는 아버지를 살리려고 칼을 뽑았다.' : '칼이 빠진 높이는 마루에서 한 뼘이었다.'
    return '집사가 문턱에서 본 것은 칼을 든 로즈였다.'
  }
  return {
    duration,
    step,
    dispose() {
      shadows.forEach((o) => (o.visible = true))
      stage.removeFromParent()
      const materials = new Set()
      stage.traverse((o) => {
        o.geometry?.dispose()
        if (o.material) materials.add(o.material)
      })
      materials.forEach((m) => m.dispose())
      lens.copy(saved)
      lens.updateMatrixWorld()
    },
  }
}
export function station() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(56, 1, 0.04, 96)
  scene.background = new T.Color('#fff0c6')
  scene.fog = new T.FogExp2('#f1d7aa', 0.064)
  const matte = (color) => new T.MeshStandardMaterial({ color, roughness: 0.65 })
  const iron = matte('#213433'),
    steel = matte('#665742'),
    wall = matte('#713825'),
    floor = matte('#605750')
  const milk = new T.MeshBasicMaterial({ color: '#fff1c3' }),
    trim = matte('#bc9052')
  const sun = new T.DirectionalLight('#ffdfad', 3.1)
  sun.position.set(-9, 10, -5)
  scene.add(sun, new T.HemisphereLight('#efeeee', '#a16c3b', 1.52))
  const sign = (x, y, z, w, h, name, size) => {
    const map = canvas(1536, 336, (c) => {
      c.fillStyle = '#142325'
      c.fillRect(0, 0, 1536, 336)
      c.strokeStyle = '#daba80'
      c.lineWidth = 6
      c.strokeRect(15, 15, 1506, 306)
      c.lineWidth = 2
      c.strokeRect(26, 26, 1484, 284)
      c.font = 'bold ' + size + 'px Georgia'
      c.fillStyle = '#ffedce'
      c.textAlign = 'center'
      c.fillText(name, 768, 168 + size * 0.31, 1415)
    })
    box(scene, iron, x, y, z, w + 0.072, h + 0.072, 0.077, 0.02)
    flat(scene, new T.MeshBasicMaterial({ map }), x, y, z + 0.041, w, h)
  }
  const roof = group(scene)
  const cast = canvas(1024, 1024, (c) => {
    c.fillStyle = '#b5a793'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 250000; i++) {
      const v = Math.random() * 0.295
      c.fillStyle = 'rgba(74,56,40,' + v + ')'
      c.fillRect(Math.random() * 1024, Math.random() * 1024, 1 + Math.random() * 4, 1 + Math.random() * 2)
    }
    for (let i = 0; i < 8; i++) {
      const x = (i % 2) * 128
      for (let j = -1; j < 4; j++) {
        c.strokeStyle = '#65564c'
        c.lineWidth = 2
        c.strokeRect(x + j * 256, i * 128, 256, 128)
        c.strokeStyle = '#c6b8a6'
        c.strokeRect(x + j * 256 + 2, i * 128 + 2, 252, 124)
      }
    }
  })
  cast.wrapS = cast.wrapT = T.RepeatWrapping
  cast.repeat.set(2.7, 20)
  cast.anisotropy = 8
  floor.map = cast
  floor.color.set('#d2bfb0')
  floor.roughness = 0.39
  const brick = cast.clone()
  brick.repeat.set(2.2, 24)
  wall.map = brick
  const shade = new T.MeshBasicMaterial({ map: contact, transparent: true, opacity: 0.8, depthWrite: false })
  const glow = canvas(192, 192, (c) => {
    const g = c.createRadialGradient(96, 96, 0, 96, 96, 96)
    g.addColorStop(0, '#ffeca4')
    g.addColorStop(0.19, '#ffc77a80')
    g.addColorStop(0.65, '#ffbe671d')
    g.addColorStop(1, '#ffbc6900')
    c.fillStyle = g
    c.fillRect(0, 0, 192, 192)
  })
  const glowMat = new T.SpriteMaterial({
    map: glow,
    blending: T.AdditiveBlending,
    opacity: 0.73,
    depthWrite: false,
  })
  const ambient = new T.PointLight('#ffb973', 5.4, 6.9)
  ambient.position.set(-1.86, 2.94, 0.68)
  scene.add(ambient)
  const banner = group(scene)
  const enamel = matte('#132d27'),
    lacquer = matte('#422925'),
    dark = matte('#170f0d')
  const glass = new T.MeshStandardMaterial({ color: '#483a27', roughness: 0.23, emissive: '#342912' })
  for (let i = 0; i < 4; i++) {
    const z = -3.9 - i * 13.6
    box(banner, enamel, 5.86, 1.334, z, 2.706, 2.99, 13.276, 0.092)
    box(banner, dark, 5.86, 2.964, z, 2.88, 0.42, 13.374, 0.191)
    box(banner, dark, 5.86, 0.046, z, 2.842, 0.166, 13.375, 0.034)
    for (const y of [0.283, 1.078, 1.167, 2.552, 2.736])
      box(banner, trim, 4.487, y, z, 0.069, 0.019, 13.076, 0.008)
    for (let j = -4; j <= 4; j++) {
      const at = z + j * 1.439
      box(banner, lacquer, 4.46, 1.854, at, 0.1, 1.243, 1.201, 0.049)
      box(banner, j % 4 === 1 ? milk : glass, 4.388, 1.857, at, 0.055, 1.108, 1.08, 0.023)
      box(banner, trim, 4.334, 2.176, at, 0.048, 0.049, 1.161)
      for (const d of [-1, 1]) {
        box(banner, trim, 4.467, 0.671, at + d * 0.592, 0.032, 0.537, 0.018)
        box(banner, trim, 4.467, 0.671 + d * 0.267, at, 0.032, 0.018, 1.201)
        box(banner, wall, 4.334, 1.86, at + d * 0.465, 0.053, 1.11, 0.138, 0.012)
      }
    }
  }
  for (const x of [-3, -1, 1, 3]) box(scene, iron, x, 5.41 - x * x * 0.047, -14, 0.047, 0.052, 44)
  box(scene, floor, 0, -0.144, -21, 9, 0.28, 66)
  box(scene, wall, -3.53, 2.39, -20, 0.4, 5.3, 68)
  box(scene, floor, 6, -0.624, -20, 3.4, 0.2, 68)
  for (const x of [5, 6.46]) box(scene, steel, x, -0.354, -20, 0.066, 0.13, 68)
  for (let i = 0; i < 100; i++) box(scene, iron, 5.72, -0.476, 8 - i * 0.59, 2.32, 0.082, 0.18)
  for (let i = 0; i < 65; i++) {
    box(scene, trim, 4.13, 0.002, 8 - i, 0.28, 0.01, 0.984)
    box(scene, steel, 0, 0, 8 - i, 8.54, 0.005, 0.009)
  }
  for (let i = 0; i < 14; i++) {
    const z = 5 - 4.3 * i
    for (const x of [-2.84, 3.3]) {
      const post = group(roof, x, 0, z)
      flat(roof, shade, x, 0.006, z, 1.382, 1.451).rotation.x = -PI / 2
      lathe(post, iron, 0, 0, 0, [
        [0.19, 0],
        [0.19, 0.12],
        [0.143, 0.14],
        [0.132, 0.64],
        [0.154, 0.66],
        [0.077, 0.775],
        [0.069, 3.56],
        [0.1, 3.62],
        [0.105, 3.87],
        [0.172, 3.95],
        [0.17, 4.04],
      ])
      for (const y of [0.22, 0.7, 3.62, 3.78]) cylinder(post, trim, 0, y, 0, y < 1 ? 0.151 : 0.113, 0.024)
      for (const s of [-1, 1]) {
        wire(
          post,
          iron,
          [
            [0, 3.15, 0],
            [0, 3.77, 0.403 * s],
            [0, 3.988, 1.44 * s],
          ],
          0.041,
        )
        rod(post, iron, [0, 3.27, 0], [x > 0 ? -1.19 : 1.19, 4.11, 0], 0.048)
      }
    }
    box(roof, iron, 0.12, 4.066, z, 6.4, 0.14, 0.133)
    for (let j = 0; j < 10; j++)
      rod(
        roof,
        steel,
        [-2.84 + j * 0.615, 4.11, z],
        [-2.84 + (j + 1) * 0.615, 4.11 + 0.94 * Math.sin(((j + 1) * PI) / 10), z],
        0.028,
      )
    wire(
      roof,
      iron,
      Array.from({ length: 11 }, (_, i) => [-2.84 + i * 0.615, 4.11 + 0.94 * Math.sin((i * PI) / 10), z]),
      0.069,
    )
    for (const y of [0.21, 1.08, 3.14, 3.38]) box(roof, wood, -3.242, y, z, 0.261, 0.082, 4.306, 0.009)
    for (let j = 0; j < 3; j++) box(roof, wood, -3.135, 1.31 + j * 0.586, z, 0.109, 0.051, 2.066, 0.008)
    box(roof, iron, -3.29, 1.54, z, 0.145, 3.08, 2.18)
    for (let j = -1; j <= 1; j++) box(roof, milk, -3.212, 1.921, z + 0.642 * j, 0.023, 1.53, 0.576)
    rod(roof, iron, [-1.88, 4, z], [-1.88, 3.2, z], 0.018)
    cylinder(roof, iron, -1.88, 3.22, z, 0.049, 0.165, 0.233)
    ball(roof, milk, -1.88, 3.08, z, 0.145, 0.187, 0.145)
    const halo = new T.Sprite(glowMat)
    halo.position.set(-1.88, 3.086, z + 0.11)
    halo.scale.setScalar(1.49)
    roof.add(halo)
    for (let j = 0; j < 4; j++)
      box(roof, wood, -2.46, 0.647 + j * 0.129, z + 0.218, 0.053, 0.116, 0.647, 0.011)
    flat(roof, shade, -2.192, 0.007, z + 0.211, 1.93, 1.5).rotation.x = -PI / 2
    for (let j = 0; j < 5; j++) box(roof, wood, -2.21, 0.477, z + 0.108 * j, 0.64, 0.058, 0.093, 0.009)
    for (const x of [-2.469, -1.992])
      for (const d of [0.03, 0.412]) cylinder(roof, iron, x, 0.225, z + d, 0.023, 0.456)
    for (const d of [-1, 1])
      rod(roof, iron, [0.28, d === 1 ? 5.05 : 4.14, z], [0.28, d === 1 ? 5.05 : 4.14, z - 4.31], 0.042)
  }
  for (const x of [-2.84, 3.3]) box(roof, iron, x, 4, -20, 0.12, 0.23, 64)
  for (const x of [-1.24, 1.68]) rod(roof, iron, [x, 4, 0.7], [x, 3.32, 0.7], 0.016)
  sign(0.22, 2.973, 0.7, 3.81, 0.78, 'M O R R O W F E N', 142)
  const c = group(scene, -1.896, 0, 0.508)
  for (const s of [-1, 1]) rod(c, iron, [s * 0.296, 0, 0.079], [s * 0.296, 1.48, 0], 0.021)
  sign(-1.896, 1.365, 0.586, 1.311, 0.295, 'E. HAWTHORNE', 159)
  return {
    scene,
    camera,
    step(t) {
      camera.position.set(1.21 - 0.76 * e(t, 0, 7), 1.582, 5.77 - 1.19 * e(t, 0, 7))
      camera.aspect = innerWidth / innerHeight
      camera.lookAt(0.085, 1.88, 0.67)
      camera.fov = Math.min(86, 56 * Math.max(1, 1.6 / camera.aspect))
      camera.updateProjectionMatrix()
    },
  }
}
