import {furnish} from './train/objects'
import * as T from 'three'
import {carriage} from './train/interior'
import {cabinLight} from './render/bounce'
const canvas=document.querySelector('canvas')!
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
const camera=new T.PerspectiveCamera(66,1,.015,160)
camera.position.set(-.191,1.166,1.329)
camera.rotation.order='YXZ'
camera.lookAt(.62,.785,-1.7)
function resize(){
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize',resize)
const train=await carriage()
const desk=await furnish(train.world)
const gi=await cabinLight(train.world)
window.addEventListener('keydown',e=>{
  if(!e.repeat&&e.code==='KeyG')gi.toggle()
})
canvas.onpointermove=e=>{
  if(e.buttons!==1)return
  camera.rotation.y-=e.movementX*.003
  camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.003,-1.4,1.4)
}
let elapsed=0,last=performance.now()
renderer.setAnimationLoop(now=>{
  elapsed+=T.MathUtils.clamp((now-last)/1000,0,.05)
  last=now
  train.travel(location.search.includes('still')?0:elapsed)
  gi.update(train.sun.intensity/6.6,train.lamp.intensity>0)
  desk.wallClock.seconds.rotation.y=desk.clock.seconds.rotation.y=-elapsed*Math.PI/30
  renderer.render(train.world,camera)
  document.getElementById('loading')?.remove()
})

