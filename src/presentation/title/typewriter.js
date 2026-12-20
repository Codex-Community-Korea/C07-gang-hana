import * as T from 'three'
import { batch, box, contactShadow, group, mat, mesh, plane } from '../folio/bindery'
import { paint, paper, tex, text, line } from '../folio/materials'
import { barrel, rim, tube } from './workshop'

function keys(body, {gold, bronze, black, nickel}) {
  const bank = group(body,0,-148,66)
  bank.rotation.x = .29
  box(bank,578,264,10,black,0,0,-13,5)
  const letters = ['ZXCVBNM,./','ASDFGHJKL;', 'QWERTYUIOP', '1234567890']
  const face = mat('#141519',.43,.09)
  const caps = paint(640,256,2)
  const labels = mat('#fff8de',.5,0,{map:tex(caps),alphaTest:.4})
  letters.forEach((row,r) => {
    const y = (r-1.5)*53+14
    for (let i=0;i<row.length;i++) {
      const x = (i-4.5)*54 + [10,0,-13,2][r]
      barrel(bank,nickel,x,y,8,4,34,4,8)
      box(bank,5,78,5,bronze,x,y+29,1)
      barrel(bank,black,x,y,26,19,12,21,24)
      barrel(bank,bronze,x,y,33,21,4,21,24)
      barrel(bank,face,x,y,35,18,2,18,24)
      text(caps,row[i],320+x,135-y,21,'#ffebc1','center','Caslon')
    }
  })
  plane(bank,640,256,labels,0,0,36.5)
  box(bank,351,28,16,black,0,-105,31,7)
  box(bank,356,30,5,gold,0,-105,25,2)
  for(const x of [-236,236]) box(bank,80,29,12,bronze,x,-105,25,5)
}

function rollers(body, {rubber, black, gold, nickel}, img) {
  function axle(x,y,z,r,length,metal) {
    const part = barrel(body,metal,x,y,z,r,length)
    part.rotation.set(0,0,Math.PI/2)
  }
  axle(0,185,271,49,639,rubber)
  axle(0,185,271,13,790,nickel)
  for (const s of [-1,1]) {
    axle(385*s,185,271,33,39,black)
    for(let i=0;i<5;i++) axle(s*(372+6*i),185,271,34,2,i===2 ? gold : rubber)
    axle(s*299,185,271,50,10,gold)
    box(body,22,130,112,black,s*334,186,234,10)
    box(body,36,140,8,black,s*334,186,291,4)
  }
  const sheet = paint(476,287,2)
  paper(sheet,img,476,287,3)
  text(sheet,'Private   Correspondence',238,44,27,'#4b3125','center','Scriptorium')
  line(sheet,40,58,436,58,'#996040')
  const rows = ['Veyrholt,  17 October 1894','', 'Dear Mr Hawthorne,','',
    'I ask that you take the westbound train.', 'You will find my letter in the carriage.',
    'Please come alone.']
  sheet.font = '14px monospace'
  sheet.fillStyle = '#3b2922'
  rows.forEach((s,i)=>sheet.fillText(s,46,83+21*i))
  const page = new T.PlaneGeometry(476,287,18,40)
  const p=page.attributes.position
  for(let i=0; i<p.count; i++) {
    const h=p.getY(i)+143.5, x=p.getX(i)
    p.setXYZ(i,x,133+Math.pow(h/287,1.85)*134+Math.cos(x*.012)*h*.021,254+h*.66)
  }
  page.computeVertexNormals()
  mesh(body,page,mat('#e4d7b9',.92,0,{map:tex(sheet),side:T.DoubleSide}))
  axle(0,121,297,5,655,nickel)
  for (const x of [-212,-184,184,212]) axle(x,121,297,11,15,rubber)
  tube(body,nickel,6,[[-329,201,279],[-369,194,329],[-394,115,336],[-431,71,331]])
  axle(-442,68,332,11,65,black)
}

export function typewriter({scene,materials}, metal) {
  const {gold,bronze,black,enamel,rubber,nickel} = metal
  const body = group(scene,6,755,-72)
  body.rotation.z = .048
  contactShadow(body,12,-9,1,684,546,49,.91)
  contactShadow(body,57,-40,1,646,541,86,.55)
  box(body,678,562,40,black,0,0,27,14)
  box(body,679,560,6,bronze,0,0,31,3)
  box(body,641,294,160,enamel,0,126,127,21)
  box(body,643,295,14,black,0,126,207,6)
  for(const s of [-1,1]) {
    const side=group(body,s*311,-139,81)
    side.rotation.x=.29
    box(side,39,288,70,black,0,0,0,12)
    box(side,3,265,2,gold,6*s,0,35)
    box(body,48,258,178,black,s*316,120,142,10)
    for(const y of [-230,225]) barrel(body,rubber,s*288,y,6,31,12)
    const reel = group(body,228*s,52,219)
    barrel(reel,black,0,0,0,68,18)
    rim(reel,gold,0,0,10,62,2.4)
    rim(reel,bronze,0,0,10,42,1.5)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      barrel(reel,rubber,35*Math.cos(a),35*Math.sin(a),10,12,3,12,16)
    }
    barrel(reel,nickel,0,0,14,9,22)
    tube(body,bronze,3,[[s*226,-10,213],[s*89,63,231],[s*24,104,257]])
    box(body,11,96,31,black,s*25,66,247,4).rotation.x=.3
  }
  const crest=paint(366,56,2)
  text(crest,'Vesper',183,41,41,'#ebc383','center','Scriptorium')
  for(const x of [16,259]) {
    line(crest,x,27,x+90,27,'#c18c50',1.7)
    line(crest,x+18,32,x+72,32,'#c18c50')
  }
  const badge=plane(body,366,56,mat('#fff3ce',.4,.26,{map:tex(crest),alphaTest:.4,emissive:0x67451b}),0,-23,157)
  badge.rotation.x=Math.PI/2
  for(let i=-24;i<=24;i++){
    const a=i*.055
    const bar=group(body,0,123,216)
    bar.rotation.z=a
    box(bar,3,125,6,i%2 ? bronze : nickel,0,-75,0)
    box(bar,5,15,9,black,0,-134,2)
  }
  const comb=Array.from({length:33},(_,i)=>{
    const a=(i-16)*.081
    return [149*Math.sin(a),123-149*Math.cos(a),221]
  })
  tube(body,gold,3,comb)
  keys(body,metal)
  rollers(body,metal,materials.img)
  batch(body)
}
