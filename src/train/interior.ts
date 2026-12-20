import {windowAir} from '../render/shafts'
import {countryside} from './passage'
import * as T from 'three'
import shell from '../art/cabin.bin?url'
import bounce from '../art/diffuse-2ff9a3eb.png'
import forest from '../art/grove0.webp'
import {architecture,place,solid,space,texture} from '../render/space'

export async function carriage(){
  const [{world,sun},walls,trees]=await Promise.all([
    space([5,3.98,4.4],3.8),
    architecture(shell,bounce,{
      wood:[11,12,14,15,16,19,30,32,61,62,69,70,71,78,79,81,87],
      metal:[17,18,20,22,29,31,33,39,40,45,46,51,52,57,58,63,72,82,90,91,92,93,94,95],
      leather:[66,67,75,76,84,85],carpet:0,glow:[26],gain:6.3
    }),texture(forest)
  ])
  world.add(walls)
  for(const i of [37,42,43,48,49,54,55,60]){
    const fabric=(walls.children[i] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material
    fabric.color.multiplyScalar(.46)
    fabric.roughness=.98
  }
  const pool=place(world,new T.SpotLight(0xffe4c5,8,4,.36,.74),[1,1.85,.55])
  pool.target=place(world,new T.Object3D(),[-.22,.36,-1.27])
  const sheen=place(world,new T.RectAreaLight(0xcce2ff,1.3,.86,.62),[.88,1.22,-.37])
  sheen.lookAt(.55,.76,.36)
  const roof=solid(world,new T.BoxGeometry(2.6,.04,3.6),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),[0,2.46,0])
  roof.material.shadowSide=T.DoubleSide
  const shade=(walls.children[2] as T.Mesh).material as T.MeshStandardMaterial
  shade.color.set(0x6f4a28)
  shade.transparent=true
  shade.opacity=.44
  const fill=place(world,new T.PointLight(0xffdfb5,.16,3.8),[-.68,1.53,-1.27])
  fill.decay=1.4
  for(const z of [-.82,.69]){
    windowAir(world,sun.position,new T.Vector3(1.14,1.4,z),1,1.13)
    const windowLight=place(world,new T.RectAreaLight(0xfff2da,3.7,.94,1.13),[1.14,1.46,z])
    windowLight.lookAt(0,.72,z-.4)
  }
  const lamp=place(world,new T.PointLight(0xffbd61,0,1.5),[.92,1,.21])
  const glass=(walls.children[88] as T.Mesh).material as T.MeshStandardMaterial
  glass.roughness=.23
  glass.metalness=.19
  glass.color.set(0x0c5116)
  glass.emissive.set(0x0d4215)
  glass.emissiveIntensity=.23
  world.backgroundIntensity=2.32
  world.backgroundRotation.y=2.46
  const picture=new T.Texture()
  picture.colorSpace=T.SRGBColorSpace
  picture.image=world.background instanceof T.Texture?world.background.image:trees.image
  picture.offset.set(.46,.408)
  picture.repeat.set(.224,.16)
  picture.needsUpdate=true
  const view=solid(world,new T.PlaneGeometry(.438,.293),new T.MeshStandardMaterial({map:picture,color:0xc3a486}),[0,1.634,-1.619])
  view.castShadow=false
  world.fog=new T.FogExp2(0xe0d9cc,.025)
  const move=await countryside(world,trees)
  const travel=(seconds:number)=>{
    sun.intensity=10.4-6.2*move(seconds*9)
  }
  return {world,sun,lamp,travel,walls}
}

