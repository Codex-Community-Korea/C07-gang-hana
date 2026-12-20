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
const porcelain=finish(0xfff5dc,.18)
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
    c.fillStyle='#e1cfaa';c.fillRect(0,0,1050,1450)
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
    c.fillStyle='#fff5de';c.fillRect(0,0,768,768)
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
  const paper=object('paper',[.58,y,.408],-.12)
  for(let i=0;i<6;i++)block(paper,sheet,[0,.0007*i,0],[.301,.00065,.413]).rotation.y=i*.004
  print(paper,paperMap(image.image as HTMLImageElement),.30,.412,[0,.004,0])
  contact(paper,.53,.64,[0,-.00035,0])
  const message=object('letter',[.329,y,.318],.29)
  block(message,sheet,[0,.001,0],[.18,.002,.113])
  for(const side of [-1,1])line(message,finish(0x8e693e),[[.09*side,.002,-.055],[.045*side,.002,-.024],[0,.002,.009]],.00048)
  disc(message,finish(0x97190c),[0,.004,.009],.013,.004)
  ring(message,[0,.006,.009],.009,.00045)
  const ticket=object('ticket',[.86,y,.612],.13)
  block(ticket,sheet,[0,0,0],[.169,.001,.082])
  print(ticket,ink(700,340,c=>{
    c.fillStyle='#ddae71';c.fillRect(0,0,700,340);c.fillStyle='#41230e'
    c.lineWidth=6;c.strokeRect(14,14,672,312);c.strokeRect(27,27,646,286)
    c.textAlign='center';c.font='30px Georgia';c.fillText('NORTH  WESTERN    •    FIRST  CLASS',350,82)
    c.font='bold 56px Georgia';c.fillText('MORROWFEN',350,180)
    c.font='30px Georgia';c.fillText('15  OCT  1894      /     No. 0027',350,267)
  }),.169,.082,[0,.0007,0])
  const watch=object('watch',[.343,y+.006,.486],.22)
  const clock=timekeeper(watch)
  line(watch,brass,[[0,0,-.045],[.062,-.004,-.041],[.065,-.004,.018],[.077,-.004,.104],[-.015,-.004,.138]],.0015)
  contact(watch,.144,.088,[0,-.005,0])
  const cup=object('cup',[.983,y,.464],-.18)
  contact(cup,.25,.205,[0,0,0])
  disc(cup,porcelain,[0,.006,0],.078,.01,.052)
  ring(cup,[0,.011,0],.076,.0014)
  solid(cup,new T.LatheGeometry([[.016,.011],[.022,.011],[.023,.019],[.033,.022],[.042,.032],[.049,.061],[.046,.061],[.041,.036],[.024,.021]].map(([x,y])=>new T.Vector2(x,y)),72),porcelain,[0,0,0])
  disc(cup,finish(0x491602,.13),[0,.051,0],.045,.002)
  ring(cup,[0,.061,0],.048,.0013)
  line(cup,porcelain,[[.044,.052,0],[.069,.055,0],[.065,.038,0],[.039,.027,0]],.0043)
  const pen=object('pen',[.45,y+.006,.121],.28)
  disc(pen,black,[0,0,0],.006,.149).rotation.z=Math.PI/2
  for(const x of [-.069,.028,.073])disc(pen,brass,[x,0,0],.0063,.004).rotation.z=Math.PI/2
  contact(pen,.211,.039,[0,-.005,0])
  const bag=object('bag',[-.416,.457,-1.26],.38)
  bag.scale.set(1.14,1.11,1.06)
  const skin=new T.MeshStandardMaterial({color:0x8b4325,map:grain,roughness:.46})
  const trim=finish(0x36170b)
  block(bag,skin,[0,.139,0],[.465,.276,.188],.044)
  block(bag,skin,[0,.184,.082],[.451,.157,.04],.018)
  contact(bag,.78,.395,[0,.019,0])
  for(const x of [-.156,.156]){
    block(bag,trim,[x,.139,.104],[.03,.265,.009],.003)
    block(bag,trim,[x,.273,0],[.03,.009,.16])
    block(bag,brass,[x,.141,.112],[.039,.046,.008],.004)
    block(bag,trim,[x,.142,.116],[.029,.033,.004])
    block(bag,brass,[x,.146,.118],[.004,.028,.004])
    for(let j=0;j<5;j++)disc(bag,black,[x,.03+.014*j,.109],.002,.002).rotation.x=Math.PI/2
  }
  block(bag,brass,[0,.131,.11],[.071,.053,.012],.006)
  block(bag,black,[0,.126,.117],[.006,.012,.002])
  line(bag,trim,[[-.082,.273,0],[-.065,.333,0],[0,.348,0],[.065,.333,0],[.082,.273,0]],.013)
  for(const x of [-.082,.082])block(bag,brass,[x,.278,0],[.036,.014,.038],.003)
  for(const x of [-.202,.202]){
    line(bag,trim,[[x,.025,.085],[x,.116,.097],[x,.238,.095],[x,.266,.061],[x,.265,-.06],[x,.23,-.088]],.004)
  }
  const plaid=object('plaid',[.44,.458,-1.25],-.53)
  contact(plaid,.68,.56,[0,.017,0])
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
  for(let i=0;i<3;i++)block(plaid,fabric,[.012*i,.028+i*.05,0],[.441,.059,.358],.028)
  return {pieces,clock}
}
