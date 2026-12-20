import { canopyTrack } from './canopy'
import { verge } from './verge'
import { valley, buildings, bridgePiers, bridgeX, viaduct } from './valley'
import * as T from 'three'
import {
  scene,
  group,
  tex,
  canvas,
  rand,
  PI,
  tau,
  cos,
  sin,
  globals,
  box,
  flat,
  combine,
  shadow,
  mesh,
  V,
} from '../../engine/geometry/kit'
const trackLength = 3072
const elevation = `
float swellAt(vec2 p){
 return sin(p.x*.044+p.y*.016)+.51*cos(p.y*.053+p.x*.018)+.294*sin(p.x*.101-p.y*.07);
}
float rise(vec2 p){
 float x=abs(p.x);
 p.y=mod(p.y,3072.);
 float swell=mix(swellAt(p),swellAt(p-vec2(0.,3072.)),smoothstep(2840.,3072.,p.y));
 // A shallow valley just below the railway embankment. The orchard
 // ends before the first cottage and wraps smoothly at the route seam.
 float orchard=smoothstep(-42.,-13.,p.y>1536.?p.y-3072.:p.y)*(1.-smoothstep(113.,151.,p.y>1536.?p.y-3072.:p.y))*step(0.,p.x);
 float meadow= -3.1*smoothstep(7.,30.,x)+smoothstep(46.,153.,x)*(8.+3.7*swell);
 return -1.41+mix(smoothstep(10.,119.,x)*(4.7+4.1*swell),meadow,orchard);
}`
type Elm = { x: number; z: number; width: number; height: number; kind: number }
function treeCover(items: Elm[]) {
  const { x: az, y: el } = globals.slope.value
  const map = canvas(1024, 8192, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 1024, 8192)
    c.scale(4, 8192 / trackLength)
    c.translate(128, 0)
    buildings((x, d, yaw, size) => {
      c.save()
      c.translate(x, d)
      for (let j = 0; j < 12; j++) {
        const t = j / 11
        c.save()
        c.translate(-t * 8 * size, -t * 8 * az * size)
        c.rotate(-yaw)
        c.fillStyle = '#2f231e43'
        c.fillRect(-5.7 * size, -3.6 * size, 11.4 * size, 7.2 * size)
        c.restore()
      }
      c.restore()
    })
    c.save()
    c.fillStyle = '#271e189e'
    for (const [i, z] of bridgePiers.entries()) {
      const x = bridgeX(z)
      c.beginPath()
      for (const [u, v] of [
        [x + 3, z - 1],
        [x + 3, z + 1],
        [x - 19, z - 19 * az + 1],
        [x - 19, z - 19 * az - 1],
      ])
        c.lineTo(u, v)
      c.fill()
      if (!i) continue
      const p = bridgePiers[i - 1]
      c.beginPath()
      for (const [u, v] of [
        [bridgeX(p) - 22, p - 18 * az],
        [bridgeX(p) - 14, p - 18 * az],
        [x - 14, z - 18 * az],
        [x - 22, z - 18 * az],
      ])
        c.lineTo(u, v)
      c.fill()
    }
    c.restore()
    for (let tree of items) {
      const x = tree.x,
        z = tree.z,
        w = tree.width,
        h = tree.height
      if (Math.abs(x) >= 112) continue
      const run = h / el
      for (let shift of z < 64 ? [0, trackLength] : [0]) {
        c.save()
        c.translate(x, z + shift)
        const footprint = Math.max(0.4, w * 0.26)
        const root = c.createRadialGradient(0, 0, 0, 0, 0, footprint)
        root.addColorStop(0, '#171426d9')
        root.addColorStop(1, '#231f2b00')
        c.fillStyle = root
        c.fillRect(-footprint, -footprint, footprint * 2, footprint * 2)
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(-run * 0.673, -run * 0.673 * az)
        c.lineWidth = w * 0.034
        c.strokeStyle = '#251f16aa'
        c.stroke()
        c.rotate(Math.atan(az))
        c.scale(Math.hypot(1, az), 1)
        for (let k = 0; k < 4; k++) {
          const a = -run * (0.584 + 0.039 * k),
            b = w * 0.081 * cos(x + k * 86)
          const g = c.createRadialGradient(a, b, w * 0.06, a, b, w * 0.527)
          g.addColorStop(0, '#262626b0')
          g.addColorStop(0.61, '#44444477')
          g.addColorStop(1, '#66666600')
          c.fillStyle = g
          c.fillRect(a - w * 0.56, b - w * 0.56, w * 1.12, w * 1.12)
        }
        c.restore()
      }
    }
  })
  map.colorSpace = T.NoColorSpace
  map.anisotropy = 2
  return map
}
function landscape(items: Elm[]) {
  const field = tex('fields.jpg')
  field.repeat.set(8, 9)
  field.wrapT = T.MirroredRepeatWrapping
  const grass = new T.MeshBasicMaterial({ map: field })
  const lane = { value: 0 },
    shelter = { value: treeCover(items) }
  grass.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { lane, shelter })
    s.vertexShader =
      elevation +
      'varying vec2 fieldCoord;uniform float lane;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
 vec3 transformed=vec3(position);
 fieldCoord=vec2(position.x,-position.y+lane);
 transformed.z=rise(fieldCoord);
 `,
      )
    s.fragmentShader =
      'varying vec2 fieldCoord;uniform sampler2D shelter;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
 float d=abs(fieldCoord.x);
 vec2 uv=vMapUv;
 vec3 g=vec3(0.);
 for(int i=-3;i<=3;i++)g+=texture2D(map,uv+vec2(0.,float(i)*.00115)).rgb;
 g/=7.;
 // Parcels follow the contours; crop rows, boundary and harvest
 // colour move in metres and repeat once per journey.
 float u=mod(fieldCoord.y+1536.,3072.)-1536.;
 float land=d+.164*u+2.7*sin(.053*u);
 float furrow=cos(land*8.3);
 float terrain=sin(.17*fieldCoord.x+.021*fieldCoord.y)+.64*sin(.046*fieldCoord.y+.102*fieldCoord.x);
 float hedge=smoothstep(-1.3,.41,terrain);
 vec3 seasonal=mix(vec3(.54,.61,.46),vec3(1.34,1.11,.81),hedge);
 float meadow=smoothstep(12.,48.,d);
 vec3 hay=mix(g,g*vec3(1.01,1.,.86)+.037,meadow);
 float valley=smoothstep(-42.,-13.,u)*(1.-smoothstep(113.,151.,u))*smoothstep(8.,18.,fieldCoord.x);
 vec3 crop=mix(vec3(1.23,.91,.54),vec3(.62,.81,.4),smoothstep(34.,35.2,land));
 crop=mix(crop,vec3(1.39,1.13,.68),smoothstep(61.,62.,land));
 crop=mix(crop,vec3(.77,.89,.59),smoothstep(90.,92.,land));
 float footprint=max(.001,fwidth(land));
 float ridge=1.-.39*(1.-smoothstep(.05,1.4,min(abs(land-34.7),abs(land-61.5))));
 seasonal=mix(seasonal,crop*ridge*(1.+.085*furrow*(1.-smoothstep(.14,.59,footprint))),valley);
 hay=mix(hay,g*1.16+.009,valley);
 vec2 atlas=vec2(.5+fieldCoord.x/256.,1.-fieldCoord.y/3072.);
 float shade=texture2D(shelter,atlas).r;
 shade=mix(shade,1.,smoothstep(108.,123.,d));
 vec3 tint=mix(vec3(.93,.87,.74),vec3(1.19,1.16,.84),smoothstep(-.25,.16,sin(fieldCoord.y*.081+fieldCoord.x*.04)));
 float swale=sin(land*.181+sin(u*.28))+sin(.77*u+.45*land)*.32;
 float parcel=smoothstep(-.55,.64,swale+.28*cos(land*1.8+u*.42));
 seasonal*=mix(vec3(.86,.91,.86),vec3(1.31,1.15,.89),parcel);
 float slope=clamp(.88-.2*sin(land*.066-u*.03)-.18*cos(land*.117+u*.062),.53,1.1);
 float treeline=mix(1.,.47,smoothstep(56.,105.,d));
 vec3 meadowLight=mix(vec3(.21,.28,.33),vec3(1.07),shade);
 diffuseColor.rgb*=hay*seasonal*tint*meadowLight*treeline*slope*(1.+.071*swale);
 `,
      )
  }
  const plane = mesh(scene, new T.PlaneGeometry(354, 384, 180, 209), grass)
  plane.rotation.x = -PI / 2
  plane.castShadow = false
  const timber = new T.MeshBasicMaterial({ map: tex('walnut_veneer_diff_2k.jpg'), color: '#996e58' })
  const line = group(scene)
  for (let sign of [-1, 1]) {
    for (let i = -28; i < 29; i++) {
      const post = box(line, timber, sign * 4.29, -0.836, i * 2.46, 0.093, 1.56, 0.104, 0.012, 1)
      post.rotation.x = sin(4 * i) * 0.016
    }
    for (let y of [-0.34, -0.83]) box(line, timber, sign * 4.26, y, 0, 0.076, 0.085, 148)
  }
  combine(line)
  line.traverse((x) => (x.castShadow = false))
  const hedge = canvas(2048, 512, (c) => {
    for (let k = 0; k < 37; k++) {
      const x0 = rand() * 2048,
        h = 102 + rand() * 288
      for (let i = 0; i < 26; i++) {
        const a = rand() * 2 - 1,
          x = x0 + a * 99,
          y = 512 - (1 - 0.62 * a * a) * h * (0.48 + 0.52 * rand())
        c.strokeStyle = '#433318'
        c.lineWidth = rand() * 4
        c.beginPath()
        c.moveTo(x0, 514)
        c.lineTo(x, y)
        c.stroke()
        for (let l = 0; l < 70; l++) {
          let u = rand() * tau,
            r = rand() * 39
          const hue = 29 + rand() * 39
          c.fillStyle = 'hsl(' + hue + ',29%,' + (13 + rand() * 31 + (425 - y) * 0.057) + '%)'
          c.fillRect(x + r * sin(u), y + r * cos(u), rand() * 8 + 2, rand() * 5 + 2)
        }
      }
    }
  })
  const material = new T.MeshBasicMaterial({
    map: hedge,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  material.onBeforeCompile = (s) => {
    s.uniforms.lane = lane
    s.vertexShader =
      'uniform float lane;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
 vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
 mvPosition.z=mod(mvPosition.z-lane+1536.,3072.)-1536.;
 mvPosition=modelViewMatrix*mvPosition;
 gl_Position=projectionMatrix*mvPosition;`,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
 vec4 total=vec4(0.);
 for(int i=-5;i<=5;i++){
 vec4 h=texture2D(map,vMapUv+vec2(.005*float(i),0.));
 total+=vec4(h.rgb*h.a,h.a);}
 diffuseColor*=vec4(total.rgb/max(.0001,total.a),total.a/11.);
 `,
    )
  }
  verge(lane)
  const shrubs = new T.InstancedMesh(new T.PlaneGeometry(1, 1), material, 854)
  const cc = new T.Object3D()
  let patch = 497
  const sample = () => (patch = Math.imul(patch, 48271) >>> 0) / 4294967296
  for (let i = 0; i < 854; i++) {
    let z = (i * trackLength) / 854,
      h = 0.67 + (0.79 + sample() * 0.82) * (0.5 + 0.5 * cos(0.271 * z + 2 * sin(0.074 * z)))
    cc.position.set(4.85 + sample() * 0.5, h * 0.5 - 1.42, z)
    cc.rotation.y = -PI * 0.5
    cc.scale.set(5 + sample() * 3, h, 1)
    cc.updateMatrix()
    shrubs.setMatrixAt(i, cc.matrix)
  }
  shrubs.frustumCulled = false
  shrubs.renderOrder = -4
  scene.add(shrubs)
  return (d: number) => {
    lane.value = d
    field.offset.y = (-d / (384 / 9)) % 2
    line.position.z = -(d % 2.46)
  }
}
function woods() {
  const a = tex('grove0.webp'),
    b = tex('grove1.webp')
  a.anisotropy = b.anisotropy = 2
  const items: Elm[] = []
  let groveSeed = 64352
  const later = () => (groveSeed = Math.imul(groveSeed, 16807) >>> 0) / 4294967296
  for (let k = 0; k < 8; k++)
    for (let j = 0; j < 676; j++) {
      const near = j < 32,
        mid = j < 105
      const sample = k ? later : rand
      const x =
        (near ? 7 + sample() * 5 : mid ? 15 + sample() * 24 : 44 + sample() * 76) * (sample() < 0.25 ? -1 : 1)
      const start = sample() * 384,
        h = near ? 5.9 + sample() * 5 : mid ? 5 + sample() * 9 : 4 + sample() * 10
      const z = (start > 192 ? start - 384 : start) + 384 * k
      const kind = Math.floor(sample() * 32),
        w = h * (0.77 + 0.41 * sample())
      if (x > 0 && z > -64 && z < 131) {
        if (near && z > -13 && z < 94) continue
        if (!near && x < 81 && sin(z * 0.151 + x * 0.036) < 0.96) continue
      }
      if (k && near && sin(z * 0.043) + 0.75 * sin(z * 0.134) < -0.56) continue
      if (x > 0 && Math.abs(z - viaduct) < 185) {
        const offset = x - bridgeX(z)
        if (Math.abs(offset) < 7 || (offset < 0 && Math.abs(z - viaduct) < 109 && sin(j * 879.36) < 0.97))
          continue
      }
      if (
        x > 0 &&
        z > 1865 &&
        z < 2030 &&
        x < 67 &&
        Math.abs(z - 1945) + x * 0.25 < 85 &&
        sin(j * 774.212) < 0.93
      )
        continue
      items.push({ x, z: (z + trackLength) % trackLength, width: w, height: h, kind })
    }
  for (const [x, z, w, h, kind] of [
    [9, 1, 6, 7, 13],
    [10, 36, 9.7, 12.8, 8],
    [7.9, 74, 6, 9.6, 7],
    [10, 83, 8, 7.6, 4],
    [19, 18, 8, 7.7, 12],
    [27, 58, 10, 10, 13],
    [41, 42, 8, 6.8, 19],
  ]) {
    items.push({ x, z, width: w, height: h, kind })
  }
  for (const edge of [34.7, 61.5, 91]) {
    for (let z = -34; z < 122; z += 0.69 + later() * 0.74) {
      if (Math.abs(z + edge - 72) < 3.3 || Math.abs(z - 88) < 2.1) continue
      const x = edge - 0.164 * z - 2.7 * sin(0.053 * z) + 0.7 * (later() - 0.5)
      items.push({
        x,
        z: (z + trackLength) % trackLength,
        width: 4.23 + later() * 2.06,
        height: 1.32 + later() * 1.51,
        kind: [2, 5, 7, 10, 15][Math.floor(later() * 5)],
      })
    }
  }
  const stand = (x: number, z: number, h: number, kind: number, aspect: number) => {
    items.push({ x, z: (z + trackLength) % trackLength, width: h * aspect, height: h, kind })
  }
  for (let i = 0; i < 270; i++) {
    const z = (i * trackLength) / 270 + later() * 7
    const x = 82 + 21 * sin(0.033 * z) + later() * 36
    const family = later() > 0.47 ? 3 : 0
    for (let k = 0; k < 6; k++) {
      const h = 4 + later() * 7 + 4 * sin(i * 0.314) ** 2
      stand(
        x + 13 * (later() - 0.5),
        z + 19 * (later() - 0.5),
        h,
        4 * Math.floor(later() * 8) + (k === 2 ? 1 : family),
        0.94 + later() * 0.63,
      )
    }
  }
  for (let i = 0; i < 195; i++) {
    const z = (trackLength * (i + later())) / 195
    if (Math.abs(z - viaduct) < 158 || Math.abs(z - 1940) < 77 || z < 132 || z > 3050) continue
    const x = 16 + later() * 30
    for (let j = 0; j < 5; j++)
      stand(
        x + later() * 4,
        z + later() * 14,
        2.1 + later() * 3.5,
        4 * Math.floor(8 * later()) + (j % 2 ? 3 : 0),
        1.15 + later() * 0.63,
      )
  }
  for (const [x, z, h] of [
    [24, -12, 9],
    [32, 8, 8],
    [21, 45, 10],
    [57, 22, 11],
    [60, -27, 10],
    [37, 87, 9],
    [16, 114, 8],
  ]) {
    for (let j = 0; j < 5; j++)
      stand(
        x + later() * 7,
        z + later() * 9,
        h * (0.48 + later() * 0.75),
        [0, 3, 9, 8, 15][j],
        1.17 + later() * 0.34,
      )
  }
  for (const edge of [34.7, 61.5, 91])
    for (let z = -42; z < 145; z += 1.6 + later() * 2.7) {
      const x = edge - 0.164 * z - 2.7 * sin(0.053 * z)
      if (Math.abs(z + edge - 72) < 4) continue
      stand(x - 1.8, z, 1.2 + later() * 1.72, [0, 3, 11, 12, 8][Math.floor(later() * 5)], 1.97 + later())
    }
  items.sort((a, b) => Math.abs(b.x) - Math.abs(a.x))
  const layers = items
    .flatMap((t) => {
      const trunk = { ...t, branch: 0, depth: Math.abs(t.x) }
      if (trunk.depth > 36 || t.height < 4.1) return [trunk]
      return [
        trunk,
        ...(trunk.depth < 18 ? [-2, -1, 1, 2] : [-1, 1]).map((branch) => ({
          ...t,
          branch,
          depth: trunk.depth - t.width * (0.116 + 0.055 * branch),
        })),
      ]
    })
    .sort((a, b) => b.depth - a.depth)
  const geometry = new T.PlaneGeometry(1, 1)
  const material = new T.ShaderMaterial({
    uniforms: {
      forest: globals.forest,
      one: { value: a },
      two: { value: b },
      distanceTravelled: { value: 0 },
      velocity: { value: 0 },
    },
    transparent: true,
    forceSinglePass: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader:
      elevation +
      `
 attribute vec4 positionSize;
 attribute vec2 tileIndex;
 varying vec3 leaves;
 uniform float distanceTravelled,velocity;
 varying vec2 localUV;
 varying vec4 tileData;
 varying float haze;
 varying float branch;
 void main(){
 float z=mod(positionSize.y-distanceTravelled+1536.,3072.)-1536.;
 // Stable clusters, keyed to the root of each tree, not the moving camera.
 float d=positionSize.y;
 float grove=sin(d*.034+.47*sin(positionSize.x*.7))+sin(d*.0097)*.58+sin(tileIndex.x*12.3)*.39;
 float groveBlend=smoothstep(884.,1070.,d)*(1.-smoothstep(2680.,2860.,d));
 vec3 tint=mix(vec3(.48,.87,.53),vec3(1.47,.52,.29),smoothstep(-1.38,1.6,grove));
 float family=fract(sin(dot(positionSize.xy,vec2(.13,.271)))*531.);
 if(abs(z)>205.){gl_Position=vec4(0.,0.,2.,1.);return;}
 leaves=mix(vec3(.44,.74,.33),vec3(1.34,.84,.58),smoothstep(.08,.83,family))*mix(vec3(1.),tint,groveBlend*.46);
 leaves*=mix(.21,1.08,smoothstep(.045,.83,uv.y+.15*family));
 leaves*=mix(1.,.76,smoothstep(27.,61.,abs(positionSize.x)));
 leaves*=mix(.67,1.16,family);
 branch=tileIndex.y;
 bool bush=positionSize.w<3.;
 vec3 axis=vec3(positionSize.x,rise(positionSize.xy)-(bush?.37*positionSize.w:.27),z);
 if(bush)leaves*=vec3(.46,.68,.41);
 vec3 wp=axis+vec3(0.,uv.y*positionSize.w,(uv.x-.5)*positionSize.z);
 if(branch!=0.){
  float seed=sin(positionSize.y*9.6+branch*1.7);
  float lateral=(uv.x-.5)*(.61+.115*seed);
  float depth=(.116+.055*branch)+lateral*branch*.32;
  float lean=.115+seed*.031;
  wp=axis+vec3(-sign(axis.x)*depth*positionSize.z,
   (.564+(uv.y-.58)*.76+.09*seed)*positionSize.w,
   (branch*lean+lateral)*positionSize.z);
  leaves*=vec3(.72,.71,.68)+.53*smoothstep(.44,.94,uv.y)+.098*seed;
 }

 localUV=uv;
 float l=length(cameraPosition-wp);
 haze=1.-exp(-l*l*.000033);
 // Alternate variants within the same silhouette family in the atlas.
 float variant=mod(tileIndex.x+branch*4.+32.,32.);
 tileData=vec4(mod(variant,4.),3.-floor(mod(variant,16.)/4.),step(16.,variant),velocity*.00145/positionSize.z*(1.+.6*abs(branch)));
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
    fragmentShader: `
 uniform sampler2D one,two;uniform float forest;varying vec3 leaves;
 varying vec2 localUV;
 varying vec4 tileData;
 varying float haze;
 varying float branch;
 void main(){
 if(branch!=0.&&localUV.y<.365)discard;
 vec4 sum=vec4(0.);
 for(int j=-3;j<=3;j++){
 vec2 uv=localUV+vec2(tileData.w*float(j),0.);
 vec2 p=(clamp(uv,.002,.998)+tileData.xy)*.25;
 vec4 leaf=tileData.z>.5?texture2D(two,p):texture2D(one,p);
 sum+=vec4(leaf.rgb*leaf.a,leaf.a);
 }
 if(sum.a<.019)discard;
 vec3 color=sum.rgb/sum.a;
 float inner=smoothstep(.1,.54,localUV.y);
 float luma=dot(color,vec3(.22,.69,.09));
 color*=.84+.34*smoothstep(.12,.49,luma);
 color*=forest*vec3(1.37,1.25,1.01)*leaves*mix(.55,1.,inner);
 color=mix(color,vec3(.326,.343,.358),haze*.72);
 float veil=branch==0.?1.:smoothstep(.365,.56,localUV.y)*.91;
 gl_FragColor=vec4(color,sum.a*veil/7.);
 }`,
  })
  geometry.setAttribute(
    'positionSize',
    new T.InstancedBufferAttribute(new Float32Array(layers.flatMap((o) => [o.x, o.z, o.width, o.height])), 4),
  )
  geometry.setAttribute(
    'tileIndex',
    new T.InstancedBufferAttribute(new Float32Array(layers.flatMap((o) => [o.kind, o.branch])), 2),
  )
  const crowns = new T.InstancedMesh(geometry, material, layers.length)
  crowns.renderOrder = -7
  crowns.frustumCulled = false
  scene.add(crowns)
  const shade = canopyTrack(items, trackLength, a, b, globals.slope.value, globals.windowSun.value)
  const move = (d: number, speed: number) => {
    material.uniforms.distanceTravelled.value = d % trackLength
    material.uniforms.velocity.value = speed
    const s = globals.windowSun.value
    shade(d)
    return 1 - (s.x + s.y + s.z + s.w) * 0.25
  }
  return { move, items }
}
export function route() {
  const { move: tree, items } = woods(),
    meadow = landscape(items),
    buildings = valley()
  const particles = new T.BufferGeometry(),
    verts = []
  for (let i = 0; i < 500; i++) verts.push(rand() * 1.85 - 0.74, 0.46 + rand() * 1.51, rand() * 3.09 - 1.58)
  particles.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  const motes = new T.Points(
    particles,
    new T.ShaderMaterial({
      uniforms: globals,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float phase;uniform vec2 slope;uniform vec4 windowSun;varying float power;
 void main(){vec3 p=position;float t=phase*.024;
 p+=vec3(sin(p.y*64.+t),cos(8.*p.x+t),sin(t*.6+p.z*28.))*.067;
 vec4 v=modelViewMatrix*vec4(p,1.);
 // Project each mote back to its window. Leaves attenuate the four
 // sections independently, just as on the bench and table.
 vec2 uv=p.zy+slope*(1.2-p.x);
 float opening=max(.39-abs(uv.x+.866),.54-abs(uv.x-.64));
 float cut=smoothstep(-.035,.04,min(opening,min(uv.y-.8,1.994-uv.y)));
 float dim=mix(mix(windowSun.x,windowSun.y,smoothstep(-1.17,-.56,uv.x)),
 mix(windowSun.z,windowSun.w,smoothstep(.27,1.02,uv.x)),smoothstep(-.53,.1,uv.x));
 float flux=(.39+.21*sin(50.*position.z+t*3.7+position.x*16.));
 power=cut*dim*flux*smoothstep(.12,.55,-v.z);
 gl_Position=projectionMatrix*v;gl_PointSize=clamp((2.3+1.38*flux)/-v.z,1.,5.);}`,
      fragmentShader: `varying float power;void main(){gl_FragColor=vec4(1.,.89,.57,power*max(0.,1.-length(gl_PointCoord-.5)*2.));}`,
    }),
  )
  scene.add(motes)
  scene.fog = new T.FogExp2(0xffedd6, 0.00575)
  let distance = 0
  return (dt: number, t: number, set?: number, rolling = 1) => {
    const speed = rolling * (10.2 + 2.75 * sin(0.057 * t) + 0.72 * sin(0.238 * t))
    distance = set ?? distance + dt * speed
    buildings(distance)
    meadow(distance)
    const shade = tree(distance, speed)
    globals.speed.value = speed
    globals.phase.value = distance % 20000
    globals.sun.value = 1 - shade
    return distance
  }
}
