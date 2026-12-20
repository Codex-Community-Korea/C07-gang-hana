import * as T from 'three'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import { archive } from './archive'
import { telephone } from './telephone'
import { typewriter } from './typewriter'
import { writingDesk } from './table'
import { readingLamp } from './lamp'
import { finishes } from './workshop'
import { moth } from './moth'
import { paint, rng, tex } from '../folio/materials'

function halo(scene) {
  const c = paint(256, 256, 1)
  const g = c.createRadialGradient(128,128,0,128,128,128)
  for (const [t,col] of [[0,'#ffebbdad'],[0.19,'#ffbe6938'],[0.5,'#ffa24213'],[1,'#ffad4100']])
    g.addColorStop(t,col)
  c.fillStyle = g
  c.fillRect(0,0,256,256)
  const glow = new T.Sprite(new T.SpriteMaterial({
    map: tex(c), blending: T.AdditiveBlending, depthWrite: false,
  }))
  glow.position.set(-561, 119, 282)
  glow.scale.set(630, 482, 1)
  scene.add(glow)
  return glow
}

function motes(scene, clock) {
  const rand = rng(19)
  const seeds = new Float32Array(218 * 3)
  for (let i=0; i<seeds.length; i++) seeds[i] = rand()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const material = new T.ShaderMaterial({
    uniforms: { time: clock },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      uniform float time;
      varying float glow;
      void main(){
        float seed=position.x*315.;
        float u=fract(position.z+time*(.014+.018*position.y));
        vec3 p=vec3(position.x*1660.-830.,position.y*930.-290.,u*486.);
        p.xy+=vec2(37.*sin(seed+time*.47),23.*cos(seed+time*.36));
        float pool=1.-smoothstep(80.,540.,length(p.xy-vec2(-510.,168.)));
        float beam=1.-smoothstep(30.,160.,abs(dot(p.xy,vec2(.8,-.6))-294.));
        glow=(.08+.78*pool+.39*beam)*sin(3.14159*u)*(.68+.32*sin(seed+1.5*time));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=2.3+3.8*pow(position.y,3.)+3.*u*u;
      }`,
    fragmentShader: `
      varying float glow;
      void main(){
        float dist=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.89,.67,glow*(1.-smoothstep(.02,.5,dist)));
      }`,
  })
  const dust = new T.Points(geometry, material)
  dust.frustumCulled = false
  scene.add(dust)
}

export function evening(desk) {
  const { scene, lights } = desk
  scene.background = new T.Color(0x0c0e16)
  const { lamp, key, edge } = lights
  lamp.position.set(-561, 174, 283)
  lamp.color.set(0xffd29a)
  key.position.set(-727, 306, 639)
  key.intensity = .93
  key.color.set(0xffe8cb)
  edge.position.set(525, 694, 319)
  edge.color.set(0xb0d6ff)
  edge.intensity = 1.1
  RectAreaLightUniformsLib.init()
  const bounce = new T.RectAreaLight(0xffd6aa, 1.2, 940, 590)
  bounce.position.set(-105, 20, -26)
  bounce.lookAt(-105, 20, 400)
  const windowLight = new T.RectAreaLight(0xc8dfff, 3.4, 700, 940)
  windowLight.position.set(1180, 814, 751)
  windowLight.lookAt(0, 0, 0)
  scene.add(bounce, windowLight)
  key.shadow.autoUpdate = false
  key.shadow.needsUpdate = true
  const glow = halo(scene)
  const clock = { value: 0 }
  motes(scene, clock)
  const seen = new Set()
  scene.traverse(({ material: m }) => {
    if (!m?.isMeshStandardMaterial || seen.has(m)) return
    seen.add(m)
    const compile = m.onBeforeCompile, id = m.customProgramCacheKey()
    m.customProgramCacheKey = () => id + '-dusk'
    m.onBeforeCompile = (shader, renderer) => {
      compile.call(m, shader, renderer)
      shader.uniforms.dusk = clock
      shader.fragmentShader = 'uniform float dusk;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>', `
          vec2 panes=bindPosition.xy-vec2(1.28,1.61)*bindPosition.z;
          float slit=dot(panes,vec2(.806,-.592))+6.*sin(.34*dusk);
          float rail=dot(panes,vec2(.35,.94));
          float moon=smoothstep(100.,193.,slit)*(1.-smoothstep(502.,640.,slit));
          moon*=.34+.66*smoothstep(4.,72.,abs(slit-399.));
          moon*=.42+.58*smoothstep(4.,68.,abs(rail-346.));
          float centre=length((bindPosition.xy-vec2(-93.,14.))*vec2(.74,1.12));
          float pool=1.-smoothstep(182.,576.,centre);
          float lit=1.-smoothstep(75.,463.,length(bindPosition.xy-vec2(-532.,168.)));
          vec3 tint=mix(vec3(.25,.29,.37),vec3(.93,.94,1.),pool);
          tint+=moon*vec3(.2,.4,.74)+lit*vec3(.19,.17,.14);
          outgoingLight*=tint;
          outgoingLight+=vec3(.002,.003,.006);
          #include <opaque_fragment>
        `)
    }
  })
  const metal = finishes()
  writingDesk(desk, metal)
  readingLamp(desk, metal)
  typewriter(desk, metal)
  telephone(desk, metal)
  archive(desk, metal)
  const fly = moth(scene)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let last = -Infinity
  return (now, dirty) => {
    if (!dirty && (reduced.matches || now-last < 1000/30-1)) return false
    last = now
    const t = clock.value = reduced.matches ? 0 : now*.001
    fly(t)
    const flame = 1 + .022*Math.sin(2.1*t) + .013*Math.sin(4.7*t)
    lamp.intensity = 132000 * flame
    glow.material.opacity = .74 * flame
    return true
  }
}
