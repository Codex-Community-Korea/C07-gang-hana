import * as T from 'three'
import {
  group,
  ball,
  lathe,
  ring,
  wire,
  PI,
} from '../engine/geometry/kit'
import { collapse, events } from '../cases/blake/motion'
import { likeness, tailoring, trousers } from '../scenes/station/crowd'
import { studySound } from './studySound'
import { fall, bladeAt } from './trace'
const V = T.Vector3,
  e = T.MathUtils.smoothstep
function actor(parent, role, tone, faces) {
  const rose = role === 'rose',
    master = role === 'blake',
    butler = role === 'butler'
  const body = group(parent),
    chest = group(body, 0, 0.853, 0)
  const coat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthFunc: T.EqualDepth,
    uniforms: { tint: { value: new T.Color(tone) } },
    vertexShader: `varying vec3 n,v;
  varying float value;
  void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;
   value=1.;
   #ifdef USE_COLOR
   value=.16+1.75*sqrt(dot(color.rgb,vec3(.3,.59,.11)));
   #endif
  }`,
    fragmentShader: `varying float value; varying vec3 n,v;uniform vec3 tint;
  void main(){vec3 N=normalize(n);float rim=pow(1.-clamp(abs(dot(normalize(v),N)),0.,1.),3.);
   float sky=.49+.22*dot(N,vec3(-.4,.7,.2))+.64*rim;
   gl_FragColor=vec4(tint*sky*1.31*value,.51+.25*rim);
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
    form(chest, coat, [[0.16, 0.04], [0.14, 0.2], [0.19, 0.4], [0.205, 0.52], [0.145, 0.58], [0.066, 0.62]])
    form(chest, dark, [[0.147, 0.17], [0.146, 0.22]])
    for (let i = 0; i < 6; i++) ball(chest, light, 0.137, 0.325 + i * 0.037, 0, 0.006)
  } else {
    const suit = group(chest, 0, -0.853, 0)
    suit.rotation.y = PI / 2
    tailoring(suit, coat, dark, light, false, master ? 3 : 7, light)
    const wool = coat.clone()
    wool.uniforms.tint.value.multiplyScalar(0.75)
    for (const side of [-1, 1]) {
      const leg = group(body, 0, 0.82, side * 0.092)
      leg.rotation.y = PI / 2 - side * (master ? 0.16 : 0.085)
      trousers(leg, wool)
      for (const shoe of leg.children.slice(1)) shoe.material = dark
    }
  }
  const head = group(chest, 0.018, 0.661, 0)
  const face = group(head, 0, 0.105, 0)
  face.rotation.y = PI / 2
  face.scale.set(rose ? 0.00091 : master ? 0.00109 : 0.001, rose ? 0.00094 : 0.001, 0.001)
  const skin = light.clone()
  skin.vertexColors = true
  const model = new T.Mesh(faces[+rose], skin)
  model.position.set(0, -147, -2)
  face.add(model)
  for (const s of [-1, 1]) {
    if (master || butler)
      wire(face, dark, [[0, -43, 98], [s * 14, -46, 94], [s * 32, -49, 86], [s * 41, -46, 82]], master ? 7 : 5)
    if (rose) ball(face, dark, s * 63, 48, -16, 28, 40, 84).rotation.z = -s * 0.58
  }
  if (rose) ball(face, dark, 0, 5, -102, 56, 58, 48)
  const arms = [-1, 1].map((s) => {
    const shoulder = new V(0, 0.523, (rose ? 0.176 : 0.202) * s)
    const arm = lathe(chest, coat, 0, 0, 0, [
      [0.003, -0.675], [0.049, -0.61], [0.064, -0.51], [0.068, -0.44],
      [0.064, -0.405], [0.071, -0.37], [0.069, -0.306], [0.08, 0.045],
      [0.084, 0.326], [0.079, 0.466], [0.066, 0.575], [0.039, 0.65], [0, 0.674],
    ], 22)
    const sleeve = lathe(chest, coat, 0, 0, 0, [
      [0.039, -0.511], [0.056, -0.51], [0.058, -0.484], [0.055, -0.441],
      [0.058, -0.141], [0.068, 0.198], [0.064, 0.29], [0.07, 0.34],
      [0.065, 0.382], [0.067, 0.443], [0.064, 0.537], [0.051, 0.636], [0, 0.71],
    ], 22)
    const cuff = lathe(chest, light, 0, 0, 0, [
      [0.028, -0.4], [0.034, -0.28], [0.036, 0.14], [0.047, 0.15],
      [0.048, 0.46], [0.045, 0.59], [0.032, 0.59],
    ], 18)
    const hand = group(chest)
    const grip = group(hand)
    const size = rose ? 0.88 : 1
    grip.scale.setScalar(size)
    ball(grip, light, 0, 0, 0, 0.042, 0.056, 0.024, 14)
    ball(grip, light, 0.033, 0.004, -0.016 * s, 0.016, 0.039, 0.014, 12).rotation.x = s * 0.5
    const fingers = group(grip, 0, -0.031, 0)
    for (let i = 0; i < 4; i++) {
      const x = 0.028 - i * 0.018
      const length = [0.064, 0.072, 0.065, 0.052][i]
      const finger = group(fingers, x, 0, 0)
      finger.rotation.z = x * 2.7
      ball(finger, light, 0, -length * 0.24, -s * 0.006, 0.01, length * 0.42, 0.011, 9).rotation.x = s * 0.34
      ball(finger, light, 0, -length * 0.77, -s * 0.023, 0.009, length * 0.35, 0.009, 9).rotation.x = s * 0.68
    }
    const mid = new V()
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
      if (master) bend.lerp(new V(-0.18, 0, s).projectOnPlane(d).normalize(), e(body.rotation.z, 0.76, 1.5))
      mid.lerpVectors(shoulder, end, 0.5)
        .addScaledVector(bend, Math.sqrt(Math.max(0, 0.106 - length * length * 0.25)))
      const wrist = mid.clone().lerp(end, 0.76)
      join(arm, mid, shoulder)
      join(sleeve, wrist, mid)
      join(cuff, end, wrist)
      hand.position.copy(end)
      hand.quaternion.copy(cuff.quaternion)
      grip.rotation.y = s * (master ? 0.45 : 0.12)
      fingers.rotation.x = s * (point && !master ? 1.54 : 0.18)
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
  const faces = likeness()
  const blake = actor(stage, 'blake', '#fad093', faces),
    martin = actor(stage, 'martin', '#dd9270', faces)
  const rose = actor(stage, 'rose', '#a5e9e4', faces),
    butler = actor(stage, 'butler', '#e3deca', faces)
  const depth = new T.MeshBasicMaterial({ transparent: true, colorWrite: false, blending: T.NoBlending })
  const twoSided = depth.clone()
  twoSided.side = T.DoubleSide
  twoSided.forceSinglePass = true
  const parts = []
  stage.traverse((object) => {
    if (object.isMesh) parts.push(object)
  })
  for (const part of parts) {
    part.material.forceSinglePass = true
    const surface = new T.Mesh(part.geometry, part.material.side === T.DoubleSide ? twoSided : depth)
    surface.renderOrder = 20
    part.renderOrder = 21
    part.add(surface)
  }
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
  const sounds = studySound(snd)
  let beat = 0
  const cues = [
    knife && [events.strike / 0.117, 'strike', 0.08],
    blood && [1.94, 'stain', 0.13],
    [events.impact / 0.117, 'impact', 0.07],
    [5.44, 'open', 0.24],
    [6.3, 'contact', 0.08],
    [8.84, 'step', 0.21],
    [9.69, 'step', 0.1],
    [10.53, 'step', -0.05],
    withdrawal && [13.85, 'withdraw', -0.08],
    witness && [15, 'step', 0.29],
  ].filter(Boolean)
  if (!snd.muted) snd.sound('memory')
  function step(time) {
    const t = !withdrawal && witness && time >= end ? time + 3 : time
    const fallTime = Math.min(0.659, t * 0.117),
      slide = e(t, 6.3, 9.7)
    const q = slide > 0 ? 0.68 + slide * 0.32 : fallTime
    const turn = collapse(fallTime),
      exit = e(t, 4.86, 8.31),
      bend = e(t, 10.6, 12.25),
      draw = e(t, 12.38, 14.48)
    while (beat < cues.length && t >= cues[beat][0]) {
      const [at, action, pan] = cues[beat++]
      if (t - at < 0.25) sounds.play(action, false, pan)
    }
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
    bladeAt(props.knife, Math.min(fallTime, 0.659) + 0.301 * draw)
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
  }
  const lines = [
    knife
      ? [2.4, 84, 4.14, '마틴이 서 있던 경의 가슴을 찔렀다.']
      : [2.4, 85, 3.68, '경과 단둘이 있던 마틴의 안경이다.'],
    blood
      ? [5.48, 86, 3.86, '경의 가슴에서 튄 피가 안경테에 닿았다.']
      : [5.48, 87, 3.31, '피 묻은 안경이 문 안쪽에 떨어졌다.'],
    [9.58, 88, 4.1, '로즈가 문을 열자 황동판이 안경을 밀었다.'],
    [withdrawal ? 12.41 : end, 89, 3.44, '경은 이미 양탄자에 쓰러져 있었다.'],
  ]
  if (withdrawal) lines.push(heardRose
    ? [end, 90, 3.08, '로즈는 아버지를 살리려고 칼을 뽑았다.']
    : [end, 91, 3.37, '칼이 빠진 높이는 마루에서 한 뼘이었다.'])
  if (witness) lines.push([desk, 92, 3.61, '집사가 문턱에서 본 것은 칼을 든 로즈였다.'])
  if (motive) lines.push([duration, 93, 3.58, '수령증에는 로즈의 이름이, 은행 전표에는 마틴의 이름이 있었다.'])
  return {
    lines,
    step,
    dispose() {
      shadows.forEach((o) => (o.visible = true))
      stage.removeFromParent()
      const geometries = new Set()
      const materials = new Set()
      stage.traverse((o) => {
        if (o.geometry) geometries.add(o.geometry)
        if (o.material) materials.add(o.material)
      })
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      lens.copy(saved)
      lens.updateMatrixWorld()
    },
  }
}
export { station } from '../scenes/station/platform'
