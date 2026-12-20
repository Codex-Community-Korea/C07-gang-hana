import * as T from 'three'
import { paint, tex } from '../engine/geometry/kit'
import '@fontsource/allura/latin-400.css'
import '@fontsource/unifrakturmaguntia/latin-400.css'

const fibre = tex('Paper001_2K-JPG_Color.jpg', false)
const grain = tex('Paper001_2K-JPG_NormalGL.jpg', false)
const sizing = tex('Paper001_2K-JPG_Roughness.jpg', false)
grain.repeat.set(1, 1.32)
sizing.repeat.copy(grain.repeat)
export async function loadPrint() {
  await Promise.all(['Allura', 'UnifrakturMaguntia'].map((f) => document.fonts.load('64px ' + f)))
}
export function stock(t: T.Texture, w: number, h: number) {
  const news = w === 1600 || w === 960
  const writing = w === 980
  const m = paint('#c5bfba', 0.99, 0, t, {
    normalMap: grain,
    normalScale: new T.Vector2(0.38, 0.38),
    roughnessMap: sizing,
  })
  const compile = m.onBeforeCompile
  m.customProgramCacheKey = () => 'stock-v1'
  m.onBeforeCompile = (s, r) => {
    compile(s, r)
    s.uniforms.wearAmount = { value: 0.14 }
    Object.assign(s.uniforms, {
      fibre: { value: fibre },
      softness: { value: news ? 1 : writing ? 0.7 : 0.42 },
      aspect: { value: h / w },
    })
    s.fragmentShader =
      'uniform sampler2D fibre;uniform float softness,aspect;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
    vec2 pulpUV=vMapUv*vec2(1.,aspect);
    float rag=texture2D(fibre,pulpUV).r-.956;
    // Preserve stroke contrast on oblique newsprint at finite screen resolution.
    if(softness>.94){
     float engraving=step(.53,1.-vMapUv.y)*step(1.-vMapUv.y,.827)*step(vMapUv.x,.731);
     float bias=mix(.81,1.13,engraving);
     vec3 sharpPrint=textureGrad(map,vMapUv,dFdx(vMapUv)*bias,dFdy(vMapUv)*bias).rgb;
     diffuseColor.rgb*=clamp((sharpPrint+.06)/(sampledDiffuseColor.rgb+.06),vec3(.61),vec3(1.18));
     // Compute the coverage before tint and exposure. Minified strokes
     // occupy a fraction of a texel and need stronger ink than the margins.
     float coverage=1.-smoothstep(.08,.665,sharpPrint.g);
     diffuseColor.rgb*=.91-.42*coverage;
    }
    float ink=1.-smoothstep(.06,.57,sampledDiffuseColor.g);
    vec2 edge=min(vMapUv,1.-vMapUv)*vec2(1.,aspect);
    float margin=min(edge.x,edge.y);
    float tide=exp(-margin*174.)*(.52+4.*rag);
    diffuseColor.rgb*=clamp(1.+rag*(2.15+1.95*ink),.73,1.26);
    diffuseColor.rgb*=1.-vec3(.18,.24,.32)*tide;
    diffuseColor.rgb+=ink*max(0.,rag+.014)*vec3(.19,.14,.10);
   `,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `
    roughnessFactor=clamp(roughnessFactor+.19-.145*ink,.44,.99);
    #include <metalnessmap_fragment>`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    #if NUM_RECT_AREA_LIGHTS > 0
    // Rough print scatters the window reflection. Keep the pale fold visible.
    outgoingLight*=1.-softness*(.073+.31*ink);
    #else
    // During inspection the key is a broad window at camera right.
    // The opening projects onto the actual moving sheet in view space.
    vec3 p=-vViewPosition;
    float beam=p.x+.61*p.y-.35*(p.z+1.)+.018*sin(phase*.09)-.085;
    // The interior remains cool under the ledge, especially in the gutter.
    float crease=pow(1.-smoothstep(0.,.039,min(vMapUv.x,1.-vMapUv.x)),2.);
    float slopeShade=clamp(.87+.46*normal.x+.17*normal.y,.61,1.13);
    float lightPool=smoothstep(-.048,.067,beam)*(1.-.56*smoothstep(.20,.28,beam));
    float direct=dot(normal,normalize(vec3(.84,.46,.42)));
    float thin=softness*(1.-.91*ink)*(.49+.51*abs(direct));
    float sunlit=lightPool*(.48+.52*sun);
    outgoingLight*=mix(vec3(.61,.66,.74),vec3(1.57,1.39,1.15),sunlit)*slopeShade;
    outgoingLight*=1.-.14*crease*softness;
    outgoingLight+=diffuseColor.rgb*thin*(.033+sunlit*.29)*vec3(1.,.76,.48);
    #endif
    #include <opaque_fragment>`,
        )
  }
  return m
}

export function penLine(
  c: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  max: number,
  phase: number,
) {
  c.save()
  c.translate(x + Math.sin(phase * 1.92) * 6, y)
  c.rotate(-0.013 + 0.009 * Math.cos(phase * 4.7))
  c.font = size + 'px Allura'
  c.textAlign = 'left'
  c.scale(Math.min(1, max / c.measureText(s).width), 1)
  let off = 0
  for (const word of s.split(' ')) {
    c.save()
    c.translate(off, 1.7 * Math.sin(phase + off * 0.019))
    c.rotate(0.008 * Math.sin(phase + off * 0.03))
    c.fillStyle = '#25232a'
    c.globalAlpha = 0.94 + 0.052 * Math.cos(phase * 0.73 + off * 0.27)
    c.fillText(word, 0, 0)
    c.strokeStyle = '#28202b'
    c.lineWidth = 0.51 + 0.29 * Math.sin(off + phase)
    c.strokeText(word, 0, 0)
    c.restore()
    off += c.measureText(word + ' ').width
  }
  c.restore()
}
export function letterhead(c: CanvasRenderingContext2D) {
  c.save()
  c.translate(475, 94)
  c.strokeStyle = '#77572d'
  c.fillStyle = '#655038'
  c.lineWidth = 1.6
  for (const dir of [-1, 1]) {
    c.save()
    c.scale(dir, 1)
    c.beginPath()
    c.moveTo(0, 30)
    c.bezierCurveTo(24, 18, 24, 8, 21, -20)
    c.lineTo(0, -25)
    c.moveTo(3, 34)
    c.bezierCurveTo(75, 15, 14, -14, 63, -28)
    c.stroke()
    for (let j = 0; j < 5; j++) {
      c.beginPath()
      c.ellipse(32 + 4 * Math.sin(j), 20 - j * 9, 6, 2.2, j % 2 ? -0.98 : 0.85, 0, Math.PI * 2)
      c.fill()
    }
    c.restore()
  }
  c.font = '30px Georgia'
  c.textAlign = 'center'
  c.fillText('M', 0, 11)
  c.font = '18px Georgia'
  c.fillText('M O R R O W F E N   H A L L', 0, 62)
  c.restore()
}
