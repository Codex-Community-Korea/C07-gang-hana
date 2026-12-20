import * as T from 'three'
import { grainRelief, resource, wear } from '../../engine/geometry/kit'

let pending
export function prepareManor() {
  if (pending) return
  const loader = new T.TextureLoader()
  const field = loader.load(resource('drawing-room.webp'))
  field.channel = 1
  field.anisotropy = 4
  const reflection = loader.load(resource('room-reflections.webp'))
  reflection.mapping = T.EquirectangularReflectionMapping
  reflection.colorSpace = T.SRGBColorSpace
  pending = { field, reflection }
}

function surface(shader) {
  shader.uniforms.patina = { value: wear }
  shader.uniforms.pebble = { value: grainRelief }
  shader.vertexShader =
    'varying vec3 roomPosition;\n' +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nroomPosition=(modelMatrix*vec4(transformed,1.)).xyz;',
    )
  const reflections = T.ShaderChunk.envmap_physical_pars_fragment.replace(
    'envMapRotation * reflectVec',
    'envMapRotation * localReflection(reflectVec)',
  )
  shader.fragmentShader =
    `
    varying vec3 roomPosition;
    uniform sampler2D patina;
    uniform sampler2D pebble;
    vec3 localReflection(vec3 direction) {
      vec3 wall = mix(vec3(-3.12,0.,-2.104),vec3(3.12,3.36,3.59),step(0.,direction));
      vec3 intersections = (wall-roomPosition)/(direction+vec3(1e-6));
      float travel = min(intersections.x,min(intersections.y,intersections.z));
      return normalize(roomPosition+direction*max(0.,travel)-vec3(.032,1.327,1.068));
    }
  ` +
    shader.fragmentShader
      .replace('#include <envmap_physical_pars_fragment>', reflections)
      .replace(
        '#include <roughnessmap_fragment>',
        `
      #include <roughnessmap_fragment>
      vec2 grainUV=roomPosition.xz*.94+roomPosition.xy*vec2(.26,.79);
      float age=texture2D(patina,grainUV).g-.5;
      float scratches=texture2D(patina,grainUV*5.33).g-.5;
      float luminance=dot(diffuseColor.rgb,vec3(.27,.61,.12));
      diffuseColor.rgb=mix(vec3(luminance),diffuseColor.rgb,.77);
      diffuseColor.rgb*=clamp(1.+age*.58+scratches*.48,.7,1.36);
      roughnessFactor=clamp(roughnessFactor+age*.29+scratches*.47,.34,.96);
    `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
      #include <normal_fragment_maps>
      #ifdef PARLOUR_HIDE
        vec3 wNormal=inverseTransformDirection(normal,viewMatrix);
        vec3 sides=pow(abs(wNormal),vec3(4.));
        sides/=max(.001,sides.x+sides.y+sides.z);
        vec3 a=texture2D(pebble,roomPosition.zy*6.3).rgb-vec3(.502,.502,.698);
        vec3 b=texture2D(pebble,roomPosition.xz*6.3).rgb-vec3(.502,.502,.698);
        vec3 c=texture2D(pebble,roomPosition.xy*6.3).rgb-vec3(.502,.502,.698);
        vec3 nap=sides.x*vec3(0.,a.yx)+sides.y*vec3(b.x,0.,b.y)+sides.z*vec3(c.xy,0.);
        float depressions=dot(sides,vec3(a.z,b.z,c.z));
        normal=normalize(normal+mat3(viewMatrix)*nap*.46);
        diffuseColor.rgb*=1.32+.43*depressions;
        roughnessFactor=clamp(roughnessFactor-.08*depressions,.58,.92);
      #endif
    `,
      )
      .replace(
        '#include <lights_fragment_maps>',
        `
      #include <lights_fragment_maps>
      #ifdef USE_LIGHTMAP
        iblIrradiance *= .21;
        if(vLightMapUv.x>.0003){
          vec3 light=lightMapTexel.rgb*lightMapTexel.rgb*13.;
          float visibility=lightMapTexel.a;
          irradiance=irradiance*mix(.09,.75,visibility)+light*2.71;
          reflectedLight.directDiffuse*=mix(.23,1.,visibility);
          reflectedLight.directSpecular*=mix(.38,1.,visibility);
          radiance*=mix(.18,1.,visibility);
        }
      #endif
    `,
      )
}

export function parlourLight(scene, shell) {
  prepareManor()
  const { field, reflection } = pending
  pending = undefined
  scene.environment = reflection
  scene.environmentIntensity = 2.28

  const mats = new Set()
  shell.traverse((mesh) => {
    const mat = mesh.material
    if (!mat?.isMeshStandardMaterial || mat.transparent || mats.has(mat)) return
    mats.add(mat)
    if (mat.userData.hide) mat.defines = { ...mat.defines, PARLOUR_HIDE: 1 }
    mat.lightMap = field
    mat.lightMapIntensity = 0
    mat.onBeforeCompile = surface
    mat.customProgramCacheKey = () => 'parlour'
  })
  return () => {
    field.dispose()
    reflection.dispose()
  }
}
