import * as T from 'three'
import grass from '../art/fields.jpg'
import {place,texture} from '../render/space'

export async function countryside(world:T.Scene,atlas:T.Texture){
  const earth=(await texture(grass)).clone()
  earth.wrapS=earth.wrapT=T.RepeatWrapping
  earth.repeat.set(7,10)
  const hills=new T.PlaneGeometry(105,270,70,140)
  hills.rotateX(-Math.PI/2)
  const points=hills.getAttribute('position')
  for(let i=0;i<points.count;i++){
    const x=points.getX(i)+53,z=points.getZ(i)
    points.setY(i,-1.4+Math.min(1,x/37)*(.9+1.7*Math.sin(x*.16)+.69*Math.cos(z*.076)))
  }
  hills.computeVertexNormals()
  const meadow=place(world,new T.Mesh(hills,new T.MeshBasicMaterial({map:earth,color:new T.Color(1.58,1.55,1.45)})),[53,0,0])
  meadow.material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec3 streak = vec3(0.);
      for(int j=-4;j<=4;j++)streak+=texture2D(map,vMapUv+vec2(0.,float(j)*.002)).rgb;
      diffuseColor.rgb*=streak/9.;
    `)
  }
  const wood=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:atlas,side:T.DoubleSide,alphaTest:.16,alphaToCoverage:true,color:new T.Color(1.25,1.07,.95)
  }),148)
  const tiles=new Float32Array(wood.count*2)
  for(let i=0;i<wood.count;i++)tiles.set([(i*7)%4,Math.floor(i/4)%4],i*2)
  wood.geometry.setAttribute('tile',new T.InstancedBufferAttribute(tiles,2))
  wood.material.onBeforeCompile=s=>{
    s.vertexShader='attribute vec2 tile;\n'+s.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv=(tile+.016+vMapUv*.968)*.25;')
  }
  wood.frustumCulled=false
  world.add(wood)
  const proxy=new T.Object3D()
  proxy.rotation.y=-Math.PI/2
  return (distance:number)=>{
    earth.offset.y=distance/27
    let occlusion=0
    for(let i=0;i<wood.count;i++){
      const x=i<6?6:19+((i*37)%45)
      const z=(distance+i*23.05+95)%180-90
      const h=4.3+3.6*Math.sin(i*2.93)**2
      proxy.position.set(x,h*.5-1.55+Math.min(1,x/37)*(.9+1.7*Math.sin(x*.16)+.69*Math.cos(z*.076)),z)
      proxy.scale.set(h,h,1)
      proxy.updateMatrix()
      wood.setMatrixAt(i,proxy.matrix)
      if(i<6)occlusion+=Math.exp(-((z-5)**2)*.39)
    }
    wood.instanceMatrix.needsUpdate=true
    return occlusion
  }
}
