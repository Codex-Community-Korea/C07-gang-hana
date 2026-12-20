import * as T from 'three'
import source from '../art/props.bin?url'
import {place,solid} from '../render/space'

const leather=0x964924,edge=0x592f1d,silk=0xcd995f,gold=0xb68847,porcelain=0xddd2b6,dark=0x26170f
const finishes:Record<number,number[]>={
  0:[silk,dark,0xe2bf8d,leather,edge,0x603622,gold,0x943d1f,gold,edge,dark,edge,0x16382c,silk,leather,porcelain,dark],
  1:[edge,leather,gold,leather,edge,silk,edge,dark,porcelain,leather,0x6d371c,gold,dark,gold],
  4:[gold,porcelain,gold,0x795339,0x4e1e05],
  5:[porcelain,gold,gold,0x744023],
  7:[dark,gold,dark,gold,dark,edge,gold],
  8:[dark,gold,dark],9:[gold,0x97632e,gold]
}
export async function collection(grain:T.Texture){
  const result=await fetch(source)
  if(!result.ok||!result.body)throw Error('소품 파일을 열 수 없습니다.')
  const data=await new Response(result.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const parts=Array.from({length:10},()=>new T.Group())
  let at=0
  while(at<data.byteLength){
    const [part,section,count,length]=new Uint32Array(data,at,4)
    const rgb=finishes[part][section]??0xc78436
    at+=16
    const points=new Float32Array(data,at,count*3)
    at+=points.byteLength
    const normals=new Int16Array(data,at,count*3)
    at+=normals.byteLength
    const shade=new Uint16Array(data,at,count)
    at+=shade.byteLength
    const mesh=new T.BufferGeometry()
    const tint=new Float32Array(count*3),uv=new Float32Array(count*2)
    for(let i=0;i<count;i++){
      const a=.18+.82*shade[i]/255
      tint.set([a,a,a],3*i)
      uv[2*i]=points[3*i]*1.7
      uv[2*i+1]=(points[3*i+1]+points[3*i+2]) * 1.7
    }
    mesh.setAttribute('position',new T.BufferAttribute(points,3))
    mesh.setAttribute('normal',new T.BufferAttribute(normals,3,true))
    mesh.setAttribute('color',new T.BufferAttribute(tint,3))
    mesh.setAttribute('uv',new T.BufferAttribute(uv,2))
    mesh.setIndex(new T.BufferAttribute(new Uint32Array(data,at,length),1))
    at+=length*4
    const hide=rgb===leather||rgb===edge
    const metal=rgb===gold||part===9
    const mat=new T.MeshStandardMaterial({color:rgb,side:T.DoubleSide,vertexColors:true,
      map:hide?grain:null,roughness:metal?.25:hide?.41:.28,metalness:metal?.73:.01})
    solid(parts[part],mesh,mat,[0,0,0])
  }
  const [bag,lid,,,cup,saucer,,pen,cap,chain]=parts
  place(bag,lid,[0,.236,-.111])
  pen.add(cap)
  return {bag,lid,cup,saucer,pen,cap,chain}
}
