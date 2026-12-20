import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { room, scene, PI, canvas, rand } from '../geometry/kit'
import { reflectionRegion } from './reflectionRegion'

export function reflections(main: T.PerspectiveCamera) {
  const mirrors: Reflector[] = []
  const streaks = canvas(1024, 1024, (c) => {
    c.fillStyle = '#888'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 1650; i++) {
      const x = rand() * 1024,
        y = rand() * 1024,
        l = rand() ** 2 * 145
      c.strokeStyle = rand() > 0.7 ? '#f9f4ed2a' : '#17151211'
      c.lineWidth = rand() ** 4 * 2 + 0.3
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + rand() * 4 - 2, y - l * 0.6, x + 0.45, y - l)
      c.stroke()
    }
    for (let i = 0; i < 1300; i++) {
      const x = rand() * 1024,
        y = rand() * 1024
      c.fillStyle = i % 5 ? '#18160750' : '#fcf7e8cc'
      c.fillRect(x, y, rand() * 2, rand() * 2)
    }
  })
  streaks.colorSpace = T.NoColorSpace
  for (let table of [false, true]) {
    const w = table ? 1.03 : 2.8,
      h = table ? 0.759 : 1.339
    const plate = new Reflector(new T.PlaneGeometry(w, h), {
      textureWidth: 1280,
      textureHeight: 720,
      multisample: 0,
      clipBias: 0.00015,
    })
    const m = plate.material as T.ShaderMaterial
    const rt = plate.getRenderTarget()
    rt.texture.minFilter = T.LinearMipmapLinearFilter
    rt.texture.generateMipmaps = true
    m.uniforms.streaks = { value: streaks }
    m.vertexShader = `
 varying vec4 proj;
 varying vec3 look;
 varying vec2 coords;
 uniform mat4 textureMatrix;
 void main(){
 proj=textureMatrix*vec4(position,1.);
 look=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
 coords=position.xy;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
    m.fragmentShader =
      `
 varying vec4 proj;
 varying vec3 look;
 varying vec2 coords;
 uniform sampler2D tDiffuse, streaks;
 void main(){
 vec3 v=normalize(look);
 vec2 q=proj.xy/proj.w;
 vec3 wear=texture2D(streaks,coords*1.51).rgb-.514;
 float dirt=texture2D(streaks,coords*vec2(.63,.42)).r-.51;
 ` +
      (table
        ? `
 if(length(max(abs(coords)-vec2(.427,.29),0.))>.086)discard;
 float a=1.-abs(v.y);
 vec2 sd=abs(coords)-vec2(.429,.293);
 float rim=.086-length(max(sd,0.))-min(0.,max(sd.x,sd.y));
 float dull=smoothstep(.002,.032,rim);
 vec3 spec=textureLod(tDiffuse,q+wear.xy*.029,1.16+1.6*dull+dirt*3.).rgb;
 gl_FragColor=vec4(min(vec3(2.),spec)*vec3(.92,.82,.71),(.014+.222*pow(a,3.))*(1.38-.49*dull));
 `
        : `
 if(abs(coords.x+.821)>.467 && abs(coords.x-.679)>.625)discard;
 float a=1.-abs(v.x);
 vec3 spec=textureLod(tDiffuse,q+wear.xy*.008,1.).rgb;
 gl_FragColor=vec4(spec*vec3(.86,.95,1.)+.021+max(0.,dirt)*.39+max(0.,wear.r)*.53,.094+.39*pow(a,2.));
 `) +
      `}`
    m.transparent = true
    m.depthWrite = false
    m.blending = table ? T.AdditiveBlending : T.NormalBlending
    plate.renderOrder = table ? 6 : 5
    if (table) {
      plate.position.set(0.628, 0.76708, 0.395)
      plate.rotation.x = -PI / 2
    } else {
      plate.position.set(1.167, 1.408, -0.043)
      plate.rotation.y = -PI / 2
    }
    plate.name = table ? 'French polish' : 'Window glass'
    // Include streak offsets and the full mip filter footprint through LOD 5 on the table.
    const region = reflectionRegion(plate, room, table ? 96 : 16)
    const reflect = plate.onBeforeRender
    plate.onBeforeRender = function (...args) {
      if (args[2] !== main || !region.prepare(main)) return
      const sibling = mirrors[table ? 0 : 1]
      const visible = sibling.visible
      sibling.visible = false
      try {
        reflect.apply(this, args)
      } finally {
        sibling.visible = visible
        region.restore()
      }
    }
    scene.add(plate)
    mirrors.push(plate)
  }
  return mirrors
}
