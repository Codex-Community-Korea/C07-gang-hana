import { westTransmission } from './window'
import * as T from 'three'
import {
  group,
  combine,
  rand,
  scene,
  resource,
  V,
  tex,
  flat,
  shadow,
  wear,
  grainRelief,
} from '../../engine/geometry/kit'
import { engraving } from '../../presentation/engraving'
import { studyLook } from './studyLook'
import { keepsakes } from './keepsakes'
import { evidence } from './evidence'
import { finishLettering } from '../train/writingSet'
import { blakeHouse } from './blakeHouse'
import { createLightAtlas } from '../../engine/render/atlas'
export function memory() {
  const study = new T.Scene()
  const lens = new T.PerspectiveCamera(48, 16 / 9, 0.05, 27)
  const entrance = new V(2.78, 1.548, 0.94),
    aim = new V(-0.68, 0.48, -0.851)
  lens.fov = 66
  lens.position.copy(entrance)
  lens.lookAt(aim)
  lens.updateProjectionMatrix()
  const shell = group(study)
  blakeHouse(shell)
  const sky = flat(
    study,
    new T.MeshBasicMaterial({ color: new T.Color(1.57, 1.49, 1.264) }),
    -9.4,
    1.793,
    -0.538,
    58,
    44,
  )
  sky.rotation.y = Math.PI / 2
  for (const [x, z, height, kind, alpha] of [
    [-6.3, -2.5, 5.8, 0, 0.73],
    [-7.04, 1.25, 4.84, 7, 0.7],
    [-5.14, 2.92, 5.72, 3, 0.83],
    [-5.07, -4.219, 6.4, 5, 0.8],
    [-4.51, -0.464, 4.61, 3, 0.91],
  ]) {
    const map = tex('grove0.webp')
    map.repeat.set(0.246, 0.246)
    map.offset.set((kind % 4) * 0.25 + 0.002, Math.floor(kind / 4) * 0.25 + 0.002)
    const mat = new T.MeshBasicMaterial({
      map,
      color: new T.Color(1.76, 1.76, 1.59),
      side: T.DoubleSide,
      transparent: true,
      opacity: alpha,
      alphaTest: 0.15,
      depthWrite: false,
    })
    const tree = flat(study, mat, x, height * 0.5 - 2.04, z, height, height)
    tree.rotation.y = Math.PI / 2
    tree.castShadow = x > -5.5 && x < -4.6
    tree.receiveShadow = false
  }
  const lights: T.RectAreaLight[] = []
  for (let i = 0; i < 5; i++) {
    const light = new T.RectAreaLight(0xfff3db, 4.21, 0.604, 2.16)
    light.position.set(-3.664, 1.799, 0.777 - i * 0.6578)
    light.lookAt(0, 1.799, light.position.z)
    lights.push(light)
    study.add(light)
  }
  const props = evidence(study)
  const personal = keepsakes(study, shell)
  for (const [x, z, w, d, angle, y] of [
    [-1.069, -1.667, 1.37, 1.11, 0.609, 0.0166],
    [1.214, -1.716, 1.38, 1.21, -0.834, 0.0166],
    [0.213, 2.348, 3.27, 1.64, 0, 0.001],
    [-2.27, -0.55, 1.5, 2.86, 0, 0.001],
    [1.9, -0.996, 0.78, 0.75, 0, 0.0167],
  ]) {
    const patch = shadow(study, x, y, z, w, d, 0.84)
    patch.rotation.order = 'YXZ'
    patch.rotation.y = angle
  }
  const key = new T.DirectionalLight(0xffebc5, 25.8)
  key.position.set(-6, 2.796, 0.492)
  key.castShadow = true
  key.shadow.mapSize.set(4096, 4096)
  Object.assign(key.shadow.camera, { left: -4.72, right: 4.72, top: 5.1, bottom: -2.6, near: 0.18, far: 16 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.002
  key.shadow.bias = -0.000051
  key.shadow.radius = 7.4
  study.add(key)
  const warm = (x, y, z, power) => {
    const bulb = new T.PointLight(0xffb577, power, 2.57)
    bulb.position.set(x, y, z)
    study.add(bulb)
  }
  warm(-2.449, 1.201, -1.345, 0.91)
  warm(1.932, 1.128, 2.123, 0.63)
  warm(0, 0.32, -2.196, 0.21)
  warm(1.993, 1.478, -2.281, 1.4)
  study.fog = new T.FogExp2(0xffe0b4, 0.021)
  warm(2.229, 0.731, -1.085, 0.526)
  const bounce = new T.PointLight(0xffefd8, 1.32, 3.04)
  bounce.position.set(2.914, 1.271, -1.073)
  study.add(bounce)
  const ambient = new T.HemisphereLight(0xfff4e3, 0x996941, 0.26)
  study.add(ambient)
  const reflectWindow = (s: any) => {
    s.uniforms.studyGrain = { value: wear }
    const spec = T.ShaderChunk.lights_physical_pars_fragment.replace(
      'reflectedLight.directDiffuse += lightColor * material.diffuseContribution',
      'reflectedLight.directDiffuse += 0.0 * lightColor * material.diffuseContribution',
    )
    const probe = T.ShaderChunk.envmap_physical_pars_fragment.replace(
      'envMapRotation * reflectVec',
      'envMapRotation * roomDirection( reflectVec )',
    )
    s.vertexShader =
      'varying vec3 studyP;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n studyP=(modelMatrix*vec4(transformed,1.)).xyz;',
      )
    s.fragmentShader =
      `
  ${westTransmission}
  varying vec3 studyP;
  uniform sampler2D studyGrain;
  vec3 roomDirection(vec3 d){
   if(NUM_RECT_AREA_LIGHTS==0) return d;
   vec3 boundary=mix(vec3(-3.6,.0,-3.),vec3(3.6,3.36,3.),step(vec3(0.),d));
   vec3 hit=(boundary-studyP)/(d+vec3(.000001));
   return normalize(studyP+d*max(.0,min(hit.x,min(hit.y,hit.z)))-vec3(.01,1.17,.172));
  }
  ` +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
   vec3 leather=texture2D(studyGrain,studyP.xy*2.8+studyP.zy*1.95).rgb-.5;
   float worn=texture2D(studyGrain,studyP.xz*.72+studyP.xy*.54).x-.5;
   diffuseColor.rgb*=clamp(1.+.57*worn+.43*leather.r,.68,1.34);
   roughnessFactor=clamp(roughnessFactor+.57*leather.g+.36*worn,.23,1.);
   // Carbon deposits follow the throat and flue, with clean bricks at the sides.
   if(studyP.z < -2.535 && abs(studyP.x)<.413 && studyP.y<.87){
    float dust=texture2D(studyGrain,studyP.xy*6.9+studyP.zy*1.3).g-.5;
    float height=studyP.y+leather.g*.31+worn*.29+dust*.078;
    float soot=smoothstep(.28,.79,height-.96*abs(studyP.x));
    float recess=smoothstep(2.536,2.708,-studyP.z);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.275,.312,.35),recess*soot);
    diffuseColor.rgb*=clamp(1.+recess*(dust*.83+leather.g*.55),.65,1.37);
    roughnessFactor=mix(roughnessFactor,.94,soot*recess);
   }
  `,
        )
        .replace('#include <lights_physical_pars_fragment>', spec)
        .replace('#include <envmap_physical_pars_fragment>', probe)
        .replace(
          '#include <lights_fragment_begin>',
          T.ShaderChunk.lights_fragment_begin
            .replace(
              'getDirectionalLightInfo( directionalLight, directLight );',
              'getDirectionalLightInfo( directionalLight, directLight ); if(NUM_RECT_AREA_LIGHTS>0) directLight.color*=westSun(studyP);',
            )
            .replace(
              'RE_Direct_RectArea( rectAreaLight,',
              `
    { vec3 pane=cameraPosition+(vec4(rectAreaLight.position,0.)*viewMatrix).xyz;
    vec3 toPane=pane-studyP;
    float t=clamp((-2.12-studyP.x)/min(-.001,toPane.x),0.,1.);
    vec3 hit=studyP+t*toPane;
    float occluded=mix(.09,1.,smoothstep(.39,1.07,studyP.y));
    rectAreaLight.color*=mix(.097,1.,smoothstep(-2.058,-.96,studyP.x))*mix(occluded,1.,smoothstep(.4,1.35,abs(hit.z+.55)))*smoothstep(-3.58,-3.27,studyP.x); }
    RE_Direct_RectArea( rectAreaLight,`,
            ),
        )
  }
  study.traverse((o: any) => {
    if (o.material?.isMeshStandardMaterial && !isShell(o)) {
      o.material.customProgramCacheKey = () => 'study-polish'
      o.material.onBeforeCompile = reflectWindow
    }
  })
  function isShell(o: T.Object3D) {
    for (let p = o; p; p = p.parent!) if (p === shell) return true
    return false
  }
  const daylight = { value: 1.83 },
    reflected = { value: 11.8 }
  const inquiryLight = new T.PointLight(0xffecca, 0, 2.12)
  const walk = studyLook(lens, props.door, personal.blocks)
  const update = (aspect: number, time: number) => {
    if (walk.active) return
    lens.aspect = aspect
    lens.fov = Math.min(91, 66 * Math.max(1, 1.59 / aspect))
    const u = 1 - Math.exp(-time * 0.521)
    lens.position.copy(entrance).addScaledVector(new V(-0.115, -0.038, 0.031), u)
    lens.lookAt(aim)
    lens.updateProjectionMatrix()
  }
  async function mount() {
    finishLettering()
    await personal.finish()
    const mats = new Map<T.Material, T.Material>()
    shell.traverse((o: any) => {
      if (!o.isMesh) return
      let m = mats.get(o.material)
      if (!m) {
        m = o.material.clone()
        mats.set(o.material, m)
      }
      o.material = m
    })
    const atlas = createLightAtlas('study')
    atlas.prepare(shell)
    combine(shell)
    const key = await atlas.apply(shell)
    const params = new URLSearchParams(location.search)
    if (!key || params.has('bake')) return
    if (params.has('audit')) console.log('Study', key)
    if (!params.has('layout')) {
      if (key !== '1ca23a13') throw new Error('No baked study lightmap for geometry ' + key)
      const [gi, returnMap] = await Promise.all(
        ['library-', 'return-'].map((prefix) =>
          new T.TextureLoader().loadAsync(resource(prefix + key + '.png')),
        ),
      )
      returnMap.anisotropy = 4
      gi.channel = 1
      gi.anisotropy = 4
      ambient.intensity = 0.283
      shell.traverse((o: any) => {
        if (!o.material?.isMeshStandardMaterial) return
        o.material.lightMap = gi
        o.material.lightMapIntensity = 0
        o.material.customProgramCacheKey = () =>
          o.material.map?.name === 'study-calfskin' ? 'study-hide' : 'study-gi'
        o.material.onBeforeCompile = (s) => {
          reflectWindow(s)
          if (o.material.map?.name === 'study-calfskin') {
            s.uniforms.calf = { value: grainRelief }
            s.fragmentShader =
              'uniform sampler2D calf;\n' +
              s.fragmentShader.replace(
                '#include <normal_fragment_maps>',
                `#include <normal_fragment_maps>
   vec3 Nworld=inverseTransformDirection(normal,viewMatrix);
   vec3 blends=pow(abs(Nworld),vec3(5.));
   blends/=max(.001,dot(blends,vec3(1.)));
   vec3 c1=texture2D(calf,studyP.zy*6.1).rgb-vec3(.502,.502,.698);
   vec3 c2=texture2D(calf,studyP.xz*6.1).rgb-vec3(.502,.502,.698);
   vec3 c3=texture2D(calf,studyP.xy*6.1).rgb-vec3(.502,.502,.698);
   float dips=dot(blends,vec3(c1.b,c2.b,c3.b));
   vec3 relief=blends.x*vec3(0.,c1.yx)+blends.y*vec3(c2.x,0.,c2.y)+blends.z*vec3(c3.xy,0.);
   normal=normalize(normal+mat3(viewMatrix)*relief*1.41);
   roughnessFactor=clamp(roughnessFactor-.15*dips,.31,.9);
   diffuseColor.rgb*=1.+.35*dips;`,
              )
          }
          Object.assign(s.uniforms, { returnMap: { value: returnMap }, daylight, reflected })
          s.fragmentShader =
            'uniform sampler2D returnMap;uniform float daylight,reflected;\n' +
            s.fragmentShader.replace(
              '#include <lights_fragment_maps>',
              `#include <lights_fragment_maps>
 // Separate the window aperture from the return off the floor and joinery.
 iblIrradiance*=.17;
 if(vLightMapUv.x>.0003){
  vec3 bounce=texture2D(returnMap,vLightMapUv).rgb;
  bounce*=bounce*1.5;
  vec3 diffuseSky=lightMapTexel.rgb*lightMapTexel.rgb*12.;
  float foliage=1.-smoothstep(0.,1.43,abs(studyP.z+.49));
  float desk=foliage*(1.-smoothstep(-2.67,-1.06,studyP.x))*(1.-smoothstep(1.05,1.81,studyP.y));
  irradiance+=daylight*diffuseSky*(1.-desk*.74)
   +reflected*(1.-.57*desk)*mix(bounce,vec3(dot(bounce,vec3(.32,.57,.11))),.46);
 }else irradiance+=vec3(.276,.237,.189);`,
            )
        }
      })
      return returnMap
    }
  }
  const w = 1920,
    h = 1080
  function capture(renderer: T.WebGLRenderer) {
    const reflection = new T.WebGLCubeRenderTarget(192, { type: T.HalfFloatType })
    const probe = new T.CubeCamera(0.04, 25, reflection)
    study.environment = scene.environment
    study.environmentIntensity = 0.25
    probe.position.set(0.01, 1.17, 0.172)
    probe.update(renderer, study)
    study.environment = reflection.texture
    study.environmentIntensity = 1.03
    const rt = new T.WebGLRenderTarget(w, h, { colorSpace: T.SRGBColorSpace, samples: 4 })
    const raw = new Uint8Array(w * h * 4)
    renderer.setRenderTarget(rt)
    renderer.render(study, lens)
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, raw)
    renderer.setRenderTarget(null)
    rt.dispose()
    const luminance = new Uint16Array(w * h)
    for (let i = 0; i < luminance.length; i++) {
      const j = 4 * i
      luminance[i] = raw[j] + 2 * raw[j + 1] + raw[j + 2]
    }
    return luminance
  }
  function print(renderer: T.WebGLRenderer, luminance = capture(renderer)) {
    const a = document.createElement('canvas')
    a.width = w
    a.height = h
    let c = a.getContext('2d')!,
      data = c.createImageData(w, h)
    const sceneInk = engraving()
    for (let i = 0; i < w * h; i++) {
      let x = i % w,
        y = Math.floor(i / w),
        j = (h - 1 - y) * w + x
      const l =
        (sceneInk[i * 4 + 3] > 127
          ? sceneInk[i * 4] * 1.18
          : Math.sqrt(luminance[j] / 1020) * 275) +
        rand() * 21
      const hatch = l > 38 + ((x + y) % 6) * 34 && l > 13 + ((x - y + 720) % 5) * 12 ? 1 : 0.09
      const B = 0.5 * hatch + 0.5 * Math.min(1, Math.max(0.04, (l - 27) / 203))
      data.data.set([40 + 183 * B, 36 + 169 * B, 31 + 141 * B, 255], i * 4)
    }
    c.putImageData(data, 0, 0)
    return a
  }
  return { study, lens, print, mount, update, key, props, personal, walk, daylight, reflected, ambient, lights, inquiryLight }
}
