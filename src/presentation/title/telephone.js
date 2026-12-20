import * as T from 'three'
import { group, box, mesh, batch, mat } from '../folio/bindery'
import { paint, tex, text, ellipse } from '../folio/materials'
import { turned, tube, barrel, footprint, rim } from './workshop'

function dial(body, {gold, bronze, black, rubber}) {
  const disc = group(body,0,-68,122)
  disc.rotation.x = .736
  disc.scale.setScalar(.87)
  barrel(disc,black,0,0,0,119,16,114,72)
  rim(disc,bronze,0,0,8,114,4)
  const face=paint(232,232,3)
  face.fillStyle='#edd4a3'
  face.fillRect(0,0,232,232)
  for(const radius of [106,91,35,31]) ellipse(face,116,116,radius,radius,'#482613',1.1)
  text(face,'VESPER',116,109,10,'#6c3822','center','Caslon',1)
  text(face,'423',116,131,19,'#2d201b','center','Caslon',1)
  const plate = new T.Shape()
  plate.absarc(0,0,86,0,Math.PI*2,false)
  for(let i=0;i<10;i++) {
    const a = -.37 + i*.544
    const x=Math.cos(a), y=Math.sin(a)
    text(face,String((i+1)%10),116+x*98,121-y*98,15,'#38261c','center','Caslon')
    const hole = new T.Path()
    hole.absarc(x*66,y*66,13,0,Math.PI*2,true)
    plate.holes.push(hole)
    barrel(disc,rubber,x*66,y*66,10,14,1,14,24)
    mesh(disc,new T.TorusGeometry(13.7,1.5,6,24),gold,x*66,y*66,20)
  }
  const print = mat('#fff5df',.56,0,{map:tex(face)})
  mesh(disc,new T.CircleGeometry(111,72),print,0,0,9)
  const centre = new T.Path()
  centre.absarc(0,0,36,0,Math.PI*2,true)
  plate.holes.push(centre)
  mesh(disc,new T.ExtrudeGeometry(plate,{depth:6,bevelSize:.8,bevelThickness:1,bevelSegments:2,curveSegments:24}),bronze,0,0,13)
  for(const r of [37,47,85]) rim(disc,gold,0,0,20,r,2)
  tube(disc,gold,5,[[77,-76,12],[71,-67,32],[52,-58,32]])
}

function receiver(body, {bronze,gold,black,rubber}) {
  const column=group(body,0,78,195)
  turned(column,black,0,0,0,[[71,0],[71,11],[65,19],[46,24],[43,45],[34,48],
    [29,63],[27,97],[39,104],[39,121],[23,129],[24,150],[0,150]])
  for(const [z,r] of [[10,69],[27,47],[47,40],[64,32],[102,39],[123,39]]) rim(column,gold,0,0,z,r,3)
  for(let i=0;i<24;i++) {
    const a=i*Math.PI/12
    barrel(column,bronze,28*Math.cos(a),28*Math.sin(a),80,1.4,30,1,6)
  }
  const grip=group(column,0,0,186)
  const handle=group(grip)
  handle.rotation.y=Math.PI/2
  turned(handle,black,0,0,0,[[0,-116],[25,-116],[25,-89],[19,-75],[18,75],[25,89],[25,116],[0,116]])
  for(let i=-12;i<=12;i++) mesh(handle,new T.TorusGeometry(18,1,4,24),rubber,0,0,i*5.5)
  for(const s of [-1,1]) {
    tube(column,bronze,7,[[0,0,131],[38*s,0,109],[77*s,0,119],[94*s,0,157]])
    tube(column,gold,5,[[94*s,-32,200],[94*s,-24,166],[94*s,3,159],[94*s,28,166],[94*s,33,200]])
    const ferrule=group(grip,s*138,0,0)
    ferrule.rotation.y=s*Math.PI/2
    barrel(ferrule,bronze,0,0,0,15,86)
    for (const h of [-38,-30,21,27]) rim(ferrule,gold,0,0,h,17,3)
    for (const h of [-32,-26,-17]) rim(ferrule,gold,0,0,h,24,2)
    const pivot=group(grip,s*184,0,0)
    turned(pivot,bronze,0,0,0,[[22,-31],[22,11],[18,19],[12,21],[9,33],[0,34]])
    for(const z of [-24,7,14]) rim(pivot,gold,0,0,z,22,2)
  }
  const ear=group(grip,184,0,0)
  turned(ear,black,0,0,0,[[0,-87],[47,-87],[59,-81],[65,-74],[66,-62],[58,-55],
    [51,-43],[33,-39],[22,-24],[0,-24]],64)
  for(const [z,r] of [[-76,64],[-62,66],[-55,58],[-37,32]]) rim(ear,gold,0,0,z,r,2)
  const horn=group(grip,-184,0,0)
  turned(horn,bronze,0,0,0,[[13,-46],[20,-41],[34,-36],[54,-32],[54,-24],[25,-19],[0,-19]])
  rim(horn,gold,0,0,-28,54,3)
  tube(horn,black,14,[[0,0,-37],[1,0,-68],[14,-3,-90],[32,-6,-95]])
  const lip=group(horn,30,-6,-96)
  lip.rotation.y=1.37
  lip.rotation.z=-.67
  lip.rotation.order='ZYX'
  turned(lip,black,0,0,0,[[14,-6],[16,3],[26,13],[42,20],[45,26],[42,31],[35,29],[16,14],[0,13]])
  rim(lip,gold,0,0,23,44,2.5)
  barrel(lip,bronze,0,0,16,23,4)
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6
    barrel(lip,rubber,14*Math.cos(a),14*Math.sin(a),19,3.3,2,3.3,10)
  }
}
function cord(body, rubber) {
  const curve=new T.CatmullRomCurve3([
    [-184,78,404],[-246,115,396],[-284,114,300],[-279,98,150],[-271,52,16],
    [-263,-118,13],[-232,-205,14],[-149,-215,14],[-106,-199,15],[-114,-166,19],
  ].map(p=>new T.Vector3(...p)))
  const count=680, frame=curve.computeFrenetFrames(count,false)
  const points=[]
  for(let i=0;i<=count;i++) {
    const t=i/count, angle=t*Math.PI*101
    const p=curve.getPointAt(t)
    p.addScaledVector(frame.normals[i],Math.cos(angle)*8)
    p.addScaledVector(frame.binormals[i],Math.sin(angle)*8)
    points.push(p.toArray())
  }
  tube(body,rubber,4.7,points,count)
}

export function telephone({scene}, metal) {
  const {bronze,black,enamel} = metal
  const body=group(scene,702,661,-72)
  body.rotation.z=-.19
  body.scale.setScalar(.87)
  footprint(body,402,336)
  box(body,404,338,31,black,0,0,18,14)
  box(body,396,330,6,bronze,0,0,34,3)
  const shell=new T.BoxGeometry(369,306,154,1,1,1)
  const p=shell.attributes.position
  for(let i=0;i<p.count;i++) {
    if(p.getZ(i)>0) p.setXY(i,p.getX(i)*.76,p.getY(i)<0 ? 17 : 133)
  }
  shell.computeVertexNormals()
  mesh(body,shell,enamel,0,0,111)
  box(body,298,144,15,black,0,77,188,7)
  box(body,301,142,4,bronze,0,77,182,2)
  for(const side of [-1,1]) {
    tube(body,bronze,3,[[180*side,-152,36],[158*side,-72,111],[140*side,16,188]])
    for(const y of [29,123]) barrel(body,metal.gold,side*121,y,197,6,4)
    for(const n of [0,1,2]) tube(body,metal.gold,1.4,[[side*(101+n*13),-151,39],[side*(110+n*11),-70,113],[side*(89+n*19),16,190]])
  }
  dial(body,metal)
  receiver(body,metal)
  cord(body,metal.rubber)
  batch(body)
}
