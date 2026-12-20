import * as T from 'three'
import shape from './assets/gauntlet.bin?url&inline'
import { tan } from '../../engine/geometry/kit'
const { PI } = Math
let source
function pattern() {
  if (source) return source
  const blob = atob(shape.slice(shape.indexOf(',') + 1))
  const buffer = Uint8Array.from(blob, (x) => x.charCodeAt(0)).buffer
  const [size, count] = new Uint32Array(buffer, 0, 2)
  const coords = new Int16Array(buffer, 8, 3 * size)
  const raw = new Uint8Array(buffer, 8 + 6 * size, 5 * size)
  const mesh = new T.BufferGeometry()
  const pos = new Float32Array(3 * size),
    tone = new Float32Array(3 * size),
    relax = new Float32Array(3 * size)
  for (let i = 0; i < size; i++) {
    let j = i * 3,
      k = i * 5
    for (let u = 0; u < 3; u++) {
      pos[j + u] = coords[j + u] / 160000
      tone[j + u] = raw[k + u] / 255
    }
    const thumb = raw[k + 3] / 255,
      digit = raw[k + 4] / 255
    relax[j] = -0.0011 * thumb + 0.012 * digit
    relax[j + 1] = pos[j + 1] * 0.25 * digit
    relax[j + 2] = -0.00015 * thumb - 0.0001 * digit
  }
  mesh.setAttribute('position', new T.BufferAttribute(pos, 3))
  mesh.setAttribute('craft', new T.BufferAttribute(tone, 3))
  mesh.setIndex(new T.BufferAttribute(new Uint16Array(buffer, 8 + 11 * size, count * 3), 1))
  mesh.computeVertexNormals()
  mesh.morphAttributes.position = [new T.BufferAttribute(relax, 3)]
  const bent = new T.BufferGeometry()
  const open = pos.map((x, i) => x + relax[i])
  bent.setAttribute('position', new T.BufferAttribute(open, 3))
  bent.setIndex(mesh.index)
  bent.computeVertexNormals()
  const delta = bent.attributes.normal.array.map((v, i) => v - mesh.attributes.normal.array[i])
  mesh.morphAttributes.normal = [new T.BufferAttribute(delta, 3)]
  bent.dispose()
  mesh.morphTargetsRelative = true
  source = mesh
  return mesh
}
function kidskin() {
  const m = new T.MeshStandardMaterial({ color: '#412f25', roughness: 0.53 })
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      hide: { value: tan.map },
      pebbles: { value: tan.normalMap },
      polish: { value: tan.roughnessMap },
    })
    shader.vertexShader =
      'attribute vec3 craft;varying vec3 leatherAt,facets,stitches;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   facets=normal;leatherAt=position*13.26;stitches=craft;
  `,
      )
    shader.fragmentShader =
      `
   varying vec3 leatherAt,facets,stitches;
   uniform sampler2D hide,pebbles,polish;
   float pore(vec3 p){
    vec3 a=fract(p*.1031);a+=dot(a,a.zyx+31.32);return fract((a.x+a.y)*a.z);
   }
   vec3 hideAt(sampler2D sheet,vec3 p){
    vec3 w=pow(abs(facets),vec3(4.));
    w/=max(.00001,w.x+w.y+w.z);
    return texture2D(sheet,p.zy).rgb*w.x+texture2D(sheet,p.xz).rgb*w.y+texture2D(sheet,p.xy).rgb*w.z;
   }
  ` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   float occl=stitches.x;
   float ridge=stitches.y;
   float silk=smoothstep(.18,.89,stitches.z);
   float grain=hideAt(hide,leatherAt).g;
   float stipple=pore(floor(leatherAt*224.))-.5;
   float relief=hideAt(pebbles,leatherAt*1.28).r;
   diffuseColor.rgb*=mix(.72,1.48,grain)*(.76+.47*relief+.26*ridge+.212*stipple);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.282,.178,.112),silk*.68);
   diffuseColor.rgb*=.088+.912*occl;
  `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(.246+hideAt(polish,leatherAt).r*.26+.093*stipple+.095*(1.-occl)-ridge*.048+silk*.24,.31,.8);
  `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
   #include <normal_fragment_maps>
   vec2 pores=hideAt(pebbles,leatherAt*1.28).rg-.5+vec2(stipple,pore(floor(leatherAt*197.))-.5)*.212;
   vec3 T1=normalize(cross(normal,vec3(.0,1.,.016)));
   normal=normalize(normal+(T1*pores.x+cross(normal,T1)*pores.y)*.78);
  `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
   outgoingLight*=.286+.714*occl;
   #include <opaque_fragment>
  `,
        )
  }
  return m
}
function band(parent, material, profile, fold = 0) {
  const verts = [],
    uv = [],
    indices = [],
    steps = 96
  for (let i = 0; i < profile.length; i++) {
    const [a, w, h] = profile[i]
    for (let j = 0; j <= steps; j++) {
      const u = (2 * PI * j) / steps
      const p =
        Math.sin(7 * u + 0.091 * a) * 0.42 +
        0.44 * Math.sin(4 * u + a * 0.013) +
        0.28 * Math.cos(u * 11 + 0.2 * a)
      const pitch = 0.75 * Math.sin(u * 4 + 0.88) + 0.67 * Math.cos(u * 3 - 0.073 * a)
      const along = -a - 11 + pitch * fold
      const val = 1 - T.MathUtils.smoothstep(a, 108, 168)
      const cross = (w + fold * p) * Math.cos(u) * (1 - 0.061 * val) + 1.86 * val
      verts.push(
        (along * 0.48481 - cross * 1.124 * 0.87462) * 0.001,
        (along * 0.87462 + cross * 1.124 * 0.48481) * 0.001,
        (-20 + (h * 1.055 + p * fold) * Math.sin(u)) * 0.001,
      )
      uv.push((j / steps) * 3, a * 0.013)
      const b = i * (steps + 1) + j
      if (i && j) indices.push(b - steps - 2, b - 1, b, b - steps - 2, b, b - steps - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const obj = new T.Mesh(geo, material)
  obj.receiveShadow = obj.castShadow = true
  parent.add(obj)
  return obj
}
export function glove(watch) {
  const hand = new T.Mesh(pattern(), kidskin())
  hand.name = 'Left hand • fitted kid leather'
  hand.castShadow = hand.receiveShadow = true
  watch.add(hand)
  const wrist = new T.Group()
  watch.add(wrist)
  const shirt = new T.MeshStandardMaterial({ color: 0xbda98a, side: T.DoubleSide, roughness: 0.8 })
  const wool = new T.MeshStandardMaterial({ color: 0x24272c, side: T.DoubleSide, roughness: 0.93 })
  const hem = new T.MeshStandardMaterial({ color: 0x978674, side: T.DoubleSide, roughness: 0.78 })
  const seam = new T.MeshStandardMaterial({ color: 0x161518, side: T.DoubleSide, roughness: 0.87 })
  const gold = new T.MeshStandardMaterial({ color: 0xc19657, metalness: 0.78, roughness: 0.3 })
  wool.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 weave;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n weave=uv;')
    s.fragmentShader =
      'varying vec2 weave;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   float yarn=sin(weave.x*537.+abs(fract(weave.y*2.)-.5)*57.);
   diffuseColor.rgb*=1.+.21*yarn+.24*step(.93,fract(weave.x*6.));
  `,
      )
  }
  const cuff = [
    [86, 27, 19],
    [85, 30, 22],
    [85, 31, 23],
    [87, 31.5, 23.5],
    [102, 32.7, 24.3],
    [109, 33.1, 25.5],
  ]
  band(wrist, shirt, cuff, 0.68)
  band(
    wrist,
    hem,
    [
      [88, 31.66, 23.63],
      [88.55, 31.76, 23.72],
    ],
    0.68,
  )
  band(
    wrist,
    wool,
    [
      [102, 32, 24],
      [99, 34, 26],
      [98, 36, 28],
      [99, 38, 30],
      [102, 38.8, 31],
      [111, 39, 32],
      [141, 40, 31],
      [151, 42, 33],
      [160, 41, 32],
      [256, 48, 39],
    ],
    1.24,
  )
  band(
    wrist,
    seam,
    [
      [103.3, 39.1, 31.34],
      [104.2, 39.16, 31.4],
    ],
    1.24,
  )
  const pin = new T.Mesh(new T.CylinderGeometry(0.0041, 0.0044, 0.003, 32), gold)
  pin.position.set(-0.0692, -0.0808, 0.0024)
  pin.rotation.x = 1.27
  wrist.add(pin)
  const insert = new T.Mesh(new T.CylinderGeometry(0.0033, 0.00334, 0.00082, 40), seam)
  insert.position.y = 0.00137
  pin.add(insert)
  const lip = new T.Mesh(new T.TorusGeometry(0.00357, 0.00038, 9, 44), gold)
  lip.rotation.x = Math.PI / 2
  lip.position.y = 0.00153
  pin.add(lip)
  const eye = new T.Mesh(new T.SphereGeometry(0.00138, 16, 12), gold)
  eye.position.y = 0.00161
  eye.scale.y = 0.42
  pin.add(eye)
  return {
    bend(open) {
      hand.morphTargetInfluences[0] = 1 - T.MathUtils.smoothstep(open, 0.29, 0.94)
    },
    dispose() {
      hand.material.dispose()
      wrist.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      hand.removeFromParent()
      wrist.removeFromParent()
    },
  }
}
