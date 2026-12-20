import * as T from 'three'
import { canvas, flat, group, shadow, wear } from '../../engine/geometry/kit'

const placements: [string, number, number, number, number][] = [
  ['G', 2.47, 0.003, -0.523, -0.92],
  ['D', 2.261, 0.003, -0.116, 0.31],
  ['F', 2.649, 0.003, 0.686, -0.78],
  ['K', 1.024, 0.0164, 0.591, 1.18],
]

function numberCard(n: number) {
  const map = canvas(384, 320, (c) => {
    const paper = c.createLinearGradient(0, 0, 0, 320)
    paper.addColorStop(0, '#fbebc4')
    paper.addColorStop(0.13, '#f3deb1')
    paper.addColorStop(0.83, '#e8cc97')
    paper.addColorStop(1, '#afa07e')
    c.fillStyle = paper
    c.fillRect(0, 0, 384, 320)
    c.globalAlpha = 0.14
    c.globalCompositeOperation = 'multiply'
    c.drawImage(wear.image as HTMLCanvasElement, n * 71, n * 105, 384, 320, 0, 0, 384, 320)
    c.globalAlpha = 1
    c.strokeStyle = '#77573e'
    c.lineWidth = 2
    c.strokeRect(13, 13, 358, 292)
    c.fillStyle = '#311c11'
    c.textAlign = 'center'
    c.font = 'bold 232px Georgia'
    c.fillText(String(n), 192, 234)
    c.fillStyle = '#6b2e1e'
    c.font = 'bold 19px Georgia'
    c.fillText('B L A K E    H O U S E', 192, 282)
  })
  return new T.MeshStandardMaterial({
    map, side: T.DoubleSide, roughness: 0.92,
    emissiveMap: map, emissive: 0xffecc3, emissiveIntensity: 0.24,
  })
}

export function evidenceMarkers(scene: T.Scene) {
  const stand = group(scene)
  const faces: T.Mesh[] = []
  for (const [index, [id, x, y, z, angle]] of placements.entries()) {
    const card = group(stand, x, y, z)
    card.rotation.y = angle
    const paper = numberCard(index + 1)
    for (const side of [-1, 1]) {
      const panel = flat(card, paper, 0, 0.0475, side * 0.029, 0.134, Math.hypot(0.095, 0.058))
      panel.rotation.set(-Math.atan2(0.058, 0.095), side < 0 ? Math.PI : 0, 0, 'YXZ')
      panel.userData.clue = id
      faces.push(panel)
    }
    shadow(card, 0, 0.001, 0, 0.247, 0.203, 0.92)
  }
  return {
    stand,
    pick(ray: T.Raycaster, limit: number) {
      if (!stand.visible) return
      const hit = ray.intersectObjects(faces, false)[0]
      if (hit && hit.distance < limit) return hit.object.userData.clue
    },
  }
}
