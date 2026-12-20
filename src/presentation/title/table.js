import { tex as texture } from '../../engine/geometry/kit'
import * as T from 'three'
import { batch, box, group, mat } from '../folio/bindery'
import { tex } from '../folio/materials'

export function dressSurfaces({scene,materials,tools}) {
  const walnut = tools.desk.material
  walnut.roughnessMap = texture('walnut_veneer_rough_1k.jpg',false)
  walnut.roughness = .79
  walnut.normalScale.setScalar(1.18)
  for (const map of [walnut.map,walnut.normalMap,walnut.roughnessMap]) {
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(1.6,1.09)
  }
  const leather = tex(materials.img.leatherR)
  leather.colorSpace = T.NoColorSpace
  const paper = texture('Paper001_2K-JPG_Roughness.jpg',false)
  const fibre = texture('Paper001_2K-JPG_NormalGL.jpg',false)
  const seen = new Set()
  scene.traverse(({material:m})=>{
    if (!m?.isMeshStandardMaterial || seen.has(m) || m.roughnessMap) return
    seen.add(m)
    if (m.normalMap===materials.leather.normalMap) {
      m.roughnessMap = leather
      m.roughness = .87
    } else if (m.map && m.roughness>=.88) {
      m.roughnessMap = paper
      m.roughness = 1
      m.normalMap ??= fibre
      m.normalScale.setScalar(m.emissiveMap ? .47 : .35)
    }
  })
}

export function writingDesk({scene, tools, materials}, {bronze, black}) {
  const surface = tools.desk
  surface.rotation.z = 0
  surface.position.y = 254
  surface.scale.set(2570/3600, 1720/2550, 1)
  surface.material.color.set(0x986f5b)
  const edge = group(scene,0,254,-74)
  const walnut = mat('#744937',.46,0,{map:tex(materials.img.wood)})
  box(edge,2588,1738,48,walnut,0,0,-24,11)
  box(edge,2595,1745,5,bronze,0,0,-28,2)
  box(edge,2572,1722,34,black,0,0,-56,10)
  box(edge,2586,1736,22,walnut,0,0,-75,7)
  for (const pad of [25,32]) {
    for (const s of [-1,1]) {
      box(edge,2570-2*pad,2,1,bronze,0,s*(860-pad),1.1)
      box(edge,2,1720-2*pad,1,bronze,s*(1285-pad),0,1.1)
    }
  }
  const rails = mat('#291c1a',.53)
  const back = mat('#17191e',.75)
  box(edge,6500,110,2410,back,0,1330,160)
  for (let x=-2700;x<=2700;x+=600) {
    box(edge,26,72,2300,rails,x,1260,160,5)
    for (const dx of [53,547]) box(edge,7,26,2300,rails,x+dx,1260,160,3)
  }
  for (const h of [198,224,260]) box(edge,6500,114,h===224?34:13,rails,0,1230,h,6)
  batch(edge)
  edge.traverse(o=>{o.castShadow=false})
  scene.fog = new T.FogExp2(0x12111b,.00009)
}
