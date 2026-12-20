import * as T from 'three'
import field from './desk-light.bin?url&inline'

const sampling = `
  uniform highp sampler3D deskLight;
  uniform float dusk;
  varying vec3 deskPosition;

  vec4 incident(vec3 uv, float face) {
    vec4 sampleValue = texture(deskLight, vec3(uv.xy, (uv.z + face) / 6.));
    return vec4(2. * sampleValue.rgb * sampleValue.rgb, sampleValue.a);
  }

  vec4 indirectLight(vec3 n) {
    vec3 size = vec3(64.,46.,16.);
    vec3 cell = (deskPosition + n*18. - vec3(-1260.,-620.,-90.)) / 40.;
    vec3 uv = (clamp(cell,vec3(0.),size-1.)+.5) / size;
    vec3 side = step(n,vec3(0.))*3.;
    vec3 weight = n*n;
    return incident(uv,side.x)*weight.x + incident(uv,side.y+1.)*weight.y + incident(uv,side.z+2.)*weight.z;
  }

  float windowMask() {
    vec2 pane=deskPosition.xy-vec2(1.645,2.176)*deskPosition.z;
    float slit=dot(pane,vec2(.806,-.592))+6.*sin(.34*dusk);
    float rail=dot(pane,vec2(.35,.94));
    float moon=smoothstep(80.,210.,slit)*(1.-smoothstep(520.,680.,slit));
    moon*=.28+.72*smoothstep(6.,64.,abs(slit-399.));
    moon*=.42+.58*smoothstep(6.,68.,abs(rail-346.));
    return .089+.911*moon;
  }
`

const directional = T.ShaderChunk.lights_fragment_begin.replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  `getDirectionalLightInfo( directionalLight, directLight );
   if (directionalLight.color.b > directionalLight.color.r) directLight.color *= windowMask();`)

export function indirect(scene, clock) {
  const pixels = Uint8Array.from(atob(field.split(',')[1]), c=>c.charCodeAt(0))
  // ±X, ±Y, ±Z 방향의 제곱근 압축 조도와 가시율을 +X,+Y,+Z,-X,-Y,-Z 순으로 저장한다.
  const volume = new T.Data3DTexture(pixels,64,46,16*6)
  volume.minFilter = volume.magFilter = T.LinearFilter
  volume.needsUpdate = true
  const seen = new Set()
  scene.traverse(({material:m})=>{
    if (!m?.isMeshStandardMaterial || seen.has(m)) return
    seen.add(m)
    const compile = m.onBeforeCompile, id = m.customProgramCacheKey()
    m.customProgramCacheKey = () => id + '-desk'
    m.onBeforeCompile = (shader, renderer) => {
      compile.call(m,shader,renderer)
      shader.uniforms.dusk = clock
      shader.uniforms.deskLight = { value:volume }
      shader.vertexShader = 'varying vec3 deskPosition;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\ndeskPosition = (modelMatrix*vec4(transformed,1.)).xyz;')
      shader.fragmentShader = sampling + shader.fragmentShader
        .replace('#include <lights_fragment_begin>', directional)
        .replace('#include <lights_fragment_maps>',`
          #include <lights_fragment_maps>
          vec4 bounce = indirectLight(transformNormalByInverseViewMatrix(geometryNormal, viewMatrix));
          irradiance *= bounce.a;
          iblIrradiance *= bounce.a;
          radiance *= mix(.18,1.,bounce.a) * mix(1.,4.8,metalnessFactor);
          irradiance += bounce.rgb * 1.45;
        `)
    }
  })
  return volume
}
