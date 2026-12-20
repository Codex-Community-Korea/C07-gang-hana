import * as T from 'three'
import { group, mat, plane } from '../folio/bindery'
import { paint, tex, line, ellipse, rng } from '../folio/materials'

const blue = '#243842', black = '#1b2022', paper = '#ffe5b2', gold = '#c79552'
const path = (c, d, color) => {
  c.fillStyle = color
  c.fill(new Path2D(d))
}

function night(c) {
  const rand = rng(117)
  const arch = new Path2D('M20 418V216Q20 83 210 5Q400 83 400 216V418Z')
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(210,418)
    c.scale(1-i*.022, 1-i*.013)
    c.translate(-210,-418)
    c.fillStyle = [black, paper, gold, blue][i]
    c.fill(arch)
    c.restore()
  }
  c.save()
  c.clip(arch)
  for (let j=0; j<180; j++) {
    const x = 55+rand()*310, y = 54+rand()*230, r = rand()**5*3+.4
    if (Math.abs(x-210) > Math.min(166, 1.4*(y-34))) continue
    line(c,x-r,y,x+r,y,paper,.93)
    line(c,x,y-r*1.6,x,y+r*1.6,paper,.89)
  }
  for (let i=0; i<104; i++) {
    const a = i*Math.PI/52, r = 90+rand()*20
    line(c,210+Math.sin(a)*73,163+Math.cos(a)*73,210+Math.sin(a)*r,163+Math.cos(a)*r,'#edc579aa',.95)
  }
  ellipse(c,210,163,72,72,paper,1.6)
  c.beginPath()
  c.arc(210,163,65,0,Math.PI*2)
  c.fillStyle = paper
  c.fill()
  for (let i=0; i<200; i++) {
    const a = rand()*6.28, d = rand()*60
    const x = 210 + Math.sin(a)*d, y = 163 + Math.cos(a)*d
    line(c,x,y,x+rand()*8,y,'#aa69354d',.75)
  }
  for (let j=0; j<2; j++) {
    for (let i=36; i<382; i++) {
      const y = 234+33*j + Math.sin(i*.034+2*j)*22 + Math.sin(i*.087)*6 + rand()*9
      line(c,i,y,i,418,j ? '#625a50' : '#928778',2)
      line(c,i,y,i-12,y+19,'#ffe3b750',.59)
    }
  }
  c.restore()
}

function pine(c,x,y,h,rand) {
  line(c,x,y,x,y-h,black,2)
  for (let i=0; i<95; i++) {
    const t = rand(), dx = (i%2 ? 1 : -1)*h*(t+.13)*(.08+.17*rand())
    const top = y-h+h*.89*t
    path(c,`M${x} ${top}l${dx} ${h*.12}l${-dx} ${-h*.048}Z`,black)
    if (i%4 === 0) line(c,x,top+4,x+dx,top+h*.12,gold,.59)
  }
}

function town(c) {
  const rand = rng(157)
  for (let i=0; i<31; i++) {
    const x = 32+rand()*345, y = 126+rand()*72
    path(c,`M${x} 284V${y}l12 -18l12 18V284Z`,black)
    for (let j=0;j<4;j++) {
      c.fillStyle = rand()>.45 ? paper : gold
      c.fillRect(x+5+8*(j%2),y+5+11*Math.floor(j/2),3,6)
    }
  }
  c.save()
  c.translate(252,8)
  path(c,'M-57 263V128L-43 106V86L-35 70L-28 86V109L-16 95V73L-21 64L-14 65L0 0L13 65H19L15 73V111L31 134V103L43 66L55 103V257Z',black)
  for (const x of [-35,0,43]) {
    const y = x===0 ? 108 : 137
    for (let j=-1; j<=1; j++) line(c,x+j*4,y-18,x+j*4,y,paper,1.8)
    line(c,x-7,y+3,x+7,y+3,gold,1)
  }
  ellipse(c,0,80,9,9,paper,2)
  line(c,-4,78,0,80,paper,1)
  line(c,0,80,0,73,paper,1)
  c.restore()
  for (const [x,h] of [[23,181],[55,226],[88,143],[365,190],[395,165]]) pine(c,x,275,h,rand)
  c.globalCompositeOperation = 'source-atop'
  const mist = c.createLinearGradient(0,60,0,250)
  mist.addColorStop(0,'#547c8600')
  mist.addColorStop(.45,'#47717a88')
  mist.addColorStop(1,'#ddba86')
  c.fillStyle = mist
  c.fillRect(0,0,420,284)
}

function train(c) {
  const rand = rng(71)
  path(c,'M16 130H405V204H16Z',black)
  for (let i=0; i<6; i++) {
    const x=28+62*i
    const arc = new Path2D(`M${x} 206v-22a24 31 0 0 1 48 0v22Z`)
    c.strokeStyle=gold
    c.lineWidth=5
    c.stroke(arc)
    c.save()
    c.clip(arc)
    c.clearRect(x,146,48,62)
    c.restore()
  }
  for (const y of [132,137,143]) line(c,17,y,404,y,gold,y===137?3:1)
  line(c,17,129,404,129,paper,2)
  for (let j=0;j<2;j++) {
    const x = 21+j*99
    c.fillStyle = '#482726'
    c.fillRect(x,74,96,43)
    c.fillStyle = black
    c.fillRect(x-2,70,100,7)
    for(let i=0;i<7;i++) {
      c.fillStyle = i%3 ? paper : gold
      c.fillRect(x+5+i*13,81,8,17)
    }
    line(c,x,104,x+96,104,gold,2)
  }
  path(c,'M205 117V57H199V50Q226 42 252 50V56H246V72H261V59Q271 47 281 59V72H301V62H311V72H321L316 43H312V34H342V43H338L332 72H344V87H356V100H348L370 124H354L347 116Z',black)
  path(c,'M212 58H226V80H212ZM230 58H239V80H230Z M345 76H354V85H345Z',paper)
  for (const x of [252,285,314,337]) line(c,x,74,x,99,gold,2)
  for (const y of [76,80,95,102]) line(c,247,y,341,y,gold,1)
  line(c,20,112,350,112,'#962f22',5)
  for (const x of [36,55,82,101,135,154,181,200,229,265,302,332,349]) {
    const r = x>205 && x<320 ? 17 : 8
    c.fillStyle=black
    c.beginPath()
    c.arc(x,130-r,r,0,Math.PI*2)
    c.fill()
    ellipse(c,x,130-r,r-2,r-2,gold,1.5)
    for (let j=0;j<9;j++)
      line(c,x,130-r,x+Math.cos(j*.698)*r,130-r+Math.sin(j*.698)*r,gold,.8)
  }
  line(c,228,116,300,116,paper,3)
  line(c,313,36,342,36,gold,3)
  line(c,202,53,248,53,gold,1.8)
  for (const [x,h] of [[33,138],[13,87],[394,114],[410,73]]) pine(c,x,203,h,rand)
}

function steam(hinge) {
  const c = paint(64,64,1)
  const wash = c.createRadialGradient(32,32,0,32,32,32)
  wash.addColorStop(0,'#fff6d8')
  wash.addColorStop(.68,'#ffebcbaa')
  wash.addColorStop(1,'#ffebcb00')
  c.fillStyle = wash
  c.fillRect(0,0,64,64)
  const map = tex(c)
  const wisps = Array.from({length:28}, () => {
    const o = new T.Sprite(new T.SpriteMaterial({map, depthWrite:false}))
    hinge.add(o)
    return o
  })
  return (t,open) => {
    wisps.forEach((o,i) => {
      const u = (t*.32+i/wisps.length)%1
      const size = 10+u*51
      o.scale.setScalar(size)
      o.material.opacity = open*.64*(1-u)**1.35
      o.position.set(117-157*u**1.7+Math.sin(i*55)*6*u,171+86*u+9*Math.sin(12*u+t*2)*u,3)
    })
  }
}

export function railway(book) {
  const theatre = group(book,-254,0,16)
  const panels = []
  function cutout(y,h,draw) {
    const c = paint(420,h,2)
    draw(c)
    const hinge = group(theatre,0,y,panels.length*1.1)
    const map = tex(c)
    const face = mat(0xfff0dc,.93,0,{ map, alphaTest:.45, side:T.DoubleSide,
      emissiveMap:map, emissive:0xffeddb, emissiveIntensity: .78 })
    plane(hinge,420,h,face,0,h/2)
    panels.push(hinge)
  }
  cutout(-48,418,night)
  cutout(-82,284,town)
  cutout(-128,204,train)
  const drift = steam(panels[2])
  return (open,t,visible) => {
    theatre.visible = visible
    if (!visible) return
    drift(t,open)
    for (const [i,panel] of panels.entries()) {
      panel.rotation.x = open*(1.05+.11*i)
      panel.scale.y = 1-(1-open)*.17
    }
  }
}
