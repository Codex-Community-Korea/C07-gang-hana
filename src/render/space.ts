import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js'
import walnut from '../art/walnut_veneer_diff_2k.jpg'
import hide from '../art/leather_white_diff_2k.jpg'
import rug from '../art/blake-rug.jpg'
import sky from '../art/hills.jpg'

export type Point = [number,number,number]
export const v=(...xyz:Point)=>new T.Vector3(...xyz)
export function place<A extends T.Object3D>(root:T.Object3D, child:A, xyz:Point) {
  root.add(child)
  child.position.set(...xyz)
  return child
}
export const brass = new T.MeshStandardMaterial({color:0xeab765,metalness:.82,roughness:.29})
export function solid(root:T.Object3D,shape:T.BufferGeometry,finish:T.Material,xyz:Point) {
  const part=place(root,new T.Mesh(shape,finish),xyz)
  part.castShadow=part.receiveShadow=true
  return part
}
export function block(root:T.Object3D,mat:T.Material,xyz:Point,size:Point,radius=0) {
  return solid(root,radius?new RoundedBoxGeometry(...size,3,radius):new T.BoxGeometry(...size),mat,xyz)
}
const cache=new Map<string,Promise<T.Texture>>()
export function texture(url:string,linear=false) {
  if(!cache.has(url)) cache.set(url,new T.TextureLoader().loadAsync(url).then(t=>{
    t.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace
    t.anisotropy=4
    return t
  }))
  return cache.get(url)!
}
export async function space(light:Point,span:number) {
  RectAreaLightUniformsLib.init()
  const world=new T.Scene()
  const background=await texture(sky)
  background.mapping=T.EquirectangularReflectionMapping
  world.background=world.environment=background
  world.environmentIntensity=.26
  world.backgroundIntensity=1.47
  world.backgroundRotation.y=2.6
  const sun=place(world,new T.DirectionalLight(0xffdeb1,5.3),light)
  sun.castShadow=true
  sun.shadow.mapSize.set(3072,3072)
  sun.shadow.normalBias=.0012
  sun.shadow.bias=-.00012
  sun.shadow.radius=3
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.05,far:22})
  sun.shadow.camera.updateProjectionMatrix()
  world.add(new T.HemisphereLight(0xffe7ce,0xb78364,.45))
  return {world,sun}
}

export interface Finish {
  wood:number[]
  leather:number[]
  metal:number[]
  carpet:number
  glow:number[]
  gain:number
}
export async function architecture(url:string,lighting:string,key:Finish){
  const [buffer,indirect,wood,leather,carpet]=await Promise.all([
    fetch(url).then(result=>{
      if(!result.ok||!result.body)throw Error('모델을 불러오지 못했습니다.')
      return new Response(result.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    }),texture(lighting,true),texture(walnut),texture(hide),texture(rug)
  ])
  indirect.channel=1
  for(const t of [wood,leather])t.wrapS=t.wrapT=T.RepeatWrapping
  const model=new T.Group()
  const view=new DataView(buffer)
  let cursor=0
  while(cursor<buffer.byteLength) {
    const id=model.children.length
    const count=view.getUint32(cursor,true),total=view.getUint32(cursor+4,true)
    const color=new T.Color().fromArray(new Float32Array(buffer,cursor+8,3))
    cursor+=20
    const packed=new Int16Array(buffer,cursor,count*8)
    cursor+=packed.byteLength
    const pos=new Float32Array(count*3),normal=new Int16Array(count*3)
    const uv=new Float32Array(count*2),uv1=new Uint16Array(count*2)
    const cloth=id===key.carpet
    const skin=key.leather.includes(id)
    const timber=key.wood.includes(id)
    const metal=key.metal.includes(id)
    let hasLight=false
    for(let j=0;j<count;j++) {
      const k=8*j
      for(let axis=0;axis<3;axis++){
        pos[j*3+axis]=packed[k+axis]/5000
        normal[j*3+axis]=packed[k+5+axis]
      }
      const x=pos[j*3],y=pos[j*3+1],z=pos[j*3+2]
      const side=Math.abs(normal[3*j])>23000
      const top=Math.abs(normal[3*j+1])>21000
      uv[2*j]=cloth?x/1.2+.5:skin?(x+z)*1.35:(side?z:x)*.74
      uv[2*j+1]=cloth?z/2.7+.42:skin?(y-z*.45)*1.65:(top?z:y)*.9
      uv1[2*j]=packed[k+3]
      uv1[2*j+1]=packed[k+4]
      if(packed[k+3])hasLight=true
    }
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.BufferAttribute(pos,3))
    shape.setAttribute('normal',new T.BufferAttribute(normal,3,true))
    shape.setAttribute('uv',new T.BufferAttribute(uv,2))
    shape.setAttribute('uv1',new T.BufferAttribute(uv1,2,true))
    shape.setIndex(new T.BufferAttribute(new Uint32Array(buffer,cursor,total),1))
    cursor+=4*total
    if(timber)color.multiply(new T.Color(2.15,3.15,3.42))
    if(skin)color.multiplyScalar(2.2)
    if(cloth)color.set(0xc0907c)
    const mat=new T.MeshStandardMaterial({
      map:timber?wood:skin?leather:cloth?carpet:null,color,
      metalness:metal?.77:.02,roughness:metal?.32:skin?.31:timber?.35:.76,
      lightMap:hasLight?indirect:null,lightMapIntensity:key.gain,
      emissive:key.glow.includes(id)?new T.Color(1.5,1,.55):0
    })
    mat.shadowSide=T.DoubleSide
    solid(model,shape,mat,[0,0,0])
  }
  return model
}
