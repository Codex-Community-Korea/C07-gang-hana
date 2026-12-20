import * as T from 'three'
import { batch, box, group, mat, mesh, plane } from '../folio/bindery'
import { paint, tex, text, line } from '../folio/materials'
import { barrel, footprint, rim, tube, turned } from './workshop'

function keys(body, {gold, bronze, black, nickel, rubber}) {
  const bank = group(body,0,-148,80)
  bank.rotation.x = .32
  box(bank,578,264,8,rubber,0,0,-19,4)
  const letters = ['ZXCVBNM,./','ASDFGHJKL;', 'QWERTYUIOP', '1234567890']
  const caps = paint(596,262,3)
  const labels = mat('#fff8de',.44,0,{map:tex(caps),alphaTest:.4})
  for(let i=-10;i<=10;i++) box(bank,3,234,5,bronze,26*i,5,-11)
  letters.forEach((row,r) => {
    const y = (r-1.5)*54+14
    for (let i=0;i<row.length;i++) {
      const x = (i-4.5)*54 + [10,0,-13,2][r]
      barrel(bank,nickel,x,y,7,4,40,4,10)
      box(bank,6,55,7,black,x,y+22,3)
      box(bank,2,47,2,nickel,x,y+22,7)
      turned(bank,black,x,y,18,[[4,0],[12,6],[19,8],[19,17],[0,17]],24)
      turned(bank,gold,x,y,26,[[18,0],[20,2],[20,10],[19,12],[17,12],[16,9]],24)
      const u = 298+x, v = 131-y
      caps.beginPath()
      caps.arc(u,v,16.9,0,Math.PI*2)
      caps.fillStyle = '#fceace'
      caps.fill()
      text(caps,row[i],u,v+7,22,'#27130f','center','Caslon')
    }
  })
  plane(bank,596,262,labels,0,0,36.6)
  for(const x of [-158,158]) box(bank,10,67,8,nickel,x,-85,14,3)
  box(bank,385,30,20,black,0,-107,27,8)
  box(bank,389,32,5,gold,0,-107,22,2)
  for(const x of [-241,241]) {
    box(bank,73,31,8,bronze,x,-107,22,4)
    box(bank,69,28,13,black,x,-107,29,5)
  }
}

function basket(body, {bronze, nickel, gold, black, rubber}) {
  const panel = paint(566,106)
  panel.fillStyle = '#214139'
  panel.fillRect(0,0,566,106)
  for(let j=0;j<4;j++) for(let i=0;i<17;i++) {
    panel.save()
    panel.translate(i*36+j%2*18,8+j*30)
    panel.fillStyle = '#728776'
    panel.fill(new Path2D('M-13 0L0 -9L13 0L0 9Z'))
    panel.restore()
  }
  const frame = group(body,0,-41,164)
  frame.rotation.x=1.15
  plane(frame,566,106,mat('#ffffff',.27,.18,{map:tex(panel)}))
  for(const y of [-54,54]) box(frame,568,6,6,bronze,0,y,2,2)
  const crest=paint(222,56)
  crest.fillStyle='#122222'
  crest.beginPath()
  crest.roundRect(0,0,222,56,28)
  crest.fill()
  crest.strokeStyle='#d6aa6c'
  crest.lineWidth=2
  crest.stroke()
  text(crest,'Vesper',111,42,46,'#ffd794','center','Scriptorium')
  plane(frame,222,56,mat('#fff3ce',.4,.26,{map:tex(crest),alphaTest:.4}),0,17,2)
  barrel(body,rubber,0,117,214,145,7,145,64)
  const comb = group(body,0,120,256)
  for(let i=-25;i<=25;i++) {
    const bar=group(comb)
    bar.rotation.z=i*.053
    bar.rotation.x=.21
    box(bar,3,125,6,i%2 ? bronze : nickel,0,-82,0)
    box(bar,5,16,10,black,0,-136,3)
    box(bar,3,12,1,nickel,0,-136,8)
  }
  for(const r of [94,151,157]) {
    const arc=Array.from({length:41},(_,i)=>{
      const a=(i-20)*.068
      return [r*Math.sin(a),-r*Math.cos(a),-r*.21]
    })
    tube(comb,r===151 ? gold : bronze,3,arc,40)
  }
  box(body,640,21,19,black,0,113,263,6)
  box(body,610,4,4,nickel,0,101,266)
  for(let i=-30;i<=30;i++) box(body,2,2,i%5 ? 5 : 10,gold,i*10,102,258)
}

function charm(body, {gold, bronze}) {
  const jade = mat('#308370',.24,.17), garnet = mat('#9f2b31',.24,.25)
  const pin = group(body,-331,-49,206)
  pin.rotation.x=1.07
  rim(pin,gold,0,0,0,17,3)
  barrel(pin,garnet,0,0,0,12,9)
  for(const s of [-1,1]) {
    const drop = group(pin,0,-13,0)
    drop.rotation.z=s===1 ? -.19 : -.58
    for(let i=0;i<9;i++) barrel(drop,i%2 ? gold : garnet,0,-i*9,0,4,7,4,10)
    const gem = group(drop,0,-88,0)
    gem.rotation.x=-Math.PI/2
    turned(gem,s>0 ? garnet : jade,0,0,0,[[0,-23],[11,-13],[7,4],[0,15]],8)
    for(const z of [-24,10]) rim(gem,gold,0,0,z,6,2)
    if(s<0) {
      barrel(gem,bronze,0,0,-31,9,12)
      for(let i=-5;i<=5;i++) tube(gem,i%3 ? jade : gold,1.8,[[i,0,-36],[i*1.4,2,-51],[i*2.7,0,-86]],6)
    }
  }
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
  sheet.fillStyle = '#fffaf3'
  sheet.fillRect(0,0,476,287)
  sheet.globalAlpha = .24
  sheet.drawImage(img.paper,0,0,476,287)
  sheet.globalAlpha = .6
  text(sheet,'Private   Correspondence',238,44,27,'#4b3125','center','Scriptorium')
  line(sheet,40,58,436,58,'#996040')
  const rows = ['Veyrholt,  17 October 1894','', 'Dear Mr Hawthorne,','',
    'I ask that you take the westbound train.', 'You will find my letter in the carriage.',
    'Please come alone.']
  sheet.font = '13px monospace'
  sheet.fillStyle = '#3b2922'
  rows.forEach((s,i)=>sheet.fillText(s,46,83+21*i))
  const page = new T.PlaneGeometry(476,287,18,40)
  const p=page.attributes.position
  for(let i=0; i<p.count; i++) {
    const h=p.getY(i)+143.5, x=p.getX(i)
    const t=h/287, bend=Math.sin(x*.011+.7)*t*t
    p.setXYZ(i,x,131+83*t*t+48*t**5+9*bend,254+175*t-62*t**4+8*bend)
  }
  page.computeVertexNormals()
  mesh(body,page,mat('#fffaf8',.93,0,{map:tex(sheet),side:T.DoubleSide}))
  axle(0,121,297,5,692,nickel)
  axle(0,110,284,4,738,black)
  for (const x of [-212,-184,184,212]) axle(x,121,297,11,15,rubber)
  tube(body,nickel,6,[[-329,201,279],[-369,194,329],[-394,115,336],[-431,71,331]])
  axle(-442,68,332,11,65,black)
  axle(-424,68,332,6,36,nickel)
}

export function typewriter({scene,materials}, metal) {
  const {gold,bronze,black,enamel,rubber,nickel} = metal
  const body = group(scene,6,755,-72)
  body.rotation.z = .048
  footprint(body,674,559)
  box(body,678,562,40,black,0,0,27,14)
  box(body,679,560,6,bronze,0,0,31,3)
  box(body,641,283,160,enamel,0,132,127,21)
  box(body,643,295,14,black,0,126,207,6)
  for(const s of [-1,1]) {
    const side=group(body,s*311,-139,91)
    side.rotation.x=.32
    box(side,39,288,70,black,0,0,0,12)
    box(side,3,265,2,gold,6*s,0,35)
    box(body,52,289,178,black,s*316,111,142,14)
    for(const y of [-230,225]) barrel(body,rubber,s*288,y,6,31,12)
    for(const z of [123,214]) box(body,56,294,9,bronze,s*316,111,z,4)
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
  basket(body,metal)
  charm(body,metal)
  keys(body,metal)
  rollers(body,metal,materials.img)
  batch(body)
}
