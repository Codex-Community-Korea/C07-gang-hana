import { batch, box, contactShadow, group, mat, plane } from '../folio/bindery'
import { bindery, landscape, line, paint, paper, rng, tex, text } from '../folio/materials'
import { footprint } from './workshop'

function library({scene,materials}, {bronze}) {
  const stack=group(scene,-814,765,-72)
  const {img,leather}=materials
  const stock=paint(400,80,2)
  const rand=rng(42)
  stock.fillStyle='#c4a174'
  stock.fillRect(0,0,400,80)
  for (let i=0;i<94;i++) line(stock,0,i*.85,400,i*.85+rand(),'#3e261674',rand()*.97)
  const edges=mat('#b89977',.87,0,{map:tex(stock)})
  let bottom=0
  for(const [title,w,d,h,color,angle,x] of [
    ['City Register',511,368,87,'#372225',.12,0],
    ['Jurisprudence',456,311,68,'#172b2a',-.09,-25],
    ['Veyrholt',442,308,97,'#4b211c',.21,0],
  ]) {
    const volume=group(stack,x,0,bottom)
    volume.rotation.z=angle
    footprint(volume,w-4,d-6)
    const hide=mat(color,.55,.08,{normalMap:leather.normalMap})
    const cover=paint(w,d)
    bindery(cover,img,w,d,false)
    text(cover,title,w/2,d*.51,39,'#cfa869','center','Scriptorium')
    text(cover,'M D C C C X C I V',w/2,d*.63,11,'#dcb576','center','Caslon',2)
    box(volume,w-16,d-13,h-14,edges,0,0,h/2,4)
    for(const z of [5,h-5]) box(volume,w,d,9,hide,0,0,z,4)
    box(volume,w,32,h,hide,0,-d/2+11,h/2,13)
    for (const side of [-1,1]) {
      for(const dx of [30,41,102]) {
        box(volume,6,32,h+1,hide,side*(w/2-dx),-d/2+8,h/2,3)
        box(volume,1.8,31,h,bronze,side*(w/2-dx),-d/2+7,h/2,1)
      }
    }
    const label=paint(226,h)
    label.fillStyle=color
    label.fillRect(0,0,226,h)
    text(label,title.toUpperCase(),113,h*.56,16,'#d3a96d','center','Caslon',1.4)
    for (const y of [10,h-10]) line(label,14,y,212,y,'#b38c62')
    plane(volume,226,h,mat('#d9bd94',.74,0,{map:tex(label)}),0,-d/2-5.3,h/2).rotation.x=Math.PI/2
    plane(volume,w-8,d-8,mat('#e6c29b',.65,0,{map:tex(cover),normalMap:leather.normalMap}),0,0,h-.4)
    bottom+=h
  }
  batch(stack)
}

function gazette({scene,materials}) {
  const {img}=materials
  const papers=group(scene,989,-193,-70)
  papers.rotation.z=-.19
  const w=339,h=444
  const print=paint(w,h,2)
  paper(print,img,w,h,2)
  const ink='#261d19'
  text(print,'The Vesper Gazette',w/2,53,34,ink,'center','UnifrakturMaguntia')
  text(print,'VEYRHOLT     ·     OCTOBER   1894',w/2,73,10,ink,'center','Caslon',1.7)
  for (const y of [17,20,59,79,81,408,412]) line(print,14,y,w-14,y,ink,.94)
  text(print,'THE BLAKE HOUSE INQUIRY',w/2,106,19,ink,'center','Caslon',.65)
  landscape(print,img.room,17,117,198,120)
  const rand=rng(103)
  for(let j=0;j<3;j++) {
    for(let y=j<2 ? 246 : 120; y<403; y+=4.84) {
      for(let x=17; x<102;) {
        const length=5+rand()*16
        line(print,x+j*104,y,x+j*104+length,y,'#332116cf',.6+rand())
        x+=length+2.1
      }
    }
  }
  contactShadow(papers,3,-4,1,w,h,20,.83)
  for (let i=0;i<3;i++) {
    const q=plane(papers,w,h,mat(i===2 ? '#b09b88' : '#887666',.9,0,{map:tex(print)}),0,0,2+i*1.5)
    q.rotation.z=[.083,-.058,0][i]
  }
  materials.fitPart('clasp',papers,-99,193,8,-.1)
}

export function archive(desk,metal) {
  library(desk,metal)
  gazette(desk)
}
