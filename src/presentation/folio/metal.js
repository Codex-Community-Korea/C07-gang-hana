import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import model from './assets/fittings.glb?url&inline&revision=5'
import field from './assets/desk.bin?url&inline'

function decode(src) {
  const bytes = atob(src.split(',')[1])
  return Uint8Array.from(bytes, (c) => c.charCodeAt(0))
}
let masters
export async function fittings() {
  masters ??= new GLTFLoader().parseAsync(decode(model).buffer, '')
  const gltf = await masters
  return gltf.scene
}
function metal(color, roughness, metalness, intensity) {
  return new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    envMapIntensity: intensity,
    side: T.DoubleSide,
  })
}
export function foundry(root) {
  const finishes = {
    gilt: metal('#efc17b', 0.23, 0.93, 2.07),
    mount: metal('#a77543', 0.304, 0.87, 1.6),
    aged: metal('#986332', 0.405, 0.73, 0.83),
    recess: metal('#180c04', 0.54, 0.45, 0.55),
    enamel: metal('#142727', 0.24, 0.36, 0.32),
    garnet: metal('#6d1012', 0.16, 0.26, 0.5),
    viridian: new T.MeshPhysicalMaterial({
      color: 0x086320,
      emissive: 0x0d3e0a,
      roughness: 0.201,
      metalness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.127,
      envMapIntensity: 1.43,
      side: T.FrontSide,
    }),
    opal: new T.MeshStandardMaterial({
      color: 0xf3daac,
      emissive: 0xf2cb7c,
      roughness: 0.3,
      side: T.DoubleSide,
    }),
    ebony: metal('#161514', 0.215, 0.23, 0.42),
    welt: metal('#42241a', 0.52, 0.04, 0.36),
    thread: metal('#b09362', 0.74, 0.0, 0.4),
    glass: new T.MeshPhysicalMaterial({
      color: 0xbbc6a7,
      transparent: true,
      opacity: 0.31,
      roughness: 0.063,
      metalness: 0.13,
      clearcoat: 1,
      clearcoatRoughness: 0.13,
      envMapIntensity: 1.54,
      depthWrite: false,
    }),
  }
  const kit = {}
  root.traverse((o) => {
    if (!o.isMesh) return
    const [part, name] = o.name.split('_')
    if (!finishes[name]) throw new Error(o.name)
    const q = new T.Mesh(o.geometry.clone(), finishes[name])
    q.castShadow = q.receiveShadow = name !== 'glass'
    ;(kit[part] ??= new T.Group()).add(q)
  })
  return (name, parent, x, y, z, rz = 0, k = 1, mirror = false) => {
    const o = kit[name].clone()
    parent.add(o)
    o.position.set(x, y, z)
    o.rotation.z = rz
    o.scale.setScalar(k)
    if (mirror) o.scale.x *= -1
    return o
  }
}
function deskProbes() {
  const d = decode(field),
    pixels = new Uint8Array(124 * 152 * 4)
  for (let y = 0; y < 152; y++)
    for (let x = 0; x < 124; x++) {
      const i = (124 * y + x) * 4
      for (let c = 0; c < 3; c++) {
        let value = 0,
          w = 0
        for (let j = -2; j <= 2; j++)
          for (let k = -2; k <= 2; k++) {
            const u = x + j,
              v = y + k
            if (u < 0 || u >= 124 || v < 0 || v >= 152 || Math.floor(v / 76) !== Math.floor(y / 76)) continue
            const weight = 1 / (1 + j * j + k * k)
            value += weight * d[(124 * v + u) * 3 + c]
            w += weight
          }
        pixels[i + c] = value / w
      }
      pixels[i + 3] = 255
    }
  const probes = new T.DataTexture(pixels, 124, 152)
  probes.minFilter = probes.magFilter = T.LinearFilter
  probes.needsUpdate = true
  return probes
}

export function relight(scene, lightDesk) {
  const probes = lightDesk ? deskProbes() : null
  const used = new Set()
  scene.traverse((o) => {
    const m = o.material
    if (!m?.isMeshStandardMaterial || used.has(m)) return
    const aged = m.metalness > 0.38 && !m.map
    const paper = m.userData.print,
      tooled = m.userData.tooled,
      shade = m.color.getHex() === 0x086320
    used.add(m)
    m.onBeforeCompile = (shader) => {
      if (probes) {
        shader.uniforms.folioProbes = { value: probes }
        shader.vertexShader =
          'varying vec3 bindPosition;\n' +
          shader.vertexShader.replace(
            '#include <project_vertex>',
            '#include <project_vertex>\n bindPosition=(modelMatrix*vec4(transformed,1.)).xyz;',
          )
        shader.fragmentShader =
          'uniform sampler2D folioProbes; varying vec3 bindPosition;\n' +
          shader.fragmentShader.replace(
            '#include <lights_fragment_maps>',
            `
   #include <lights_fragment_maps>
   vec2 probeUV=clamp(bindPosition.xy/vec2(1600.,1000.)+.5,.012,.988)*vec2(1.,.5);
   vec3 bounced=mix(texture2D(folioProbes,probeUV).rgb,texture2D(folioProbes,probeUV+vec2(0.,.5)).rgb,
    smoothstep(-12.,128.,bindPosition.z));
   irradiance+=bounced*1.49*(.65+.35*abs(normal.z));
   `,
          )
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 receiver=bindPosition+vec3(.47,-.29,0.)*bindPosition.z;
        float beam=dot(receiver.xy,vec2(.801,.6));
        float penumbra=1.-smoothstep(100.,350.,abs(beam-48.));
        float lampFalloff=1.-smoothstep(90.,590.,length(receiver.xy-vec2(-543.,215.)));
        float edgeFalloff=smoothstep(352.,782.,length(receiver.xy*vec2(.99,1.31)));
        outgoingLight*=vec3(.79,.765,.751)+vec3(.21,.246,.288)*penumbra;
        outgoingLight*=1.-edgeFalloff*.38;
        outgoingLight+=outgoingLight*vec3(.47,.319,.12)*lampFalloff;
        #include <opaque_fragment>
   `,
        )
        if (shade) {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            `
     #include <emissivemap_fragment>
     totalEmissiveRadiance+=vec3(.008,.118,.003)*(1.-smoothstep(423.,455.,bindPosition.z));
    `,
          )
        }
      }
      if (tooled) {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <metalnessmap_fragment>',
          `
     #include <metalnessmap_fragment>
     float gilt=smoothstep(.194,.373,diffuseColor.g)*smoothstep(.38,.58,diffuseColor.r);
     metalnessFactor=mix(.027,.85,gilt);
     roughnessFactor=mix(roughnessFactor,.29,gilt);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.567,.19),gilt*.83);
    `,
        )
      }
      if (aged) {
        shader.vertexShader =
          'varying vec3 localMetal;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nlocalMetal=position;',
          )
        shader.fragmentShader =
          'varying vec3 localMetal;\n' +
          shader.fragmentShader.replace(
            '#include <roughnessmap_fragment>',
            `
      #include <roughnessmap_fragment>
      vec3 pmt=localMetal;
      float grain=fract(sin(dot(floor(pmt*3.3),vec3(17.,29.,47.)))*248.36);
      float oxide=.5+.5*sin(pmt.x*.21+cos(pmt.z*.51)+sin(pmt.y*.14+pmt.x*.065)*2.);
      float scratch=pow(abs(sin(pmt.x*1.091+pmt.y*.227+sin(pmt.x*.056))),88.);
      diffuseColor.rgb*=.71+.22*grain+.15*oxide;
      roughnessFactor=clamp(roughnessFactor+.105*grain+.034*oxide+.054*scratch-.089,.11,.71);
    `,
          )
      }
      if (paper || m.userData.fabric)
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
     #include <map_fragment>
     float flex=smoothstep(0.,.32,vMapUv.x);
     if(!gl_FrontFacing){
      diffuseColor.rgb=texture2D(map, vec2(1.-vMapUv.x,vMapUv.y)).rgb;
     }
     diffuseColor.rgb*=.64+.36*flex;
     diffuseColor.rgb+=vec3(.036,.018,.008)*smoothstep(.8,1.,vMapUv.x);
   `,
        )
    }
    m.customProgramCacheKey = () =>
      'folio-irradiance-v2' +
      (shade
        ? 'viridian'
        : tooled
          ? 'bound'
          : aged
            ? 'metal'
            : paper
              ? 'leaf'
              : m.userData.fabric
                ? 'cloth'
                : '')
  })
  return probes
}
