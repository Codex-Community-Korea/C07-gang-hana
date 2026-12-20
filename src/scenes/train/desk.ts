import { steam } from './steam'
import * as T from 'three'
import {
  room,
  group,
  box,
  ball,
  PI,
  cos,
  sin,
  tau,
  old,
  bright,
  gold,
  black,
  bone,
  combine,
  ring,
  paint,
  shadow,
  lathe,
  surface,
  wire,
  rod,
  cylinder,
  canvas,
  mesh,
  rand,
} from '../../engine/geometry/kit'
export function desk() {
  const lamp = group(room, 0.941, 0.768, 0.211)
  lamp.rotation.y = -0.57
  const metal = paint('#bd893f', 0.245, 0.82)
  const glass = paint('#10551d', 0.122, 0.14, undefined, {
    side: T.DoubleSide,
    emissive: 0x0a5516,
    emissiveIntensity: 0.48,
  })
  const compile = glass.onBeforeCompile
  glass.customProgramCacheKey = () => 'opal-glass'
  glass.onBeforeCompile = (s, r) => {
    compile(s, r)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 float edge=smoothstep(.321,.367,wearUV.y);
 float density=smoothstep(.1,.86,abs(dot(normal,normalize(vViewPosition))));
 float coat=mix(.33,1.09,density)*mix(.27,1.,edge);
 vec3 soft=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
 vec3 gloss=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
 // Trace the highlight to the window plane. Rays crossing a mullion
 // or passing through the wall cannot sample the bright sky.
 vec3 viewRay=reflect(-normalize(vViewPosition),normal);
 vec3 reflected=inverseTransformDirection(viewRay,viewMatrix);
 vec2 hit=cabinP.zy+reflected.zy*(1.19-cabinP.x)/max(.001,reflected.x);
 float jamb=max(.417-abs(hit.x+.87),.54-abs(hit.x-.64));
 float pane=min(jamb,min(hit.y-.805,1.99-hit.y));
 float bar=abs(hit.y-1.673)-.033;
 float skyshine=smoothstep(-.035,.028,min(pane,bar))*smoothstep(.02,.12,reflected.x);
 float fresnel=.045+.6*pow(1.-density,4.);
 float ripple=texture2D(wear,wearUV.xy*1.93).r-.5;
 vec3 glassLight=soft*coat*vec3(.57,.85,.62)*(1.+.23*ripple);
 outgoingLight=glassLight+totalEmissiveRadiance*(.15+.59*coat)+gloss*.91/(1.+.24*gloss);
 outgoingLight+=skyshine*(.37+fresnel)*vec3(.83,.974,1.03);
 if(!gl_FrontFacing)outgoingLight=vec3(.56,.48,.35)*(.32+totalEmissiveRadiance.g*8.)+gloss;
 #include <opaque_fragment>`,
    )
  }
  const shell = group(lamp)
  lathe(
    shell,
    metal,
    0,
    0,
    0,
    [
      [0, 0],
      [0.094, 0.001],
      [0.097, 0.005],
      [0.097, 0.014],
      [0.091, 0.017],
      [0.091, 0.022],
      [0.081, 0.025],
      [0.08, 0.029],
      [0.063, 0.034],
      [0.042, 0.047],
      [0.028, 0.063],
      [0.03, 0.068],
      [0.03, 0.072],
      [0.024, 0.073],
      [0.022, 0.089],
      [0.027, 0.094],
      [0.027, 0.099],
      [0.015, 0.103],
      [0.013, 0.138],
      [0.017, 0.143],
      [0.018, 0.149],
      [0.009, 0.154],
    ],
    72,
  )
  for (let [y, r] of [
    [0.017, 0.093],
    [0.025, 0.081],
    [0.067, 0.03],
    [0.099, 0.025],
    [0.137, 0.015],
  ])
    ring(shell, bright, 0, y, 0, r, 0.0016).rotation.x = PI / 2
  wire(
    shell,
    metal,
    [
      [0, 0.14, 0],
      [0, 0.222, -0.041],
      [0, 0.299, -0.082],
      [0, 0.34, -0.092],
    ],
    0.009,
    false,
    32,
    16,
  )
  for (let s of [-1, 1]) {
    wire(
      shell,
      metal,
      [
        [0, 0.341, -0.094],
        [s * 0.12, 0.341, -0.092],
        [s * 0.158, 0.341, -0.075],
        [s * 0.159, 0.341, -0.023],
        [s * 0.15, 0.341, -0.005],
        [s * 0.144, 0.341, 0],
      ],
      0.005,
      false,
      34,
      12,
    )
    rod(shell, old, [s * 0.122, 0.341, 0], [s * 0.157, 0.341, 0], 0.012, 24)
    ball(shell, bright, s * 0.14, 0.341, 0, 0.006, 0.014, 0.014)
  }
  const shade = (u: number, v: number) => {
    let a = 0.5 * PI + (v - 0.5) * 3.32,
      d = Math.pow(Math.abs(2 * u - 1), 8),
      k = Math.sqrt(1 - 0.996 * d)
    return [(u - 0.5) * 0.266, 0.303 + sin(a) * 0.111 * k + 0.037 * d, 0.084 * cos(a) * k + 0.003]
  }
  surface(shell, glass, 80, 48, shade)
  for (let v of [0, 1])
    wire(
      shell,
      old,
      Array.from({ length: 65 }, (_, i) => shade(i / 64, v)),
      0.0021,
      false,
      80,
    )
  for (const s of [-1, 1]) {
    cylinder(shell, metal, s * 0.129, 0.341, 0, 0.021, 0.012, 0.018, 32).rotation.z = PI / 2
    cylinder(shell, gold, s * 0.16, 0.341, 0, 0.009, 0.01, 0.01, 24).rotation.z = PI / 2
    ring(shell, bright, s * 0.135, 0.341, 0, 0.018, 0.0013).rotation.y = PI / 2
  }
  lathe(
    shell,
    metal,
    0,
    0.33,
    -0.091,
    [
      [0.01, 0],
      [0.014, 0.006],
      [0.014, 0.019],
      [0.009, 0.024],
      [0, 0.024],
    ],
    24,
  )
  rod(shell, old, [0.072, 0.341, -0.093], [0.073, 0.341, -0.04], 0.0045)
  const bulb = paint('#fff2cf', 0.16, 0, undefined, { emissive: 0xffdf9b, emissiveIntensity: 0.38 })
  ball(shell, bulb, 0, 0.343, 0, 0.096, 0.031, 0.03)
  const chain = group(lamp, 0.073, 0.341, -0.04)
  for (let i = 0; i < 30; i++) ball(chain, metal, 0, -i * 0.0051, 0, 0.0021, 0.0021, 0.0021, 8)
  ball(chain, gold, 0, -0.156, 0, 0.005, 0.009, 0.005)
  shadow(lamp, 0, 0.001, 0.003, 0.33, 0.33, 0.96)
  const light = new T.PointLight(0xffbe6a, 0, 1.28, 2)
  lamp.add(light)
  light.position.set(0, 0.294, 0.013)
  combine(shell)
  combine(chain)
  const tea = group(room, 0.976, 0.768, 0.554),
    cup = group(tea)
  const saucer = group(room, 0.976, 0.768, 0.554)
  saucer.rotation.y = tea.rotation.y = -0.48
  const foot = shadow(saucer, 0, 0.0105, 0, 0.108, 0.108, 0.93)
  tea.userData.contact = foot
  const gilding = paint('#e8af67', 0.411, 0.69)
  const china = paint('#e6d4be', 0.216, 0.05)
  const curve = (a: number[][]) => lathe(cup, china, 0, 0, 0, a, 72)
  lathe(
    saucer,
    china,
    0,
    0,
    0,
    [
      [0, 0.001],
      [0.042, 0.001],
      [0.044, 0.004],
      [0.082, 0.013],
      [0.085, 0.018],
      [0.081, 0.019],
      [0.043, 0.01],
      [0, 0.01],
    ],
    88,
  )
  curve([
    [0, 0.01],
    [0.032, 0.01],
    [0.032, 0.015],
    [0.027, 0.017],
    [0.03, 0.022],
    [0.043, 0.032],
    [0.051, 0.046],
    [0.055, 0.069],
    [0.059, 0.08],
    [0.06, 0.083],
    [0.058, 0.084],
    [0.055, 0.08],
    [0.049, 0.051],
    [0.042, 0.036],
    [0.031, 0.028],
    [0, 0.025],
  ])
  for (let [y, r] of [
    [0.013, 0.032],
    [0.0835, 0.059],
    [0.076, 0.0575],
    [0.056, 0.0537],
  ])
    ring(cup, gilding, 0, y, 0, r, 0.0009, 96).rotation.x = PI / 2
  wire(
    cup,
    china,
    [
      [0.054, 0.072, 0],
      [0.08, 0.079, 0],
      [0.088, 0.065, 0],
      [0.075, 0.048, 0],
      [0.042, 0.036, 0],
    ],
    0.005,
    false,
    35,
    12,
  )
  wire(
    cup,
    gold,
    [
      [0.058, 0.075, 0],
      [0.08, 0.083, 0],
      [0.092, 0.065, 0],
      [0.076, 0.045, 0],
      [0.047, 0.033, 0],
    ],
    0.001,
    false,
    35,
  )
  for (let [y, r] of [
    [0.019, 0.081],
    [0.01735, 0.076],
    [0.0102, 0.041],
  ])
    ring(saucer, gilding, 0, y, 0, r, 0.00068, 96).rotation.x = PI / 2
  const silver = paint('#d5d3bd', 0.145, 0.92)
  ball(saucer, silver, -0.028, 0.019, 0.059, 0.018, 0.003, 0.009)
  rod(saucer, silver, [-0.02, 0.019, 0.06], [0.091, 0.024, 0.063], 0.0024)
  ball(saucer, silver, 0.081, 0.024, 0.063, 0.018, 0.002, 0.005)
  for (let i = 0; i < 20; i++) {
    let p = group(cup)
    p.rotation.y = (tau * i) / 20
    let q = group(saucer)
    q.rotation.y = p.rotation.y
    wire(
      q,
      old,
      [
        [-0.009, 0.0173, 0.073],
        [0, 0.0156, 0.065],
        [0.009, 0.0173, 0.073],
      ],
      0.00045,
      false,
      9,
      4,
    )
    for (let s of [-1, 1]) {
      const leaf = ball(p, old, 0.003 * s, 0.066, 0.055, 0.0012, 0.0022, 0.00053, 8)
      leaf.rotation.z = -s * 0.89
    }
    wire(
      p,
      old,
      [
        [-0.008, 0.073, 0.056],
        [0, 0.068, 0.056],
        [0.008, 0.073, 0.056],
      ],
      0.00057,
      false,
      9,
      4,
    )
    ball(p, old, 0, 0.064, 0.055, 0.0015, 0.002, 0.001, 6)
  }
  const liquid = group(tea, 0, 0.068, 0)
  const brew = canvas(512, 512, (c) => {
    const g = c.createRadialGradient(214, 228, 12, 256, 256, 248)
    g.addColorStop(0, '#602402')
    g.addColorStop(0.68, '#893606')
    g.addColorStop(0.95, '#ab5920')
    g.addColorStop(1, '#e49242')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 200; i++) {
      const a = i * 77.31,
        r = 238 + sin(i * 0.64) * 3,
        b = 0.63 + 1.7 * cos(i * 0.947) ** 4
      c.beginPath()
      c.arc(256 + cos(a) * r, 256 + sin(a) * r, b, 0, tau)
      c.fillStyle = '#692610'
      c.fill()
      c.strokeStyle = '#ffcb82'
      c.stroke()
    }
  })
  const teaMat = paint('#9e6840', 0.29, 0.018, brew)
  cylinder(liquid, teaMat, 0, -0.001, 0, 0.0534, 0.002, 0.052, 96)
  for (let i = 0; i < 16; i++) {
    let a = 0.55 + sin(i * 4.23) * 0.28,
      r = 0.0506 - 0.0004 * (i % 4)
    ball(liquid, teaMat, cos(a) * r, 0, sin(a) * r, 0.0003 + 0.00045 * sin(i) ** 2, 0.00034, 0.00055, 8)
  }
  ring(liquid, paint('#793105', 0.14, 0.2), 0, 0, 0, 0.052, 0.00087).rotation.x = PI / 2
  shadow(saucer, 0, 0.0008, 0, 0.249, 0.247, 0.94)
  shadow(saucer, -0.002, 0.00073, -0.001, 0.145, 0.145, 0.99)
  combine(saucer)
  combine(cup)
  return { lamp, tea, saucer, liquid, glass, bulb, light, chain, vapour: steam(liquid) }
}
export function pocket() {
  const watch = group(room, 0.289, 0.779, 0.476)
  watch.rotation.order = 'YXZ'
  watch.rotation.set(-PI / 2, -1.452, 0)
  const body = group(watch)
  const rim = paint('#dfaf62', 0.208, 0.86),
    ink = paint('#152129', 0.24, 0.62)
  const dial = canvas(1024, 1024, (c) => {
    c.translate(512, 512)
    const g = c.createRadialGradient(0, 0, 110, 0, 0, 510)
    g.addColorStop(0, '#fff7de')
    g.addColorStop(0.85, '#e6dcc4')
    g.addColorStop(1, '#b6a480')
    c.fillStyle = g
    c.fillRect(-512, -512, 1024, 1024)
    function circle(r: number, w: number) {
      c.lineWidth = w
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.stroke()
    }
    c.strokeStyle = c.fillStyle = '#28170f'
    c.textAlign = 'center'
    circle(485, 4)
    circle(463, 1)
    circle(432, 3)
    circle(315, 1)
    for (let i = 0; i < 60; i++) {
      c.fillRect(-2, -481, i % 5 ? 3 : 7, i % 5 ? 22 : 44)
      if (i % 5 === 0) {
        c.font = 'bold 85px Georgia'
        let a = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5]
        c.fillText(a, 0, -341, 165)
      }
      c.rotate(tau / 60)
    }
    c.font = 'bold 31px Georgia'
    c.fillText('W.  A.  BELL', 0, -184)
    c.font = '18px Georgia'
    c.fillText('V E Y R H O L T', 0, -146)
    c.font = 'italic 22px Georgia'
    c.fillText('No.  3187', 0, -104)
    c.translate(0, 202)
    circle(109, 3)
    circle(103, 1)
    for (let i = 0; i < 60; i++) {
      c.fillRect(-1, -101, 2, i % 5 ? 8 : 13)
      c.rotate(tau / 60)
    }
    c.font = '18px Georgia'
    c.fillText('60', 0, -66)
    c.fillText('30', 0, 80)
    c.fillText('15', 70, 7)
    c.fillText('45', -70, 7)
  })
  const crest = canvas(768, 768, (c) => {
    c.fillStyle = '#d0a45e'
    c.fillRect(0, 0, 768, 768)
    c.translate(384, 384)
    for (let i = 0; i < 160; i++) {
      c.strokeStyle = '#85562d99'
      c.lineWidth = 1.5
      c.beginPath()
      c.ellipse(0, 246, 36, 118, PI / 4, 0, tau)
      c.stroke()
      c.rotate(tau / 160)
    }
    for (let r of [187, 198, 365, 372]) {
      c.strokeStyle = '#7f5628'
      c.lineWidth = 4
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.stroke()
    }
    c.fillStyle = '#493019'
    c.font = 'italic bold 111px Georgia'
    c.textAlign = 'center'
    c.fillText('E. H.', 0, 31)
    c.font = '32px Georgia'
    c.fillText('1 8 8 6', 0, 98)
  })
  const engraving = paint('#ffffff', 0.36, 0.69, crest, { bumpMap: crest, bumpScale: 0.00018 })
  function disc(p, m, r, z, flip = false) {
    const a = mesh(p, new T.CircleGeometry(r, 112), m, 0, 0, z)
    if (flip) a.rotation.y = PI
    return a
  }
  const R = 0.034
  cylinder(body, rim, 0, 0, 0, R, 0.009, R, 112).rotation.x = PI / 2
  for (let z of [-0.0045, 0.0045]) ring(body, bright, 0, 0, z, 0.0324, 0.0018, 96)
  for (let i = 0; i < 124; i++)
    ball(body, old, R * cos((i * tau) / 124), R * sin((i * tau) / 124), 0, 0.00063, 0.00063, 0.0025, 6)
  ring(body, old, 0, 0, 0.005, 0.0298, 0.0011, 96)
  disc(body, paint('#ffffff', 0.48, 0, dial), 0.0297, 0.00505)
  disc(body, engraving, 0.031, -0.00462, true)
  const crystal = paint('#d9ecf7', 0.078, 0.57, undefined, {
    transparent: true,
    opacity: 0.118,
    depthWrite: false,
  })
  ball(body, crystal, 0, 0, 0.0066, 0.0297, 0.0297, 0.002, 48).castShadow = false
  for (let [len, rot, z] of [
    [0.018, 1.01, 0.0056],
    [0.026, -1.18, 0.0062],
  ]) {
    let hand = group(body, 0, 0, z)
    hand.rotation.z = rot
    box(hand, ink, 0, len * 0.41, 0, 0.00128, len * 1.18, 0.00038, 0.00018)
    ring(hand, ink, 0, len * 0.7, 0, 0.002, 0.00063)
  }
  const needle = group(watch, 0, -0.01172, 0.00549)
  box(needle, ink, 0, 0.00185, 0, 0.00028, 0.0068, 0.00021)
  ball(body, rim, 0, 0, 0.00681, 0.00164, 0.00164, 0.00065)
  cylinder(body, rim, 0, 0.035, 0, 0.0029, 0.006)
  ball(body, rim, 0, 0.039, 0, 0.0045, 0.003, 0.0045)
  for (let i = 0; i < 26; i++) {
    let a = (i * tau) / 26
    ball(body, bright, 0.00427 * cos(a), 0.039, 0.00427 * sin(a), 0.00039, 0.00216, 0.00039, 8)
  }
  for (let y of [0.0339, 0.036, 0.0415]) ring(body, old, 0, y, 0, 0.00319, 0.00041, 32).rotation.x = PI / 2
  ring(body, rim, 0, 0.042, 0, 0.0083, 0.0014)
  const cover = group(watch, -0.0327, 0, 0.0078)
  let cap = group(cover, 0.0327, 0, 0)
  cylinder(cap, rim, 0, 0, 0, 0.033, 0.002, 0.033, 96).rotation.x = PI / 2
  disc(cap, engraving, 0.032, 0.00109)
  disc(cap, engraving, 0.0316, -0.00109, true)
  ring(cap, bright, 0, 0, 0, 0.032, 0.00155)
  cylinder(body, rim, -0.033, 0, 0.006, 0.0019, 0.016)
  for (let y of [-0.0077, -0.003, 0.003, 0.0077])
    ring(body, old, -0.033, y, 0.006, 0.00192, 0.00016, 24).rotation.x = PI / 2
  for (let z of [0.0013, -0.0013]) {
    ring(cap, old, 0, 0, z, 0.0304, 0.00036, 96)
    ring(cap, bright, 0, 0, z, 0.0157, 0.00027, 96)
  }
  cover.rotation.y = -1.88
  const links = group(room)
  const linkAlloy = paint('#dfaa65', 0.42, 0.74)
  const bow = watch.localToWorld(new T.Vector3(0, 0.0502, 0))
  const track = new T.CatmullRomCurve3([
    bow,
    ...[
      [0.354, 0.776, 0.465],
      [0.374, 0.7704, 0.469],
      [0.393, 0.7703, 0.492],
      [0.383, 0.7702, 0.548],
      [0.33, 0.7701, 0.586],
      [0.282, 0.77, 0.655],
      [0.299, 0.77, 0.697],
      [0.344, 0.77, 0.708],
      [0.374, 0.77, 0.703],
    ].map((a) => new T.Vector3(...a)),
  ])
  for (let i = 0; i < 96; i++) {
    let a = track.getPointAt(i / 95),
      d = track.getTangentAt(i / 95)
    let l = ring(links, i % 4 ? linkAlloy : old, a.x, a.y, a.z, 0.00295, 0.00085, 16)
    l.scale.x = 1.44
    l.rotation.order = 'YXZ'
    l.rotation.y = Math.atan2(-d.z, d.x)
    l.rotation.x = i % 2 ? 0.24 : 1.44
  }
  ring(links, old, 0.378, 0.771, 0.703, 0.006, 0.001).rotation.x = PI / 2
  let catchHook = group(links, 0.383, 0.771, 0.704)
  catchHook.rotation.y = -0.21
  rod(catchHook, rim, [0, 0, 0], [0.013, 0, 0], 0.0018)
  wire(
    catchHook,
    rim,
    [
      [0.011, 0, 0],
      [0.016, 0, -0.003],
      [0.022, 0, -0.002],
      [0.023, 0, 0.002],
      [0.019, 0, 0.004],
      [0.014, 0, 0.003],
    ],
    0.0012,
  )
  const contact = shadow(room, 0.289, 0.7719, 0.476, 0.103, 0.1, 0.99)
  combine(links)
  combine(body)
  combine(cover)
  const moving: { p: T.BufferAttribute; index: number; rest: number; drop: number }[] = []
  links.traverse((mesh: any) => {
    if (!mesh.isMesh || mesh.parent !== links) return
    const p = mesh.geometry.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const d = Math.hypot(p.getX(i) - bow.x, p.getZ(i) - bow.z)
      if (d < 0.034)
        moving.push({
          p,
          index: i,
          rest: p.getY(i),
          drop: 0.005 * (1 - T.MathUtils.smoothstep(d, 0.006, 0.034)),
        })
    }
  })
  function envelopeUnderWatch(present: boolean) {
    const delta = present ? 0 : 0.005
    contact.position.y = present ? 0.7719 : 0.7678
    watch.position.y = 0.779 - delta
    const buffers = new Set<T.BufferAttribute>()
    for (const { p, index, rest, drop } of moving) {
      p.setY(index, rest - (present ? 0 : drop))
      buffers.add(p)
    }
    buffers.forEach((p) => {
      p.needsUpdate = true
    })
  }
  return { watch, body, cover, needle, links, contact, envelopeUnderWatch }
}
