import * as T from 'three'
import { mat, mesh } from '../folio/bindery'
import { paint, tex, rng, ellipse } from '../folio/materials'

export function cutPaper(parent,img,w,h,y,z,draw,x=0) {
  const c=paint(w,h)
  draw(c)
  c.setTransform(2,0,0,2,0,0)
  c.globalCompositeOperation='source-atop'
  c.fillStyle='#e9d9c626'
  c.fillRect(0,0,w,h)
  c.globalAlpha=.32
  const fibre=paint(w,h)
  fibre.drawImage(img.paper,0,0,w,h)
  fibre.globalCompositeOperation='multiply'
  fibre.drawImage(c.canvas,0,0,w,h)
  c.drawImage(fibre.canvas,0,0,w,h)
  c.globalAlpha=1
  const rand=rng(w+h)
  for(let j=0;j<w*h*.052;j++) {
    c.fillStyle=j%2 ? '#41252a26' : '#fff8e959'
    c.fillRect(rand()*w,rand()*h,.6+rand()*2,.36+rand()*.63)
  }
  const stock=paint(w,h)
  stock.shadowColor='#faeedb'
  stock.shadowBlur=2.8
  for(let i=0;i<4;i++) stock.drawImage(c.canvas,0,0,w,h)
  const map=tex(stock)
  const material=mat(0xfffafa,.97,0,{map,alphaTest:.43,side:T.DoubleSide,
    emissiveMap:map,emissive:0xf6e6e0,emissiveIntensity:.24})
  const sheet=mesh(parent,new T.PlaneGeometry(w,h,20,16),material,x,y,z)
  const points=sheet.geometry.attributes.position
  sheet.bend=amount=>{
    for(let j=0;j<points.count;j++) {
      const u=points.getX(j)/w, v=points.getY(j)/h+.5
      points.setZ(j,amount*v*(u*u*3-.18+.16*Math.sin(u*5)))
    }
    points.needsUpdate=true
    sheet.geometry.computeVertexNormals()
  }
  return sheet
}

export function lift(value, delay) {
  const t = T.MathUtils.clamp((value-delay)/(1-delay),0,1)
  return Math.sin(t*Math.PI/2)+.093*Math.sin(t*Math.PI*2.23)*Math.sin(t*Math.PI)
}

export function blossoms(c) {
  const rand = rng(419)
  for (const s of [-1,1]) {
    c.save()
    c.scale(s,1)
    c.strokeStyle='#57413d'
    c.lineWidth=2.5
    c.stroke(new Path2D('M53 72Q144 95 189 -63M114 60Q170 58 200 -7M141 33Q161 -34 144 -75'))
    for (let i=0;i<28;i++) {
      c.save()
      const t=i/28
      c.translate(95+94*t+rand()*24-12,67-122*t*t+rand()*17-8)
      c.rotate(rand()*2.6-.45)
      c.fillStyle=i%3 ? '#646554' : '#435452'
      c.fill(new Path2D('M0 0 Q-16 -19 -4 -39 Q11 -26 0 0'))
      c.strokeStyle='#e4cfaf'
      c.lineWidth=.85
      c.stroke(new Path2D('M0 0L-4 -36M-2 -12L-8 -23M-3 -18L2 -26'))
      c.restore()
    }
    for(const [x,y,r] of [[165,17,25],[131,52,15],[185,-39,14],[189,47,11],[154,-46,10],[103,69,8]]){
      c.save()
      c.translate(x,y)
      c.scale(r/20,r/20)
      for(let i=0;i<10;i++) {
        c.rotate(2.51)
        c.fillStyle=['#ead8cf','#cca69e','#ffede1','#ce9c98'][i%4]
        c.beginPath()
        c.ellipse(0,-10,7.7,12,0,0,Math.PI*2)
        c.fill()
        ellipse(c,0,-10,7.7,12,'#80404b',.68)
        c.scale(.93,.93)
      }
      ellipse(c,0,0,5,5,'#763234',9)
      c.restore()
    }
    c.restore()
  }
}
