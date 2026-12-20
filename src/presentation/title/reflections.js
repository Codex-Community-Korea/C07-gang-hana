import * as T from 'three'

export function study() {
  const room = new T.Scene()
  room.background = new T.Color(0x252330)
  const geometry = new T.PlaneGeometry()
  function panel(color,radiance,x,y,z,w,h) {
    const wall = new T.Mesh(geometry,new T.MeshBasicMaterial({
      color:new T.Color(color).multiplyScalar(radiance), side:T.DoubleSide,
    }))
    wall.position.set(x,y,z)
    wall.scale.set(w,h,1)
    wall.up.set(0,0,1)
    wall.lookAt(0,0,0)
    room.add(wall)
  }
  for (let i=-1;i<=1;i++) for (const z of [1,4]) {
    panel(0xbad9ff,10,6+i,6-i,z,1.18,2.7)
  }
  panel(0xffefcf,11,-6,-3,1.9,2.5,1.3)
  panel(0xffca93,5,-6,-3,1,2.2,.31)
  panel(0xffebc8,1.6,.01,-3,-3,5,3.6)
  panel(0xffedcd,1.1,1,0,7,6,6)
  panel(0xffcb99,3.6,-3,-9,2,.36,6)
  panel(0xffcb99,2.7,-2,-9,2,.17,6)
  panel(0xb1caff,2.2,6,-6,1,.6,5)
  room.dispose = ()=>{
    geometry.dispose()
    for (const wall of room.children) wall.material.dispose()
  }
  return room
}
