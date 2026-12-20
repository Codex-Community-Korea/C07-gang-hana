import * as T from 'three'
import { group, box, mesh, batch, contactShadow, mat } from '../folio/bindery'
import { paint, tex, text, ellipse } from '../folio/materials'
import { turned, tube, barrel, rim } from './workshop'

function dial(body, {gold, bronze, black, rubber}) {
  const disc = group(body,0,-62,125)
  disc.rotation.x = .69
  barrel(disc,black,0,0,0,119,16,114,72)
  rim(disc,bronze,0,0,8,114,4)
  const face=paint(232,232,3)
  face.fillStyle='#edd4a3'
  face.fillRect(0,0,232,232)
  for(const radius of [106,91,35,31]) ellipse(face,116,116,radius,radius,'#482613',1.1)
  text(face,'VESPER',116,109,10,'#6c3822','center','Caslon',1)
  text(face,'423',116,131,19,'#2d201b','center','Caslon',1)
  for(let i=0;i<10;i++) {
    const a = -.37 + i*.544
    const x=Math.cos(a), y=Math.sin(a)
    text(face,String((i+1)%10),116+x*98,121-y*98,15,'#38261c','center','Caslon')
    barrel(disc,rubber,x*66,y*66,14,12.7,6,13.5,20)
    mesh(disc,new T.TorusGeometry(13.7,1.5,6,24),gold,x*66,y*66,17)
  }
  const print = mat('#fff5df',.56,0,{map:tex(face)})
  mesh(disc,new T.CircleGeometry(111,72),print,0,0,9)
  mesh(disc,new T.RingGeometry(36,86,80),bronze,0,0,13)
  for(const r of [37,47,85]) rim(disc,gold,0,0,14,r,2)
  tube(disc,gold,5,[[77,-76,12],[71,-67,25],[52,-58,25]])
}

function receiver(body, {bronze,gold,black, rubber}) {
  const column=group(body,0,78,186)
  turned(column,bronze,0,0,0,[[71,0],[71,11],[65,19],[46,24],[43,45],[34,48],
    [29,63],[24,115],[42,124],[42,141],[23,149],[24,178],[0,178]])
  for(const [z,r] of [[10,69],[27,47],[47,40],[64,32],[123,41],[141,44]]) rim(column,gold,0,0,z,r,3)
  const grip=group(column,0,0,208)
  for(const s of [-1,1]) {
    tube(column,bronze,9,[[0,0,157],[43*s,0,153],[85*s,0,175],[94*s,0,200]])
    tube(column,gold,5,[[94*s,-32,220],[94*s,-24,187],[94*s,3,181],[94*s,28,191],[94*s,33,219]])
    const cap=group(grip,s*178,0,0)
    cap.rotation.y=s*.23
    turned(cap,black,0,0,0,[[0,-107],[76,-107],[80,-102],[76,-88],[65,-79],[48,-72],[36,-54],
      [28,-24],[31,6],[28,19],[20,27],[0,28]])
    for(const [r,z] of [[77,-102],[70,-82],[37,-55],[30,-20],[30,13]]) rim(cap,gold,0,0,z,r,3)
    barrel(cap,rubber,0,0,-109,60,4)
    turned(cap,bronze,0,0,28,[[17,0],[18,9],[11,13],[9,23],[0,24]],32)
    const ferrule=group(grip,s*120,0,0)
    ferrule.rotation.y=s*Math.PI/2
    barrel(ferrule,bronze,0,0,0,23,76)
    for (const h of [-37,-29,25,32]) rim(ferrule,gold,0,0,h,23,3)
  }
  const handle=group(grip)
  handle.rotation.y=Math.PI/2
  barrel(handle,black,0,0,0,19,232)
  for(let i=-12;i<=12;i++) mesh(handle,new T.TorusGeometry(19,1.5,4,20),rubber,0,0,i*6)
}

function cord(body, rubber) {
  const curve=new T.CatmullRomCurve3([
    [182,82,410],[235,104,425],[309,85,335],[309,81,146],[285,34,16],
    [274,-91,12],[219,-160,13],[172,-87,15],[209,18,25],[170,70,45],
  ].map(p=>new T.Vector3(...p)))
  const count=650, frame=curve.computeFrenetFrames(count,false)
  const points=[]
  for(let i=0;i<=count;i++) {
    const t=i/count, angle=t*Math.PI*135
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
  body.rotation.z=-.28
  contactShadow(body,0,0,1,402,336,28,.9)
  contactShadow(body,60,-35,1,384,301,63,.62)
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
  dial(body,metal)
  receiver(body,metal)
  cord(body,metal.rubber)
  batch(body)
}
