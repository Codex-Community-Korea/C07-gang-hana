import * as T from 'three'
import { group, mesh, batch } from '../folio/bindery'
import { barrel, turned, tube, rim } from './workshop'

function petals(hood, frame) {
  const glass = new T.MeshStandardMaterial({
    vertexColors:true, side:T.DoubleSide, roughness:.29,
  })
  glass.onBeforeCompile = shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb*.73;
      diffuseColor.rgb *= .26;
    `)
  }
  const count = 12, step = Math.PI*2/count
  const vertex = (a,t) => {
    const radius = 21 + 94*Math.sin(t*1.49)
    return [radius*Math.cos(a),radius*Math.sin(a),105-105*t**1.45]
  }
  for (let i=0; i<count; i++) {
    const a = step*i
    const pane = new T.PlaneGeometry(1,1,24,22)
    const {position,uv} = pane.attributes
    const colors = []
    for (let j=0; j<position.count; j++) {
      const u=uv.getX(j), t=uv.getY(j)
      position.setXYZ(j,...vertex(a+u*step,t))
      const vein = Math.sin(Math.PI*u)
      const petal = t < .86+.13*vein && Math.abs(2*u-1) < .22+.77*Math.max(0,Math.sin(t*3.27))**.58
      const color = new T.Color(petal ? '#ffefd1' : '#4c8980')
      color.multiplyScalar(.54+.58*vein+.28*t-.2*Math.cos(a)+.036*Math.sin(t*120+u*8))
      colors.push(...color.toArray())
    }
    pane.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    pane.computeVertexNormals()
    mesh(hood,pane,glass)
    const seam = Array.from({length:15},(_,j)=>vertex(a,j/14))
    tube(hood,frame,1.9,seam)
    for (const side of [-1,1]) {
      const edge = Array.from({length:16},(_,j)=>{
        const t = .93*j/15
        return vertex(a+step*(.5+side*(.11+.385*Math.max(0,Math.sin(t*3.27))**.58)),t)
      })
      tube(hood,frame,1.25,edge)
    }
  }
}

export function readingLamp({scene, tools}, {bronze,gold,black}) {
  tools.lampRig.visible = false
  tools.locate(-754,174,.93)
  const root = group(scene,-754,174,-57)
  turned(root,black,0,0,0,[[0,0],[115,0],[117,4],[115,12],[109,16],[105,24],
    [90,27],[82,35],[54,38],[40,46],[35,55],[23,56],[18,77],[0,77]],80)
  for (const [r,h,w] of [[115,11,2],[106,21,2],[85,32,1.4],[55,40,1.6],[31,56,3]]) rim(root,gold,0,0,h,r,w)
  barrel(root,black,0,0,293,8,438)
  for (const h of [72,272,460]) {
    turned(root,bronze,0,0,h,[[8,-9],[16,-6],[16,-3],[12,0],[10,12],[14,16],[14,20],[8,22]])
    rim(root,gold,0,0,h+17,13,2)
  }
  const curve = [[0,0,421],[54,0,437],[123,0,493],[174,0,498],[193,0,466]]
  tube(root,black,7,curve)
  tube(root,gold,1.5,curve.map(([x,y,z])=>[x,y-6,z+1]))
  tube(root,bronze,3,[[9,0,376],[57,0,401],[85,0,440],[67,0,450],[59,0,436],[68,0,434]])
  rim(root,gold,0,0,511,20,3).rotation.x=Math.PI/2
  const hood = group(root,193,0,339)
  petals(hood,bronze)
  turned(hood,bronze,0,0,0,[[33,99],[35,105],[25,109],[12,117],[11,132],[0,132]])
  rim(hood,gold,0,0,105,34,2)
  rim(hood,bronze,0,0,0,115,3)
  rim(hood,gold,0,0,4,114,1.6)
  for(let i=0;i<48;i++) {
    const a = i*Math.PI/24, x = 111*Math.cos(a), y = 111*Math.sin(a)
    const h=15+17*Math.cos(a*6)**2
    barrel(hood,bronze,x,y,-h/2,1,h,1,6)
    barrel(hood,gold,x,y,-h,2.3,9,.94,8)
  }
  batch(root)
  root.traverse(o=>{o.castShadow=false})
}
