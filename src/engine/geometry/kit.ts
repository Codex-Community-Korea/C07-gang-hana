import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export const V = T.Vector3,
  PI = Math.PI,
  tau = PI * 2,
  sin = Math.sin,
  cos = Math.cos
export let seed = 1731
export function rand() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}
export type Obj = T.Object3D
export type Mat = T.Material
import { canopy } from '../../scenes/train/canopy'
export const solar = { azimuth: 0.948, elevation: 0.745 }
export const scene = new T.Scene(),
  room = group(scene),
  globals = {
    canopy: { value: canopy },
    cupOnTable: { value: 1 },
    speed: { value: 0 },
    slope: { value: new T.Vector2(solar.azimuth, solar.elevation) },
    haze: { value: 1 },
    saturation: { value: 0.71 },
    contrast: { value: 1.038 },
    black: { value: 0.04 },
    bloomScale: { value: 1 },
    occlusion: { value: 1 },
    forest: { value: 1 },
    phase: { value: 0 },
    sun: { value: 1 },
    windowSun: { value: new T.Vector4(1, 1, 1, 1) },
    bulbGI: { value: 0 },
    diffuseGI: { value: null as any },
    skyMask: { value: null as any },
    bounce: { value: 1 },
    grid: { value: null as any },
    dust: { value: 1 },
  }
export function group(parent: Obj, x = 0, y = 0, z = 0) {
  let a = new T.Group()
  parent.add(a)
  a.position.set(x, y, z)
  return a
}
export function mesh(parent: Obj, geo: T.BufferGeometry, m: Mat, x = 0, y = 0, z = 0) {
  let a = new T.Mesh(geo, m)
  a.position.set(x, y, z)
  a.castShadow = a.receiveShadow = true
  parent.add(a)
  return a
}
export function box(
  p: Obj,
  m: Mat,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
  n = 2,
) {
  let g = r ? new RoundedBoxGeometry(w, h, d, n, r) : new T.BoxGeometry(w, h, d)
  return mesh(p, g, m, x, y, z)
}
export function ball(p: Obj, m: Mat, x: number, y: number, z: number, w: number, h = w, d = w, n = 24) {
  let a = mesh(p, new T.SphereGeometry(1, n, Math.ceil(n * 0.68)), m, x, y, z)
  a.scale.set(w, h, d)
  return a
}
export function cylinder(
  p: Obj,
  m: Mat,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  r2 = r,
  n = 32,
) {
  return mesh(p, new T.CylinderGeometry(r, r2, h, n), m, x, y, z)
}
export function lathe(p: Obj, m: Mat, x: number, y: number, z: number, points: number[][], n = 48) {
  return mesh(
    p,
    new T.LatheGeometry(
      points.map(([r, h]) => new T.Vector2(r, h)),
      n,
    ),
    m,
    x,
    y,
    z,
  )
}
export function ring(p: Obj, m: Mat, x: number, y: number, z: number, r: number, t: number, n = 48) {
  return mesh(p, new T.TorusGeometry(r, t, 8, n), m, x, y, z)
}
export function rod(p: Obj, m: Mat, a: number[], b: number[], r: number, n = 10) {
  const u = new V(...a),
    v = new V(...b),
    mid = u.clone().lerp(v, 0.5)
  const o = cylinder(p, m, mid.x, mid.y, mid.z, r, u.distanceTo(v), r, n)
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.sub(u).normalize())
  return o
}
export function wire(p: Obj, m: Mat, pts: number[][], r: number, loop = false, n = 30, s = 7) {
  let c = new T.CatmullRomCurve3(
    pts.map((a) => new V(...a)),
    loop,
  )
  return mesh(p, new T.TubeGeometry(c, n, r, s, loop), m)
}
export function surface(
  p: Obj,
  m: Mat,
  nx: number,
  ny: number,
  fn: (u: number, v: number) => number[],
  x = 0,
  y = 0,
  z = 0,
) {
  let g = new T.PlaneGeometry(1, 1, nx, ny),
    pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    let [a, b, c] = fn(g.attributes.uv.getX(i), g.attributes.uv.getY(i))
    pos.setXYZ(i, a, b, c)
  }
  g.computeVertexNormals()
  return mesh(p, g, m, x, y, z)
}
export function flat(p: Obj, m: Mat, x: number, y: number, z: number, w: number, h: number) {
  let a = mesh(p, new T.PlaneGeometry(w, h), m, x, y, z)
  a.castShadow = false
  return a
}
export function combine(p: Obj, indexedMaterials: Mat[] = []) {
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert()
  const bins = new Map<T.Material, T.Mesh[]>()
  p.traverse((o: any) => {
    if (o.isMesh && !o.material.transparent && !o.isInstancedMesh) {
      let b = bins.get(o.material) || []
      b.push(o)
      bins.set(o.material, b)
    }
  })
  for (const [m, ls] of bins) {
    if (ls.length < 2) continue
    const indexed = indexedMaterials.includes(m)
    if (indexed && ls.some((o) => !o.geometry.index)) throw Error('Indexed batch requires indexed meshes')
    const batch = ls.map((o) => {
      const g = !indexed && o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
      o.removeFromParent()
      return g
    })
    let g = mergeGeometries(batch)
    if (g) {
      if (indexed) g.userData.indexedBatch = true
      let a = mesh(p, g, m)
      a.castShadow = ls.some((o) => o.castShadow)
      a.name = m.name
    }
    batch.forEach((g) => g.dispose())
  }
}
export const resource = (name: string) => (window as any).__vestige?.[name] || './' + name
const images = new Map<string, T.Texture>()
const loader = new T.ImageLoader()
const pending: Promise<void>[] = []
let failed = false

export async function texturesReady() {
  await Promise.all(pending)
  if (failed) throw Error('An environment texture could not be loaded')
}

export function tex(name: string, color = true) {
  const cached = images.get(name)
  if (cached) return tune(cached.clone(), color)
  const source = new T.Texture()
  images.set(name, source)
  pending.push(loader.loadAsync(resource(name)).then(
    (image) => { source.image = image },
    () => { failed = true },
  ))
  return tune(source.clone(), color)
}
export function tune(t: T.Texture, color = true) {
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 8
  if (color) t.colorSpace = T.SRGBColorSpace
  return t
}
export function canvas(w: number, h: number, f: (c: CanvasRenderingContext2D) => void) {
  let a = document.createElement('canvas')
  a.width = w
  a.height = h
  f(a.getContext('2d')!)
  return tune(new T.CanvasTexture(a))
}
import { pebbleGrain } from './grain'
export const grainRelief = pebbleGrain()
export const wear = canvas(1024, 1024, (c) => {
  c.fillStyle = '#808080'
  c.fillRect(0, 0, 1024, 1024)
  for (let n of [12, 34, 80, 210, 512, 1024]) {
    const k = document.createElement('canvas')
    k.width = k.height = n
    let q = k.getContext('2d'),
      im = q.createImageData(n, n)
    for (let i = 0; i < im.data.length; i += 4) im.data.set([255 * rand(), 255 * rand(), 255 * rand(), 255], i)
    q.putImageData(im, 0, 0)
    c.globalAlpha = 0.26
    c.drawImage(k, 0, 0, 1024, 1024)
  }
  c.globalAlpha = 1
  for (let i = 0; i < 3500; i++) {
    let x = rand() * 1024,
      y = rand() * 1024,
      a = rand() * tau,
      b = rand() ** 6 * 94 + 1
    c.strokeStyle = rand() < 0.5 ? '#fff2c775' : '#2b1c1170'
    c.lineWidth = rand() * 0.91
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + b * cos(a), y + b * sin(a))
    c.stroke()
  }
})
wear.colorSpace = T.NoColorSpace
export function paint(
  color: string,
  roughness = 0.64,
  metalness = 0,
  map?: T.Texture,
  opts: any = {},
  hide = false,
  veneered = false,
) {
  const mat = new T.MeshStandardMaterial({ color, roughness, metalness, map: map || null, ...opts })
  mat.customProgramCacheKey = () => (hide ? 'car-gi-hide' : veneered ? 'car-gi-veneer' : 'car-gi-v2')
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, globals, {
      hideDetail: { value: grainRelief },
      wear: { value: wear },
      wearAmount: { value: mat.normalMap ? 0.94 : mat.metalness > 0.66 ? 0.67 : 0.12 },
    })
    s.vertexShader =
      'varying vec3 cabinP;varying vec3 wearUV;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nwearUV=transformed;cabinP=(modelMatrix*vec4(transformed,1.)).xyz;',
      )
    s.fragmentShader =
      (hide ? '#define TANNED_SKIN\n' : veneered ? '#define VENEER\n' : '') +
      `varying vec3 cabinP;varying vec3 wearUV;
 uniform sampler2D wear;
 #ifdef TANNED_SKIN
 uniform sampler2D hideDetail;
 #endif
 #ifdef USE_LIGHTMAP
 uniform highp sampler2D diffuseGI,skyMask;
 #endif
 uniform float wearAmount;uniform highp sampler3D grid;
 uniform vec4 windowSun;
 uniform sampler2D canopy;
 uniform vec2 slope;
 uniform float phase,sun,bounce,bulbGI;
 vec3 giSample(vec3 p,float idx) {
 return texture(grid,vec3(p.xy,(p.z+idx)/6.)).rgb;
 }
 #if NUM_RECT_AREA_LIGHTS > 0
 uniform float cupOnTable;
 // Integrate a window in five horizontal strips. Project the full
 // width of each strip through the top to find its visible fraction.
 float windowVisibility(vec3 p,vec3 centre){
  float total=0.;
  if(p.y<.69){
   for(int strip=-2;strip<=2;strip++){
    float t=(.728-p.y)/(centre.y+.188*float(strip)-p.y);
    vec2 q=mix(p.xz,centre.xz,t);
    float w=max(.002,.43*t);
    float across=max(0.,min(q.y+w,.765)-max(q.y-w,.025))/(w+w);
    float along=smoothstep(.034,.204,q.x)*(1.-smoothstep(1.098,1.182,q.x));
    total+=along*across;
   }
   return 1.-.188*total;
  }
  if(p.y<.812&&p.x>.08&&p.z>-.025&&p.z<.81){
   vec2 q=p.xz;
   // The raised bowl and brass foot each cover a cone of the sky.
   // The saucer stays on the table while the player lifts the cup.
   vec2 cup=mix(q,centre.xz,max(.823-p.y,0.)/(centre.y-p.y));
   vec2 base=mix(q,centre.xz,max(.794-p.y,0.)/(centre.y-p.y));
   float shade=cupOnTable*(1.-smoothstep(.031,.089,length(cup-vec2(.976,.554))))*(1.-smoothstep(.777,.809,p.y));
   float foot=(1.-smoothstep(.061,.115,length(base-vec2(.941,.211))))*(1.-smoothstep(.769,.789,p.y));
   return 1.-.84*max(shade,foot);
  }
  return 1.;
 }
 #endif
 float dapples(vec3 p){
 float aperture=p.z+slope.x*(1.2-p.x);
 float attenuation=mix(mix(windowSun.x,windowSun.y,smoothstep(-1.17,-.56,aperture)),
 mix(windowSun.z,windowSun.w,smoothstep(.27,1.02,aperture)),smoothstep(-.53,.1,aperture));
 #if NUM_RECT_AREA_LIGHTS > 0
 // Project towards the sun in world space. The roof and blind portions
 // of the wall must still occlude rays beyond the finite shadow map.
 float dx=max(0.,1.2-p.x);
 float height=p.y+slope.y*dx;
 float softness=.012+.018*dx;
 float width=max(.472-abs(aperture+.867),.622-abs(aperture-.64));
 float gap=min(width,min(height-.766,2.034-height));
 if(p.x<1.21 && abs(p.z)<1.76){
   attenuation=texture2D(canopy,vec2(.5+.25*aperture,(height-.766)/1.268)).r*smoothstep(-softness,softness,gap);
 }
 #endif
 return attenuation;
 }
 ` +
      s.fragmentShader
        .replace(
          '#include <lights_fragment_begin>',
          T.ShaderChunk.lights_fragment_begin
            .replace(
              'getDirectionalLightInfo( directionalLight, directLight );',
              'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= dapples(cabinP);',
            )
            .replace(
              'RE_Direct_RectArea( rectAreaLight,',
              `
 // The lower edge and raised sill mask the sky from the table. The
 // broad light still reaches the seats across the compartment.
 rectAreaLight.color*=windowVisibility(cabinP,cameraPosition+(vec4(rectAreaLight.position,0.)*viewMatrix).xyz);
 rectAreaLight.color*=1.-smoothstep(.03,.98,cabinP.x)*(.88-.65*smoothstep(.79,1.38,cabinP.y));
 RE_Direct_RectArea( rectAreaLight,`,
            ),
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
 vec2 coord=wearUV.xz+wearUV.y*vec2(.523,1.28);
 vec3 patina=texture2D(wear,coord*2.83).rgb-.502;
 vec3 fine=texture2D(wear,coord*12.4).rgb-.502;
 diffuseColor.rgb*=clamp(1.+(patina.x*1.45+fine.g*.65)*wearAmount,.47,1.56);
 roughnessFactor=clamp(roughnessFactor+wearAmount*(patina.y*.59+fine.r*.29),.12,1.);
 #ifdef VENEER
 // Open grain follows the UV direction of each rail, not a screen axis.
 vec2 timber=vMapUv;
 vec3 pores=texture2D(wear,vec2(timber.x*4.3,timber.y*.39)).rgb-.5;
 vec3 figure=texture2D(wear,timber*vec2(1.64,.57)).rgb-.5;
 float fibreBand=timber.x*98.+figure.y*1.5+sin(timber.y*12.+figure.x)*.41;
 float fibreAmp=1.-smoothstep(.14,.62,fwidth(fibreBand));
 float thread=cos(6.283*fibreBand)*fibreAmp;
 float grainTone=clamp(1.+pores.g*.78+figure.r*.53+.051*thread,.78,1.27);
 diffuseColor.rgb*=grainTone*vec3(1.07,1.03,.98);
 roughnessFactor=clamp(roughnessFactor*.96+.031-.24*pores.r-.09*figure.g,.244,.63);
 #endif
 #if defined(USE_LIGHTMAP) && defined(VENEER)
 // Gloss and warm shellac on the window table's cap, in world metres.
 if(abs(cabinP.y-.767)<.0006 && abs(cabinP.z-.395)<.381 && abs(cabinP.x-.628)<.517){
  vec2 rel=cabinP.xz-vec2(.628,.395);
  vec2 borderV=abs(rel)-vec2(.429,.293);
  float inset=.086-length(max(borderV,vec2(0.)))-min(max(borderV.x,borderV.y),0.);
  float feather=clamp(fwidth(inset),.00012,.004);
  float ribbon=1.-smoothstep(.0004,.00067+feather,abs(inset-.0228));
  float lip=1.-smoothstep(.001,.002+feather,abs(inset-.0183));
  float border=1.-smoothstep(.018,.019+feather,inset);
  float rubbed=1.-smoothstep(.0,.036,inset+patina.y*.064);
  diffuseColor.rgb*=mix(vec3(.64,.474,.397),vec3(.51,.384,.31),border);
  diffuseColor.rgb*=1.+.56*rubbed+.19*pores.g;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.106,.037),.49*ribbon+.68*lip);
  roughnessFactor-=.07*rubbed;
  // Old, partially wiped cup mark in the varnish.
  vec2 spill=cabinP.xz-vec2(.866,.484);
  float stain=length(spill)+patina.r*.003;
  float edge=.0017+fwidth(stain);
  float tea=(1.-smoothstep(.0003,edge,abs(stain-.032)))*smoothstep(-.11,.095,patina.g+spill.x*2.);
  tea+=.51*(1.-smoothstep(.001,.003,length(spill-vec2(.032,.027))));
  diffuseColor.rgb*=1.-vec3(.23,.41,.48)*tea;
  roughnessFactor=clamp(roughnessFactor*.814+.28*tea,.211,.76);
 }
 #endif
 #ifdef TANNED_SKIN
 // Broad dye variations and small polished areas follow the original
 // surface, so turning a prop moves its glints but not the wear marks.
 vec3 cloud=texture2D(wear,coord*.397).rgb-.502;
 float tanWear=clamp(.52+cloud.y*2.4+patina.g*.63,.035,.97);
 float pat=clamp(.99+cloud.r*1.34+patina.b*.27,.71,1.33);
 vec3 warmer=diffuseColor.r>diffuseColor.g?vec3(1.08,1.075,1.01):vec3(1.08,1.03,.93);
 diffuseColor.rgb*=pat*mix(vec3(.83,.9,.955),warmer,tanWear);
 float polish=clamp(tanWear+.19*cloud.g,.04,.86);
 bool saddle=diffuseColor.r>diffuseColor.g;
 roughnessFactor=clamp(roughnessFactor*.88+.107-.114*polish,saddle?.315:.275,.64);
 vec3 pebbles=texture2D(hideDetail,coord*vec2(6.96,8.64)).rgb-vec3(.502,.502,.698);
 diffuseColor.rgb*=1.+.38*pebbles.b;
 roughnessFactor-=pebbles.b*.118;
 if(!saddle){
  // Reconstruct the button layout on all three seat backs. Fine compression
  // folds and a darker seam meet the existing geometry and UV atlas.
  bool sideSeat=abs(cabinP.z)<1.01;
  float span=sideSeat?.705:(cabinP.z<0.?1.972:1.805);
  float along=sideSeat?.449-cabinP.z:(cabinP.z<0.?cabinP.x:-.097-cabinP.x);
  float panel=sideSeat?(1.-smoothstep(.076,.11,abs(cabinP.x+.935))):(1.-smoothstep(.071,.121,abs(abs(cabinP.z)-(cabinP.z<0.?1.48:1.516))));
  float v=(cabinP.y-.487)/.728;
  float u=along/span+.5;
  panel*=smoothstep(.0,.035,v)*(1.-smoothstep(.962,.99,v))*step(abs(u-.5),.492);
  vec2 gridUV=vec2(u*floor(span/.148+.5),v*4.);
  vec2 diag=vec2(gridUV.x+gridUV.y,gridUV.x-gridUV.y-1.);
  vec2 seam=abs(sin(diag*1.5707963));
  float line=min(seam.x,seam.y);
  float fold=exp(-line*19.)*panel;
  float pull=exp(-dot(seam,seam)*3.8)*panel;
  float distress=smoothstep(.63,1.05,v)*.25+.33*polish;
  float crown=smoothstep(.061,.67,line)*panel;
  diffuseColor.rgb*=mix(vec3(1.02,1.08,1.09),vec3(1.25,1.14,.99),distress);
  diffuseColor.rgb*=1.-.23*fold-.21*pull+.055*crown;
  roughnessFactor+=.065*fold+.047*pull-.036*crown;
  diffuseColor.rgb*=vec3(.89,.985,1.01);
  // Double line of sunk thread on the rolled edge, in millimetres.
  float roll=abs(cabinP.y-1.216);
  float threadWidth=max(.00024,fwidth(roll)*.55);
  float sewn=1.-smoothstep(.00038,.00066+threadWidth,abs(roll-.0028));
  float threadFreq=along*132.;
  float dash=mix(.61,smoothstep(-.55,-.1,sin(threadFreq*6.283)),1.-smoothstep(.18,.53,fwidth(threadFreq)));
  diffuseColor.rgb*=1.+sewn*(dash*1.41-.51);
  roughnessFactor+=.022;
 }else{
  diffuseColor.rgb*=vec3(.95,.905,.863)*(1.+cloud.g*.39);
  roughnessFactor+=.069;
 }
 #endif
 `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
 vec3 bumpDetail=vec3(fine.xy,patina.r)-vec3(fine.z);
 #ifdef VENEER
 bumpDetail.xy+=.42*pores.xy;
 #endif
 #ifdef TANNED_SKIN
 bumpDetail.xy+=1.73*pebbles.xy;
 #endif
 // Limit glints on the very small curved rings and articulated links.
 float variance=dot(fwidth(normal),fwidth(normal));
 roughnessFactor=min(1.,sqrt(roughnessFactor*roughnessFactor+min(.15,.096*variance)));
 normal=normalize(normal+bumpDetail*wearAmount*.118);
 `,
        )
        .replace(
          '#include <lights_fragment_maps>',
          `#include <lights_fragment_maps>
 vec3 wp=clamp((cabinP-vec3(-1.14,.045,-1.65))/vec3(2.28,2.34,3.3),0.,1.);
 vec3 pp=(wp*vec3(9.,9.,13.)+.5)/vec3(10.,10.,14.);
 vec3 wn=inverseTransformDirection(normal,viewMatrix);
 vec3 sq=wn*wn;
 vec3 ind=giSample(pp,step(wn.x,0.))*sq.x+giSample(pp,2.+step(wn.y,0.))*sq.y+giSample(pp,4.+step(wn.z,0.))*sq.z;
 vec3 lightFromRoom=ind*vec3(3.35,3.1,2.84);
 #ifdef USE_LIGHTMAP
 if(vLightMapUv.x>.0003){
 vec4 power=texture2D(skyMask,vLightMapUv);
 vec4 fill=texture2D(diffuseGI,vLightMapUv);
 power*=power;fill*=fill;
 float transmission=(dot(power,windowSun)+.00002*sun)/(dot(power,vec4(1.))+.00002);
 vec3 sky=lightMapTexel.rgb*lightMapTexel.rgb*4.4610616;
 vec3 lampEnergy=vec3(1.41,.87,.39)*lightMapTexel.a*lightMapTexel.a*(bulbGI/1.5);
 vec3 indirect=fill.rgb*transmission+vec3(1.,1.,.97)*(fill.a/1.3)+lampEnergy;
 // Let the fine lightmap carry occlusion but recover low-frequency
 // reflections from the six directions of the irradiance volume.
 vec3 diffusion=sky+indirect*bounce*5.84336;
 float reach=1.-exp(-dot(diffusion,vec3(.22,.65,.13))*2.6);
 vec3 volume=lightFromRoom*min(1.04,bounce);
 lightFromRoom=mix(volume,diffusion,mix(.69,.74,reach));
 }
 #endif
 #ifndef USE_LIGHTMAP
 lightFromRoom*=min(1.04,bounce);
 #endif
 #if NUM_RECT_AREA_LIGHTS > 0
 // The floor, leather seat and reading table each subtend a different
 // solid angle. Their bounce is coloured by the surface and modulated by
 // the same four openings as the baked indirect transport.
 float h=max(.14,cabinP.y);
 vec3 toTable=vec3(.57,.771,.412)-cabinP;
 vec3 toFloor=vec3(-.063,.02,-.38)-cabinP;
 vec3 toBench=vec3(.24,.648,-1.314)-cabinP;
 float deskAngle=max(0.,dot(wn,normalize(toTable))+.073)*smoothstep(.77,1.01,h)*.277/(.285+dot(toTable,toTable));
 float floorAngle=max(0.,dot(wn,normalize(toFloor))+.16)*.82/(.69+dot(toFloor,toFloor));
 float cushionAngle=max(0.,dot(wn,normalize(toBench))+.085)*.51/(.38+dot(toBench,toBench));
 float softDay=dot(windowSun,vec4(.26,.25,.28,.21));
 vec3 secondary=deskAngle*vec3(.89,.476,.211)+floorAngle*vec3(.291,.104,.054)+cushionAngle*vec3(.103,.136,.075);
 lightFromRoom+=secondary*(.34+.66*softDay)*bounce*.17;
 lightFromRoom+=ind*vec3(.79,.742,.68)*min(bounce,3.)*.055;
 #endif
 irradiance+=lightFromRoom;
 `,
        )
  }
  return mat
}
export async function lightField() {
  const rgb = new Uint8Array(await (await fetch(resource('irradiance.bin'))).arrayBuffer()),
    rgba = new Uint8Array((rgb.length / 3) * 4)
  for (let i = 0; i < rgb.length / 3; i++) rgba.set([rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2], 255], i * 4)
  const t = new T.Data3DTexture(rgba, 10, 10, 84)
  t.format = T.RGBAFormat
  t.minFilter = t.magFilter = T.LinearFilter
  t.needsUpdate = true
  globals.grid.value = t
}
export function fabric(base: string, c: string, w: number, h: number, rough = 0.7, bump = 0.35, rotation = 0) {
  const maps = ['diff_2k', 'nor_gl_1k', 'rough_1k'].map((s, i) => {
    let t = tex(base + '_' + s + '.jpg', !i)
    t.repeat.set(w, h)
    t.rotation = rotation
    return t
  })
  return paint(
    c,
    rough,
    0,
    maps[0],
    { normalMap: maps[1], normalScale: new T.Vector2(bump, bump), roughnessMap: maps[2] },
    base === 'leather_white',
    base.includes('veneer'),
  )
}
export const gold = paint('#f4bf76', 0.29, 0.88),
  old = paint('#af7439', 0.41, 0.76),
  bright = paint('#ffe4a5', 0.21, 0.86),
  black = paint('#211612', 0.65),
  bone = paint('#e9d8b0', 0.5),
  brassDark = paint('#58391b', 0.49, 0.76)
export const wood = fabric('walnut_veneer', '#a89d91', 1, 1, 0.64, 0.32),
  burl = fabric('rosewood_veneer1', '#afaeb7', 1, 1, 0.61, 0.22),
  cross = fabric('walnut_veneer', '#ba9786', 1, 1, 0.54, 0.25, PI / 2),
  dark = fabric('walnut_veneer', '#885944', 0.66, 1, 0.68, 0.24),
  trim = paint('#452d20', 0.4),
  edge = paint('#654732', 0.4),
  green = paint('#16372a', 0.48)
export const leather = fabric('leather_white', '#425948', 4, 2, 0.66, 0.76),
  tan = fabric('leather_white', '#c48558', 1, 0.75, 0.56, 0.88),
  strap = fabric('leather_white', '#764731', 0.45, 0.85, 0.55, 0.42),
  piping = paint('#162e20', 0.57)
export const contact = canvas(256, 256, (c) => {
  let g = c.createRadialGradient(128, 128, 0, 128, 128, 127)
  g.addColorStop(0, '#170900f0')
  g.addColorStop(0.5, '#1b0b0890')
  g.addColorStop(1, '#10080000')
  c.fillStyle = g
  c.fillRect(0, 0, 256, 256)
})
export function shadow(p: Obj, x: number, y: number, z: number, w: number, d: number, opacity = 0.7) {
  let m = new T.MeshBasicMaterial({
    map: contact,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  })
  const o = flat(p, m, x, y, z, w, d)
  o.rotation.x = -PI / 2
  return o
}
