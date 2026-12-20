import * as T from 'three'
import { group, mat, plane } from '../folio/bindery'
import { paint, tex, line, ellipse, text } from '../folio/materials'

const ink = '#221d1b', wine = '#852629', jade = '#254347', gilt = '#cc9150', cream = '#ffe4ac'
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
  enamel.addColorStop(0,'#fff6d7')
  enamel.addColorStop(.78,'#f6dbad')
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

export function watch(book, folded) {
  const base = group(book,-254,-129,16)
  function layer(parent,w,h,y,z,draw,x=0) {
    const c = paint(w,h)
    c.translate(w/2,h/2)
    draw(c)
    folded.drawImage(c.canvas,254+x-w/2,439-parent.position.y-y-h/2,w,h)
    const map = tex(c)
    return plane(parent,w,h,mat(0xfff2dd,.9,0,{ map, alphaTest:.45, side:T.DoubleSide,
      emissiveMap:map, emissive:0xffead9, emissiveIntensity:.62 }),x,y,z)
  }
  const fan = group(base,0,53)
  layer(fan,424,280,111,0,wings)
  const casework = group(base,0,19,1)
  layer(casework,276,352,134,0,dial)
  const hand = layer(casework,26,214,134,2,c=>{
    line(c,0,33,0,-106,wine,2)
    ring(c,6,ink,7)
    ring(c,4,gilt,6)
    ellipse(c,0,28,5,5,wine,3)
  })
  const gears = group(base,0,0,5)
  const wheels = [-1,1].map(sign=>{
    return layer(gears,132,132,65,0,wheel,sign*113)
  })
  return (open,t) => {
    base.visible = open > 0
    fan.rotation.x = open*.96
    casework.rotation.x = open*1.14
    gears.rotation.x = open*1.32
    hand.rotation.z = -Math.floor(t)*tau/60
    wheels.forEach((o,i)=>{ o.rotation.z = (i ? 1 : -1)*(open+t*.14) })
  }
}
