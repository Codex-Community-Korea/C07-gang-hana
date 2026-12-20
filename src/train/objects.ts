import {collection} from './collection'
import * as T from 'three'
import {v,block,solid,place,brass,texture,type Point} from '../render/space'
import roomImage from '../art/folio-room.webp'
import leather from '../art/leather_white_diff_2k.jpg'

export function ink(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d')!)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return map
}
const finish=(color:number,roughness=.52)=>new T.MeshStandardMaterial({color,roughness})
const black=finish(0x211711)
const sheet=finish(0xe2cda0)

function disc(root:T.Object3D,mat:T.Material,center:Point,r:number,h:number,base=r){
  return solid(root,new T.CylinderGeometry(r,base,h,64),mat,center)
}
function line(root:T.Object3D,mat:T.Material,points:Point[],radius:number){
  return solid(root,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),36,radius,8),mat,[0,0,0])
}
function ring(root:T.Object3D,xyz:Point,r:number,wire:number){
  const part=solid(root,new T.TorusGeometry(r,wire,8,72),brass,xyz)
  part.rotation.x=-Math.PI/2
  return part
}
function print(root:T.Object3D,map:T.Texture,w:number,h:number,xyz:Point){
  const face=solid(root,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.84}),xyz)
  face.rotation.x=-Math.PI/2
  face.castShadow=false
  return face
}
const shadow=ink(256,256,c=>{
  const g=c.createRadialGradient(128,128,0,128,128,128)
  g.addColorStop(0,'#170b02ec');g.addColorStop(.52,'#170b0277');g.addColorStop(1,'#170b0200')
  c.fillStyle=g;c.fillRect(0,0,256,256)
})
function contact(parent:T.Object3D,w:number,h:number,at:Point){
  const plane=place(parent,new T.Mesh(new T.PlaneGeometry(w,h),
    new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false})),at)
  plane.rotation.x=-Math.PI/2
}
function paperMap(image:HTMLImageElement){
  return ink(1050,1450,c=>{
    c.fillStyle='#cabb9f';c.fillRect(0,0,1050,1450)
    c.textAlign='center';c.fillStyle='#2a1b0d'
    const centered=(s:string,size:number,y:number)=>{
      c.font='bold '+size+'px "Times New Roman"';c.fillText(s,525,y,990)
    }
    centered('THE  VESPER  GAZETTE',82,110)
    centered('VOL. LXII                         VEYRHOLT,   15  OCTOBER  1894                         ONE PENNY',22,161)
    centered('THE  BLAKE  AFFAIR',82,289)
    centered('Daughter in custody   •   Two accounts of a terrible evening',31,345)
    for(const row of [35,128,181,189,367,1388])c.fillRect(36,row,978,4)
    c.filter='grayscale(1) sepia(.45)';c.globalCompositeOperation='multiply'
    c.drawImage(image,39,392,639,428)
    c.filter='none';c.globalCompositeOperation='source-over'
    c.textAlign='left';c.font='bold 21px Georgia'
    c.fillStyle="#2b1f16"
    const words=('At Blake House the steward found Miss Rose Blake with a knife in her hand. Mr Martin Vale, the private secretary, states that he saw her strike her father. Miss Blake insists he was already on the floor when she entered the study. Mr E Hawthorne has been asked to examine the scene. ').repeat(16).split(' ')
    for(let i=0;i<3;i++)for(let y=i===2?409:858;y<1380;y+=24){
      let s=''
      while(words.length&&c.measureText(s+words[0]).width<305)s+=words.shift()+' '
      c.fillText(s,40+331*i,y)
    }
  })
}

export function timekeeper(parent:T.Object3D){
  const body=place(parent,new T.Group(),[0,0,0])
  disc(body,brass,[0,0,0],.032,.011)
  ring(body,[0,.005,0],.03,.002)
  const dial=ink(768,768,c=>{
    c.fillStyle='#fdefd5';c.fillRect(0,0,768,768)
    c.translate(384,384);c.fillStyle='#271809';c.textAlign='center'
    c.font='58px Georgia'
    const numerals='XII I II III IV V VI VII VIII IX X XI'.split(' ')
    for(let i=0;i<60;i++){
      c.fillRect(-2,-369,4,i%5?12:30)
      if(!(i%5))c.fillText(numerals[i/5],0,-270)
      c.rotate(Math.PI/30)
    }
    c.font='italic 26px Georgia';c.fillText('Hawthorne',0,-112)
  })
  const face=solid(body,new T.CircleGeometry(.029,64),new T.MeshStandardMaterial({map:dial}),[0,.0056,0])
  face.rotation.x=-Math.PI/2
  ;(face.material as T.MeshStandardMaterial).color.set(0xafa28b)
  const hands=[-.84,1.14,3.4].map((a,i)=>{
    const pivot=place(body,new T.Group(),[0,.006+i*.00045,0])
    block(pivot,i===2?finish(0x871b15):black,[0,0,-.009],[i===2?.00042:.0014,.0003,.018+i*.006])
    pivot.rotation.y=a
    return pivot
  })
  ring(body,[0,0,-.041],.007,.00145)
  disc(body,brass,[0,0,-.033],.004,.006).rotation.x=Math.PI/2
  const lid=place(body,new T.Group(),[-.032,.006,0])
  disc(lid,brass,[.032,0,0],.0318,.002)
  ring(lid,[.032,-.001,0],.029,.001)
  lid.rotation.z=1.93
  const crest=print(lid,ink(512,512,c=>{
    c.fillStyle='#b7843d';c.fillRect(0,0,512,512)
    c.strokeStyle=c.fillStyle='#553419';c.lineWidth=4
    for(const r of [172,185,212]){c.beginPath();c.arc(256,256,r,0,Math.PI*2);c.stroke()}
    c.font='italic 82px Georgia';c.textAlign='center';c.fillText('EH',256,283)
  }),.041,.041,[.032,-.0012,0])
  crest.rotation.x=Math.PI/2
  return {body,lid,seconds:hands[2]}
}

export async function furnish(world:T.Scene){
  const [image,grain]=await Promise.all([texture(roomImage),texture(leather)])
  const pieces=new Map<string,T.Group>()
  function object(name:string,xyz:Point,yaw=0){
    const group=place(world,new T.Group(),xyz)
    group.rotation.y=yaw
    pieces.set(name,group)
    group.name=name
    return group
  }
  const y=.768
  line(world,brass,[[-1.24,.944,-.323],[-1.185,.95,-.323],[-1.185,1.107,-.323],[-1.24,1.115,-.323]],.012)
  const paper=object('paper',[.588,y+.002,.444],-.173)
  for(let i=0;i<6;i++)block(paper,sheet,[0,.0007*i,0],[.311,.00065,.424]).rotation.y=i*.004
  print(paper,paperMap(image.image as HTMLImageElement), .311,.424,[0,.004,0])
  contact(paper,.53,.64,[0,-.00035,0])
  const message=object('letter',[.259,y+.001,.391],-.157)
  block(message,sheet,[0,.001,0],[.19,.002, .271])
  for(const side of [-1,1])line(message,finish(0x8e693e),[[.095*side,.002,-.135],[.046*side,.002,-.084],[0,.002,-.04]],.00048)
  disc(message,finish(0x97190c),[0,.004,-.04],.013,.004)
  ring(message,[0,.006,-.04],.009,.00045)
  const ticket=object('ticket',[.852,y,.65],-.14)
  block(ticket,sheet,[0,0,0],[.169,.001,.082])
  print(ticket,ink(700,340,c=>{
    c.fillStyle='#ddae71';c.fillRect(0,0,700,340);c.fillStyle='#41230e'
    c.lineWidth=6;c.strokeRect(14,14,672,312);c.strokeRect(27,27,646,286)
    c.textAlign='center';c.font='30px Georgia';c.fillText('NORTH  WESTERN    •    FIRST  CLASS',350,82)
    c.font='bold 56px Georgia';c.fillText('MORROWFEN',350,180)
    c.font='30px Georgia';c.fillText('15  OCT  1894      /     No. 0027',350,267)
  }),.169,.082,[0,.0007,0])
  const watch=object('watch',[.289,.779,.476],-1.452)
  const clock=timekeeper(watch)
  const wallClock=timekeeper(world)
  wallClock.lid.visible=false
  wallClock.body.position.set(.749,1.636,-1.605)
  wallClock.body.rotation.x=Math.PI/2
  wallClock.body.scale.setScalar(3.97)
  wallClock.body.children[6].visible=false
  wallClock.body.children[7].visible=false
  const set=await collection(grain)
  world.add(set.chain)
  contact(watch,.144,.088,[0,-.005,0])
  const cup=object('cup',[.976,y,.554],-.48)
  set.saucer.position.copy(cup.position)
  set.saucer.rotation.copy(cup.rotation)
  world.add(set.saucer)
  cup.add(set.cup)
  contact(set.saucer,.255,.22,[0,0,0])
  const pen=object('pen',[.393,.777,.151],.27)
  set.pen.rotation.x=-Math.PI/2
  pen.add(set.pen)
  contact(pen,.037,.181,[0,-.009,0])
  const bag=object('bag',[-.359,.48,-1.234],.414)
  bag.add(set.bag)
  const tag=print(bag,ink(512,256,c=>{
    c.fillStyle='#bd915e';c.fillRect(0,0,512,256)
    c.lineWidth=8;c.strokeRect(12,12,488,232)
    c.fillStyle='#37271a';c.textAlign='center';c.font='bold 41px Georgia'
    c.fillText('E. HAWTHORNE',256,124);c.font='24px Georgia';c.fillText('VEYRHOLT',256,177)
  }),.121,.066,[0,.112,.132])
  tag.rotation.x=0
  contact(bag,.8,.46,[0,-.005,0])
  const plaid=object('plaid',[.529,.46,-1.245],-.42)
  contact(plaid, .68,.56,[0,.017,0])
  plaid.scale.set(1.06,1.04,1)
  const fabric=new T.MeshStandardMaterial({map:ink(256,256,c=>{
    c.fillStyle='#a08059';c.fillRect(0,0,256,256)
    for(let i=0;i<2;i++){
      for(let j=0;j<256;j+=64){
        c.fillStyle='#38251fa5';c.fillRect(j,0,16,256)
        c.fillStyle='#722517a5';c.fillRect(j+29,0,6,256)
        c.fillStyle='#ead8ab';c.fillRect(j+6,0,1,256)
      }
      c.translate(256,0);c.rotate(Math.PI/2)
    }
  })})
  for(let i=0;i<3;i++)block(plaid,fabric,[.013*i,.028+i*.05,.023*Math.sin(i*4)],[.441,.059,.358],.028).rotation.y=.12*Math.sin(i*3.86)
  return {pieces,clock,set,wallClock}
}
