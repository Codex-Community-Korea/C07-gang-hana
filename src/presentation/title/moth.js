import * as T from 'three'
import { paint, tex, line } from '../folio/materials'
import { group } from '../folio/bindery'

export function moth(scene) {
  const insect = group(scene)
  const c = paint(100,120,2)
  c.fillStyle = '#fff4cf'
  c.fill(new Path2D('M2 61 Q35 20 84 6 C113 0 90 57 52 67 C89 89 41 122 23 104 Q7 94 2 61'))
  for (let i=0; i<9; i++) {
    line(c,3,62,89-i*4,14+6*i,'#bc873894',1)
    line(c,5,67,57-i*4,80+i*3,'#bc873880',1)
  }
  c.fillStyle = '#a47f4d'
  for (const [x,y,r] of [[60,34,4],[41,86,3],[81,29,2],[74,40,2]]) {
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  const wing = new T.PlaneGeometry(28,34).translate(14,0,0)
  const wings = [-1,1].map(side => {
    const m = new T.MeshBasicMaterial({map:tex(c), side:T.DoubleSide, alphaTest:.45})
    const o = new T.Mesh(wing,m)
    o.scale.x = side
    insect.add(o)
    return o
  })
  const body = new T.Mesh(new T.CapsuleGeometry(1.65,15), new T.MeshBasicMaterial({color:0x865439}))
  insect.add(body)
  const flight = new T.CatmullRomCurve3([
    [-419,245,231],[-295,276,246],[-158,402,190],[-189,425,144],[-392,386,150],
    [-484,296,194],[-421,189,274],[-383,181,257],
  ].map(v => new T.Vector3(...v)),true)
  return (t) => {
    const u = (t/18 + .024*Math.sin(t*4*Math.PI/9)) % 1
    const tangent = flight.getTangent(u)
    flight.getPoint(u,insect.position)
    insect.position.z += Math.sin(3*t)*7
    insect.rotation.set(.17+Math.sin(t)*.28, .42*Math.sin(t*1.1), Math.atan2(-tangent.x,tangent.y)*.62)
    const beat = Math.sin(25*t+2*Math.sin(3*t))
    for (const o of wings) {
      o.rotation.y = -o.scale.x * (.41+.86*beat)
      o.material.color.setRGB(1,.89,.65).multiplyScalar(.82+.17*beat)
    }
  }
}
