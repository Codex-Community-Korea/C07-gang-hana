import * as T from 'three'
import {texture} from './space'
import probes from '../art/irradiance.bin?url'
import day from '../art/day-2ff9a3eb.png'

function inject(source:string,chunk:string,body:string){
  const mark='#include <'+chunk+'>'
  if(!source.includes(mark))throw Error('Unsupported shader chunk '+chunk)
  return source.replace(mark,mark+'\n'+body)
}

export async function cabinLight(root:T.Scene){
  const [sky,bytes]=await Promise.all([texture(day,true),fetch(probes).then(r=>r.arrayBuffer())])
  if(bytes.byteLength!==6*14*100*3)throw Error('객실 광량 자료 손상')
  const pixels=new Uint8Array(bytes)
  const rgba=new Uint8Array(pixels.length/3*4)
  for(let i=0;i<pixels.length;i++)rgba[i+Math.floor(i/3)]=pixels[i]
  const volume=new T.Data3DTexture(rgba,10,10,84)
  volume.magFilter=volume.minFilter=T.LinearFilter
  volume.needsUpdate=true
  const power={value:1},sunlight={value:1},lamp={value:0}
  const prepared=new Set<T.MeshStandardMaterial>()
  root.traverse(node=>{
    if(!(node instanceof T.Mesh))return
    const m=node.material
    if(!(m instanceof T.MeshStandardMaterial)||prepared.has(m))return
    prepared.add(m)
    m.lightMapIntensity=0
    m.customProgramCacheKey=()=> 'cabin-bounce'
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{roomLight:{value:volume},windowLight:{value:sky},power,sunlight,lamp})
      shader.vertexShader='varying vec3 cell;\n'+inject(shader.vertexShader,'project_vertex',
        'cell = (modelMatrix * vec4(transformed,1.)).xyz;')
      shader.fragmentShader=`
        uniform highp sampler3D roomLight;
        uniform sampler2D windowLight;
        uniform float power, sunlight, lamp;
        varying vec3 cell;
        vec3 lobe(vec3 uv, float side, float cosine) {
          uv.z += (side + (cosine < 0. ? 1. : 0.)) / 6.;
          return texture(roomLight,uv).rgb * cosine*cosine;
        }
      `+inject(shader.fragmentShader,'lights_fragment_maps',`
        vec3 q = clamp((cell + vec3(1.14,-.045,1.65)) / vec3(2.28,2.34,3.3),0.,1.);
        vec3 addr = (vec3(.5)+q*vec3(9,9,13))/vec3(10,10,84);
        vec3 dir = normalize(transpose(mat3(viewMatrix))*normal);
        vec3 bounce = 3.7*(lobe(addr,0.,dir.x)+lobe(addr,2.,dir.y)+lobe(addr,4.,dir.z));
        #ifdef USE_LIGHTMAP
          vec4 base = texture(windowLight,vLightMapUv);
          vec4 flux = lightMapTexel * lightMapTexel;
          vec3 incident = 4.8*base.rgb*base.rgb + vec3(1.,.59,.24)*base.a*base.a*lamp;
          incident += 9.*(sunlight*flux.rgb + vec3(.81,.76,.68)*flux.a);
          bounce=mix(bounce,incident,step(.0002,vLightMapUv.x)*.83);
        #endif
        irradiance += power*bounce;
      `)
    }
  })
  return {
    toggle(){power.value=1-power.value},
    update(strength:number,lit:boolean){sunlight.value=strength;lamp.value=lit?1.3:0}
  }
}
