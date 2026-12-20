import { group } from '../folio/bindery'
import { line, ellipse, text } from '../folio/materials'
import { cutPaper, lift, blossoms } from './papercraft'

const ink = '#221d1b', wine = '#813e46', jade = '#515360', gilt = '#b28b6b', cream = '#fff1dc'
const tau = 2*Math.PI

function ring(c, r, color, width) {
  ellipse(c,0,0,r,r,color,width)
}

function dial(c) {
  c.save()
  c.translate(0,-146)
  ring(c,21,ink,10)
  ring(c,21,gilt,6)
  ring(c,21,cream,1)
  for (let i=-2;i<=2;i++) line(c,i*5,-6,i*5,23,i%2 ? ink : gilt,5)
  c.restore()
  const enamel = c.createRadialGradient(-23,-29,17,0,0,124)
  enamel.addColorStop(0,'#fff6ed')
  enamel.addColorStop(.78,'#ead6c5')
  enamel.addColorStop(1,'#a97743')
  c.fillStyle = enamel
  c.beginPath()
  c.arc(0,0,124,0,tau)
  c.fill()
  for (const args of [[123,ink,19],[123,gilt,14],[129,cream,1],[123,jade,8],
    [115,ink,2],[108,ink,1],[101,ink,1],[76,ink,1],[72,wine,2],[55,gilt,1]])
    ring(c,...args)
  const hours = 'XII I II III IV V VI VII VIII IX X XI'.split(' ')
  for (let i=0;i<120;i++) {
    if (i%2===0) line(c,0,-108,0,-101,ink,i%10 ? 1 : 3)
    line(c,0,-126,0,-120,cream,1.2)
    if (i%10===0) text(c,hours[i/10],0,-82,21,i ? ink : wine,'center','Caslon')
    if (i%5===0) ellipse(c,0,-36,6,34,gilt,.85)
    c.rotate(tau/120)
  }
  for (const [angle,len] of [[-.99,62],[1.04,94]]) {
    c.save()
    c.rotate(angle)
    line(c,0,16,0,-len,ink,4)
    c.fillStyle = ink
    c.fill(new Path2D('M0 -61 Q-16 -37 0 -19 Q16 -37 0 -61 M-6 13 L0 28 L6 13 Z'))
    ellipse(c,0,-39,3,8,gilt,2)
    c.restore()
  }
}

function wings(c) {
  for (const sign of [-1,1]) {
    c.save()
    c.scale(sign,1)
    for (let i=0;i<8;i++) {
      const feather = new Path2D('M48 56 Q65 -90 206 -129 Q186 -42 48 56')
      c.fillStyle = i%3===0 ? wine : jade
      c.fill(feather)
      c.strokeStyle = ink
      c.lineWidth = 5
      c.stroke(feather)
      c.strokeStyle = cream
      c.lineWidth = 2
      c.stroke(feather)
      for (let j=-2;j<=2;j++) {
        c.beginPath()
        c.moveTo(58,46)
        c.quadraticCurveTo(111+j*12,-68+j*11,198,-121)
        c.strokeStyle = j ? gilt : cream
        c.lineWidth = j ? 1 : 2.4
        c.stroke()
      }
      c.rotate(.112)
      c.scale(.93,.93)
    }
    c.restore()
  }
}

function wheel(c) {
  for (let i=0;i<24;i++) {
    line(c,0,-52,0,-63,ink,12)
    line(c,0,-52,0,-62,gilt,8)
    if (i%4===0) {
      line(c,0,0,0,-52,ink,10)
      line(c,0,0,0,-52,cream,6)
    }
    c.rotate(tau/24)
  }
  for (const r of [49,12]) {
    ring(c,r,ink,16)
    ring(c,r,gilt,11)
    ring(c,r+3,cream,2)
  }
}

export function watch(book,img,folded) {
  const base = group(book,-254,-129,16)
  function layer(parent,w,h,y,z,draw,x=0) {
    const sheet=cutPaper(parent,img,w,h,y,z,c=>{
      c.translate(w/2,h/2)
      draw(c)
    },x)
    folded.drawImage(sheet.material.map.image,254+x-w/2,439-parent.position.y-y-h/2,w,h)
    return sheet
  }
  const fan = group(base,0,53)
  const feathers = layer(fan,424,280,111,0,wings)
  const casework = group(base,0,19,1)
  layer(casework,276,352,134,0,dial)
  const hand = layer(casework,26,214,134,2,c=>{
    line(c,0,33,0,-106,wine,2)
    ring(c,6,ink,7)
    ring(c,4,gilt,6)
    ellipse(c,0,28,5,5,wine,3)
  })
  const gears = group(base,0,0,5)
  const wheels = [-1,1].map(sign=>layer(gears,108,108,54,0,c=>{
    c.scale(.8,.8)
    wheel(c)
  },sign*99))
  const bough = group(base,0,-9,7)
  const flowers = layer(bough,438,180,90,0,c=>{
    c.scale(.88,.92)
    blossoms(c)
  })
  let last
  return (open,t) => {
    base.visible = open > 0
    if (!base.visible) return
    if (last!==open) {
      last=open
      fan.rotation.x = lift(open,.21)*.91
      casework.rotation.x = lift(open,.12)*1.06
      gears.rotation.x = lift(open,.06)*1.23
      bough.rotation.x = lift(open,0)*1.35
      feathers.bend(-45*open)
      flowers.bend(32*open)
    }
    hand.rotation.z = -Math.floor(t)*tau/60
    wheels.forEach((o,i)=>{ o.rotation.z = (i ? 1 : -1)*(open+t*.14) })
  }
}
