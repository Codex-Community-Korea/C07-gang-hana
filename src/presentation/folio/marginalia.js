import * as T from 'three'
import { ink } from './ink'
import writing from './assets/Notes.woff2?inline'
import { doorAt, events, slide } from '../../cases/blake/motion'
import { bladeAt } from '../../gameplay/trace'
const V = T.Vector3,
  { smoothstep: step, clamp } = T.MathUtils
const feather = new FontFace('VHNotes', 'url(' + writing + ')')
document.fonts.add(feather)
const ready = feather.load().catch(() => null)
const depthTest = `
 uniform sampler2D depth;
 uniform vec2 size;
 uniform float nearPlane;
 void clipInk(){
  float z=texture2D(depth,gl_FragCoord.xy/size).x;
  float actual=nearPlane/max(.0000001,1.-gl_FragCoord.z);
  float surface=nearPlane/max(.0000001,1.-z);
  if(actual>surface+.002+.0009*surface)discard;
 }`
const uniforms = () => ({ depth: ink.depth, size: ink.size, nearPlane: ink.near })
function inscription(parent, key, lines, place, width, orientation) {
  const anchor = new T.Object3D()
  anchor.name = 'Ink on ' + key
  anchor.position.fromArray(place)
  anchor.rotation.set(...orientation, 'YXZ')
  parent.add(anchor)
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d')
  const texture = new T.CanvasTexture(c)
  texture.anisotropy = 8
  ready.then(() => {
    const font = '116px VHNotes,serif'
    ctx.font = font
    ctx.letterSpacing = '6px'
    const measure = Math.ceil(Math.max(...lines.map((t) => ctx.measureText(t).width)))
    c.width = measure + 225
    c.height = lines.length * 169 + 133
    ctx.font = font
    ctx.letterSpacing = '6px'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, c.width, c.height)
    for (let i = 0; i < lines.length; i++) {
      const x = c.width * 0.5,
        y = 151 + 169 * i
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(measure * 0.61 + 55, 152)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#c00000')
      g.addColorStop(0.48, '#950000')
      g.addColorStop(1, '#00000000')
      ctx.fillStyle = g
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
      ctx.shadowColor = '#f00000'
      ctx.shadowBlur = 16
      ctx.fillStyle = '#ffff00'
      ctx.fillText(lines[i], x, y)
      ctx.shadowBlur = 0
      ctx.strokeStyle = '#ffff00'
      ctx.lineWidth = 1.61
      ctx.strokeText(lines[i], x, y)
    }
    texture.needsUpdate = true
    anchor.scale.set(
      (width * c.width) / measure,
      ((width * c.height) / measure) * (key === 'G' || key === 'F' ? 1.29 : 1),
      key === 'D' ? 0.043 : 0.008,
    )
  })
  return (f) => {
    if (!f) return
    anchor.updateWorldMatrix(true, false)
    ink.decal.value = texture
    ink.receiver.value.copy(anchor.matrixWorld).invert()
    ink.stroke.value.set(f, lines.length)
  }
}
function scrape(scene, point, tint, width) {
  const positions = [],
    uv = [],
    idx = []
  const up = new V(0, 1, 0)
  for (let i = 0; i <= 192; i++) {
    const t = i / 192,
      p = point(t),
      q = point(clamp(t + 0.001, 0, 1)),
      before = point(clamp(t - 0.001, 0, 1))
    const side = q.sub(before).normalize().cross(up)
    const b = width * (0.99 + 0.17 * Math.sin(i * 0.43) + 0.086 * Math.sin(i * 2.1))
    for (const sign of [-1, 1]) {
      const a = p.clone().addScaledVector(side, b * sign + width * 0.077 * Math.sin(2.2 * i))
      positions.push(a.x, 0.00143, a.z)
      uv.push(t, sign)
    }
    const j = i * 2
    if (i) idx.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { ...uniforms(), from: { value: 1 }, colour: { value: new V(...tint) }, amount: { value: 0 } },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      depthTest +
      `
   varying vec2 st;uniform vec3 colour;uniform float from,amount;
   void main(){
    clipInk();
    float tooth=fract(sin(dot(floor(vec2(957.,31.)*st),vec2(11.894,76.73)))*13773.541);
    float wet=exp(-abs(st.y)*3.6)+exp(-abs(st.y-.32)*18.)*.26;
    float ends=smoothstep(from,from+.043,st.x)*(1.-smoothstep(.95,1.,st.x));
    gl_FragColor=vec4(colour,amount*ends*wet*(.61+tooth*.39));
   }`,
  })
  const trace = new T.Mesh(geo, mat)
  trace.visible = false
  scene.add(trace)
  return (t, a) => {
    trace.visible = t < 1 && a > 0
    mat.uniforms.from.value = t
    mat.uniforms.amount.value = a
  }
}
function impression(scene, src) {
  const mat = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    transparent: true,
    uniforms: { ...uniforms(), strength: { value: 0 } },
    vertexShader: `varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      depthTest +
      `
 varying vec3 n;uniform float strength;
 void main(){
  clipInk();
  float k=1.-abs(normalize(n).z);
  gl_FragColor=vec4(mix(vec3(.48,.171,.085),vec3(.998,.842,.656),k),strength*(.4+.6*k));
 }`,
  })
  const ghost = src.clone()
  ghost.traverse((o) => {
    if (!o.isMesh) return
    if (o.material.depthWrite === false) o.visible = false
    o.material = mat
  })
  scene.add(ghost)
  ghost.visible = false
  return (strength, pose) => {
    ghost.visible = strength > 0.005
    if (ghost.visible) {
      mat.uniforms.strength.value = strength
      pose(ghost)
    }
  }
}
export const passages = {
  G: [
    events.impact,
    ['피 묻은 안경이 떨어졌다.', '잠시 뒤 옆으로 밀렸다.'],
    [2.474, 0.001, 0.648],
    1.041,
    [-Math.PI / 2, -Math.PI / 2, 0],
  ],
  D: [events.contact, ['서재 문이 안쪽으로 열렸다.'], [-0.022, 0.594, 0.561], 0.914, [0, -Math.PI / 2, 0]],
  F: [
    events.stain,
    ['바닥에 떨어지기 전부터', '안경테에 피가 묻어 있었다.'],
    [2.474, 0.001, 0.648],
    1.073,
    [-Math.PI / 2, -Math.PI / 2, 0],
  ],
  K: [0.356, ['칼이 꽂힌 채로', '쓰러졌군.'], [1.925, 2.187, 2.999], 1.282, [0, Math.PI, 0]],
}
export function marginalia(study) {
  const scene = new T.Scene(),
    props = study.props,
    lens = study.lens
  ink.notes = scene
  const phrases = Object.fromEntries(
    Object.entries(passages).map(([id, [at, ...spec]]) => [
      id,
      { at, paint: inscription(id === 'D' ? props.door : study.study, id, ...spec), f: 0 },
    ]),
  )
  const glasses = scrape(scene, props.trace, [0.54, 0.158, 0.074], 0.0098)
  const sweep = scrape(scene, props.sweep, [0.918, 0.686, 0.415], 0.0082)
  const ghost = impression(scene, props.knife)
  const air = impression(scene, props.glasses)
  props.poseGlasses(0)
  const start = props.glasses.position.clone()
  props.poseGlasses(1)
  const stain = impression(scene, study.props.knife)
  return function (id, v, dt, age, drop) {
    const amt = step(ink.amount, 0.61, 0.96)
    ink.stroke.value.x = 0
    for (const [key, q] of Object.entries(phrases)) {
      q.f = id === key ? clamp(q.f + dt * (v < q.at ? 1.37 : -2.18), 0, 1) : 0
      q.paint(q.f * amt)
    }
    const g = id === 'G',
      d = id === 'D',
      f = id === 'F',
      k = id === 'K'
    const other = ink.marked.has('G') && (!id || d),
      otherD = ink.marked.has('D') && (!id || g)
    const gCut = g || f ? slide(v) : 0
    glasses(gCut, amt * (g || f ? 0.936 : other ? 0.56 : 0))
    sweep(d ? doorAt(v, props.firstContact) : 0, amt * (d ? 0.886 : otherD ? 0.624 : 0))
    ghost(k ? amt * 0.59 * (1 - step(v, 0.3, 0.51)) : 0, (obj) => bladeAt(obj, 0.595))
    air(g || f ? amt * 0.55 * (1 - step(v, 0.38, events.impact)) : 0, (obj) => {
      obj.position.copy(start)
      obj.rotation.set(0, -0.344, 0)
    })
    stain(f ? amt * 0.447 * (1 - step(v, events.strike, events.stain)) : 0, (obj) => bladeAt(obj, 0.211))
  }
}
