import { group } from '../folio/bindery'
import { line, ellipse, text, rng } from '../folio/materials'
import { cutPaper, lift, blossoms } from './papercraft'

const iron='#302931', brass='#c4a279', ivory='#ffefd5', red='#8a333b', green='#263d40'
const tau=Math.PI*2

function platform(c) {
  const rand=rng(49)
  c.translate(210,0)
  const sky=c.createLinearGradient(0,0,0,322)
  sky.addColorStop(0,'#605868')
  sky.addColorStop(.5,'#dca794')
  sky.addColorStop(.67,ivory)
  sky.addColorStop(1,'#625260')
  c.fillStyle=sky
  c.beginPath()
  c.roundRect(-172,8,344,310,[172,172,6,6])
  c.fill()
  c.clip()
  c.fillStyle=ivory
  c.beginPath()
  c.arc(-24,166,37,0,tau)
  c.fill()
  for(let i=0;i<96;i++) {
    const x=rand()*340-170,y=rand()*160+32
    line(c,x,y,x+rand()*54,y,'#ffe9cd65',rand()*2)
  }
  for(let i=0;i<50;i++) {
    const x=rand()*340-170,h=rand()*58+18
    c.fillStyle=i%2 ? '#83707a' : '#594b55'
    c.fillRect(x,220-h,16,h)
    if(i%4===0) c.fillRect(x+3,190-h,4,36)
    for(let j=0;j<4;j++) line(c,x+4,224-h+j*8,x+4,227-h+j*8,ivory,2)
  }
  for(const s of [-1,1]) {
    c.save()
    c.scale(s,1)
    c.fillStyle='#665462'
    c.fill(new Path2D('M21 219L177 222V322H142Z'))
    for(const x of [53,100,145]) line(c,x,318,4,219,iron,5)
    for(const x of [50,97,142]) line(c,x,318,4,219,ivory,1.7)
    for(let i=0;i<17;i++) {
      const d=95*(i/17)**2
      line(c,0,219+d,1.16*d+6,219+d,'#382e36',.6+d*.026)
    }
    for(let i=0;i<6;i++) {
      const x=26+i*i*5,y=215+.54*x
      line(c,x,y,x,y-x*.84,iron,1+x*.038)
      ellipse(c,x,y-x*.84,x*.047,x*.073,ivory,x*.07)
    }
    c.restore()
  }
}

function hall(c) {
  c.translate(210,0)
  for(const r of [112,148,170,180]) {
    c.beginPath()
    c.arc(0,191,r,Math.PI,tau)
    c.strokeStyle=iron
    c.lineWidth=r===112 ? 5 : 9
    c.stroke()
    c.strokeStyle=brass
    c.lineWidth=1.7
    c.stroke()
  }
  for(let i=0;i<=30;i++) {
    const a=i*Math.PI/30
    const x=Math.cos(a),y=Math.sin(a)
    line(c,x*111,191-y*111,x*180,191-y*180,iron,3.1)
    line(c,x*149,191-y*149,170*Math.cos(a+.1),191-170*Math.sin(a+.1),brass,2)
  }
  for(const s of [-1,1]) {
    c.save()
    c.scale(s,1)
    for(const x of [122,164]) {
      c.fillStyle=iron
      c.fillRect(x-9,171,18,139)
      for(const dx of [0,6]) line(c,x-dx,177,x-dx,306,brass,2)
      for(const y of [171,179,284,302]) line(c,x-16,y,x+16,y,iron,7)
    }
    c.fillStyle=iron
    c.fill(new Path2D('M185 204V154L158 128L122 154L73 126Q96 154 118 211V193Q142 177 185 204'))
    c.restore()
  }
  line(c,0,15,0,92,iron,9)
  line(c,0,15,0,92,brass,2)
  c.translate(0,104)
  c.fillStyle=ivory
  c.beginPath()
  c.arc(0,0,52,0,tau)
  c.fill()
  for(const [r,col,w] of [[53,iron,12],[56,brass,2],[49,brass,2],[32,red,1]]) ellipse(c,0,0,r,r,col,w)
  const hours='XII I II III IV V VI VII VIII IX X XI'.split(' ')
  for(let i=0;i<60;i++){
    line(c,0,-46,0,-43,iron,i%5 ? 1 : 2)
    if(i%5===0)text(c,hours[i/5],0,-34,11,iron,'center','Caslon')
    c.rotate(tau/60)
  }
  line(c,5,6,-21,-16,iron,4)
  line(c,-5,6,23,-25,iron,2.5)
  ellipse(c,0,0,3,3,red,4)
}

function ticket(c) {
  c.translate(194,92)
  const stock=new Path2D('M-186 -82H186V-16A16 16 0 0 0 186 16V82H-186V16A16 16 0 0 0 -186 -16Z')
  c.fillStyle=ivory
  c.fill(stock)
  c.clip(stock)
  c.fillStyle=green
  c.fillRect(-186,-82,372,164)
  for(let j=0;j<2;j++) {
    c.save()
    c.scale(1-j*.038,1-j*.092)
    c.lineWidth=2
    c.strokeStyle=brass
    c.stroke(stock)
    c.restore()
  }
  c.fillStyle='#f0dbb9'
  c.fillRect(-161,-64,322,128)
  for(let x=-163;x<=163;x+=8) {
    for(const s of [-1,1]) ellipse(c,x,73*s,9,4,brass,.82,.36*s)
    ellipse(c,x,0,11,61,'#94684649',.68,.21)
  }
  c.fillStyle=green
  c.fillRect(-161,-63,245,36)
  text(c,'VESPER  RAIL',-38,-36,23,ivory,'center','Caslon',3)
  text(c,'FIRST CLASS',-41,9,28,iron,'center','Caslon',2)
  for(const y of [19,22]) line(c,-142,y,62,y,green,1)
  text(c,'17  OCT  1894',-92,47,13,iron,'center','Caslon',1)
  text(c,'004216',20,48,17,red,'center','Caslon',2)
  c.setLineDash([3,4])
  line(c,85,-82,85,82,iron,2)
  c.setLineDash([])
  for(const y of [-51,51]) ellipse(c,123,y,4,4,brass,4)
  text(c,'CAR',123,-25,12,green,'center','Caslon',2)
  text(c,'IV',123,18,43,iron,'center','Caslon')
  text(c,'WEST',123,35,11,red,'center','Caslon',1)
  c.translate(-117,15)
  c.rotate(-.32)
  c.globalAlpha=.74
  for(const r of [37,32,21]) ellipse(c,0,0,r,r,red,r===37 ? 3 : 1)
  for(let i=0;i<20;i++) {
    line(c,0,24,0,29,red,2)
    c.rotate(tau/20)
  }
  text(c,'V',0,10,32,red,'center','Caslon')
}

export function departure(book,img,folded) {
  const stage=group(book,-254,-126,17)
  const panels=[]
  function panel(y,h,angle,draw) {
    const hinge=group(stage,0,y,panels.length*2)
    const sheet=cutPaper(hinge,img,420,h,h/2,0,draw)
    folded.drawImage(sheet.material.map.image,44,436-y-h,420,h)
    panels.push({hinge,sheet,angle})
  }
  panel(38,322,.8,platform)
  panel(18,310,1.02,hall)
  panel(0,164,1.18,c=>{
    c.translate(210,82)
    c.scale(.89,.91)
    blossoms(c)
  })
  const pass=group(book,254,-139,18)
  stage.visible=pass.visible=false
  pass.rotation.z=.055
  const card=cutPaper(pass,img,388,184,92,0,ticket)
  return (flip,open)=>{
    stage.visible=flip===1
    pass.visible=flip>.28
    if (!pass.visible) return
    for(const [i,{hinge,sheet,angle}] of panels.entries()) {
      const u=lift(open,(2-i)*.1)
      hinge.rotation.x=u*angle
      sheet.bend(u*(i===1 ? -17 : 19))
    }
    pass.rotation.x=.05+.26*open
    card.bend(-9+29*open)
  }
}
