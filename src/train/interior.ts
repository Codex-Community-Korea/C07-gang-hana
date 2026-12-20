import * as T from 'three'
import shell from '../art/cabin.bin?url'
import bounce from '../art/diffuse-2ff9a3eb.png'
import forest from '../art/grove0.webp'
import landscape from '../art/met436535.jpg'
import {architecture,place,solid,space,texture} from '../render/space'

export async function carriage(){
  const [{world,sun},walls,trees,art]=await Promise.all([
    space([5,3.73,4.74],3.8),
    architecture(shell,bounce,{
      wood:[11,12,14,15,16,19,30,32,61,62,69,70,71,78,79,81,87],
      metal:[17,18,20,22,29,31,33,39,40,45,46,51,52,57,58,63,72,82,90,91,92,93,94,95],
      leather:[66,67,75,76,84,85],carpet:0,glow:[1,2,26],gain:6.3
    }),texture(forest),texture(landscape)
  ])
  world.add(walls)
  const roof=solid(world,new T.BoxGeometry(2.6,.04,3.6),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),[0,2.46,0])
  roof.material.shadowSide=T.DoubleSide
  const fill=place(world,new T.PointLight(0xffdfb5,1.65,3.8),[-.68,1.53,-1.27])
  fill.decay=1.4
  for(const z of [-.82,.69]){
    const windowLight=place(world,new T.RectAreaLight(0xfff2da,3.4,.94,1.13),[1.14,1.46,z])
    windowLight.lookAt(0,.72,z-.4)
  }
  const lamp=place(world,new T.PointLight(0xffbd61,0,1.5),[.92,1,.21])
  const glass=(walls.children[88] as T.Mesh).material as T.MeshStandardMaterial
  glass.roughness=.14
  glass.color.set(0x0c421d)
  const view=solid(world,new T.PlaneGeometry(.438,.293),new T.MeshStandardMaterial({map:art}),[0,1.634,-1.619])
  view.castShadow=false
  world.fog=new T.FogExp2(0xfce4c7,.036)
  const rows=Array.from({length:34},(_,i)=>{
    const tile=trees.clone()
    tile.offset.set((i%4)*.25+.003,(Math.floor(i/4)%4)*.25+.003)
    tile.repeat.set(.244,.244)
    tile.anisotropy=1
    const height=3.8+2.1*Math.cos(i*1.23)
    const plant=place(world,new T.Mesh(new T.PlaneGeometry(height,height),
      new T.MeshBasicMaterial({map:tile,alphaTest:.19,alphaToCoverage:true,side:T.DoubleSide,color:new T.Color(1.12,1.05,.92)})),
      [4+(i%5)*4,height/2-1.95,0])
    plant.rotation.y=-Math.PI/2
    return plant
  })
  const travel=(seconds:number)=>{
    const d=seconds*9
    let shade=0
    rows.forEach((tree,i)=>{
      const z=(i*17.81+d)%65-32
      tree.position.z=z
      if(i%5===0)shade+=Math.exp(-((z-3)**2)*.54)
    })
    sun.intensity=6.6-2.6*shade
  }
  return {world,sun,lamp,travel,walls}
}

