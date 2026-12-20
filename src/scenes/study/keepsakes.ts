import * as T from 'three'
import {
  PI, V, ball, black, box, bright, burl, canvas, combine, cross, cylinder, flat, group, paint, ring, wire, wood,
} from '../../engine/geometry/kit'
import { weave } from '../train/textiles'
import { flowerStudy, loanSlip, miniature } from './mementos'
import { teaService } from './teaService'

function centreDrawer(desk: T.Group) {
  const frame = group(desk)
  const oak = cross.clone()
  oak.color.set('#d5bea6')
  const trim = bright.clone()
  const brass = paint('#c19553', 0.36, 0.72)
  for (const s of [-1, 1]) {
    box(frame, oak, s * 0.466, 0.62, 0.014, 0.042, 0.114, 0.839, 0.004)
    box(frame, oak, s * 0.43, 0.568, 0.013, 0.053, 0.011, 0.825, 0.004)
  }
  combine(frame)
  const tray = group(desk)
  const face = group(tray, 0, 0.622, 0.425)
  box(face, burl.clone(), 0, 0, 0, 0.886, 0.105, 0.045, 0.007, 3)
  for (const s of [-1, 1]) {
    box(face, oak, 0, s * 0.041, 0.023, 0.838, 0.005, 0.006, 0.002)
    box(face, oak, s * 0.419, 0, 0.023, 0.005, 0.086, 0.006, 0.002)
    const x = s * 0.265
    for (const d of [-1, 1]) {
      const pin = x + d * 0.066
      ball(face, brass, pin, 0.009, 0.024, 0.018, 0.021, 0.008)
      ring(face, brass, pin, 0.009, 0.028, 0.016, 0.002)
      ball(face, brass, pin, 0.009, 0.038, 0.008, 0.008, 0.015)
      ball(face, trim, pin, 0.009, 0.051, 0.006)
    }
    wire(face, brass, [
      [x - 0.066, 0.009, 0.042], [x - 0.068, -0.006, 0.058],
      [x - 0.049, -0.024, 0.069], [x + 0.049, -0.024, 0.069],
      [x + 0.068, -0.006, 0.058], [x + 0.066, 0.009, 0.042],
    ], 0.0057, false, 38, 12)
  }
  ball(face, brass, 0, 0, 0.024, 0.031, 0.021, 0.005)
  const key = black.clone()
  ball(face, key, 0, 0.004, 0.029, 0.004)
  box(face, key, 0, -0.003, 0.029, 0.004, 0.011, 0.001)
  combine(face)

  const lining = group(tray)
  const walnut = wood.clone()
  const baize = canvas(512, 512, (c) => {
    c.fillStyle = '#485f52'
    c.fillRect(0, 0, 512, 512)
    c.strokeStyle = '#1e110c24'
    for (const [x, w] of [[0, 70], [70, 372], [442, 70]]) {
      for (let i = 0; i < 18; i++) c.strokeRect(x + i, 205 + i, w - 2 * i, 307 - 2 * i)
    }
  })
  const felt = paint('#ffffff', 0.97, 0, baize, { bumpMap: weave, bumpScale: 0.00034 })
  box(lining, walnut, 0, 0.581, 0.029, 0.866, 0.014, 0.75, 0.003)
  box(lining, felt, 0, 0.59, 0.033, 0.84, 0.004, 0.738, 0.001)
  for (const s of [-1, 1]) {
    box(lining, walnut, s * 0.427, 0.621, 0.029, 0.014, 0.089, 0.75, 0.003)
    box(lining, walnut, s * 0.304, 0.608, 0.033, 0.011, 0.041, 0.738, 0.002)
  }
  box(lining, walnut, 0, 0.62, -0.338, 0.84, 0.083, 0.012, 0.002)
  box(lining, walnut, 0, 0.61, 0.083, 0.598, 0.044, 0.012, 0.002)
  const cedar = paint('#dbab72', 0.74)
  const pencil = group(lining, -0.357, 0.598, 0.246)
  for (const side of [-1, 1]) {
    const stick = group(pencil, side * 0.015, 0, side * 0.019)
    stick.rotation.y = 0.14 + side * 0.04
    const ink = side === 1 ? key : paint('#96392b', 0.62)
    cylinder(stick, ink, 0, 0, 0, 0.006, 0.174, 0.006, 6).rotation.x = PI / 2
    cylinder(stick, cedar, 0, 0, 0.096, 0.0016, 0.018, 0.006, 6).rotation.x = PI / 2
    cylinder(stick, ink, 0, 0, 0.107, 0.00028, 0.004, 0.0016, 6).rotation.x = PI / 2
    for (const z of [-0.08, -0.077]) ring(stick, brass, 0, 0, z, 0.0056, 0.00065, 14)
  }
  const ruler = group(lining, 0.363, 0.595, 0.192)
  ruler.rotation.y = -0.097
  box(ruler, cedar, 0, 0, 0, 0.043, 0.006, 0.334, 0.001)
  const graduations = canvas(128, 1024, (c) => {
    c.fillStyle = '#dbab72'
    c.fillRect(0, 0, 128, 1024)
    c.fillStyle = '#402716'
    c.textAlign = 'center'
    c.font = '24px Georgia'
    for (let i = 0; i <= 96; i++) {
      const y = 44 + i * 9.75
      c.fillRect(0, y, i % 8 ? (i % 4 ? 11 : 19) : 32, 2)
      if (i % 8 === 0) c.fillText(String(i / 8), 53, y + 8)
    }
  })
  flat(ruler, paint('#ffffff', 0.72, 0, graduations), 0, 0.0032, 0, 0.041, 0.331).rotation.x = -PI / 2
  combine(lining)
  return { tray, face, lining }
}

export function keepsakes(study: T.Scene, shell: T.Group) {
  function anchor(name: string) {
    const furniture = shell.getObjectByName(name)
    const mount = group(study)
    mount.position.copy(furniture.position)
    mount.quaternion.copy(furniture.quaternion)
    return mount
  }
  const root = anchor('writingDesk')
  const cabinet = anchor('teaCabinet')
  const { memo, tin } = teaService(cabinet)
  const { tray, face, lining } = centreDrawer(root)
  const portrait = miniature(tray)
  const items = {
    sketch: {
      source: flowerStudy(tray),
      title: '로즈의 수채화',
      lines: ['아빠, 이번엔 꽃을 꺾지 않았어요. 비를 맞으면서 그 자리에 앉아 그렸답니다.', '아빠의 로즈'],
    },
    portrait: { source: portrait.model, title: '로즈의 초상 펜던트' },
    library: {
      source: loanSlip(root),
      title: '베일의 도서 대출표',
      lines: [
        '베이어홀트 도서관 제291호　마틴 베일　《북반구 별자리 도감》',
        '베일 씨, 이번에는 책 여백 말고 따로 넣어 드린 종이에 별자리를 그려 주시기 바랍니다.',
      ],
    },
    tea: {
      source: memo,
      title: '집사의 찻상 메모',
      lines: [
        '경께는 우유, 로즈 아가씨께는 레몬. 베일 씨 잔에는 각설탕 두 개.',
        '잼을 먼저 바를지 크림을 먼저 바를지는 두 분이 알아서 정하시게 둘 것.',
      ],
    },
    caddy: { source: tin, title: '블레이크가의 홍차통' },
  }
  const drawer = ['drawer', '책상 서랍']
  const entries = Object.entries(items)
  const labels = Object.fromEntries(entries.map(([id, item]) => [id, [id, item.title]]))
  const marks = { drawer: face, ...Object.fromEntries(entries.map(([id, item]) => [id, item.source])) }

  cabinet.updateWorldMatrix(true, true)
  const teaBounds = new T.Box3().setFromObject(cabinet)
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  const local = new T.Ray()
  const point = new V()
  const top = new T.Box3(new V(-1.066, 0.677, -0.488), new V(1.066, 0.817, 0.488))
  const slides = [-0.74, 0.74].map((x) =>
    new T.Box3(new V(x - 0.251, 0.12, -0.43), new V(x + 0.251, 0.713, 0.446)))
  const bounds = new T.Box3(new V(-1.066, 0.56, -0.5), new V(1.066, 1.16, 0.96))
  const occluders = [top, ...slides]
  const drawerItems = ['sketch', 'portrait']
  const extent = 0.425
  const clearance = 0.64
  const inPath = (p: T.Vector3) => Math.abs(p.x) < 0.56 && p.z > 0.4 && p.z < clearance + tray.position.z
  let destination = 0.096
  tray.position.z = destination
  tray.updateMatrixWorld()
  return {
    items, marks, drawer,
    finish: portrait.finish,
    toggle() {
      destination = destination === extent ? 0 : extent
    },
    blocks(x: number, z: number) {
      return inPath(point.set(x, 0, z).applyMatrix4(inverse))
    },
    step(dt: number, lens: T.PerspectiveCamera) {
      if (tray.position.z === destination) return
      const z = T.MathUtils.damp(tray.position.z, destination, 7, Math.min(dt, 0.045))
      tray.position.z = Math.abs(z - destination) < 0.0005 ? destination : z
      if (destination && inPath(point.copy(lens.position).applyMatrix4(inverse))) {
        point.z = clearance + tray.position.z + 0.001
        lens.position.copy(point.applyMatrix4(root.matrixWorld))
      }
      tray.updateMatrixWorld()
    },
    pick(ray: T.Raycaster) {
      if (ray.ray.intersectsBox(teaBounds)) {
        const pot = ray.intersectObject(tin)[0]
        const paper = ray.intersectObject(memo)[0]
        if (pot && pot.distance < 2.5 && (!paper || pot.distance < paper.distance)) return labels.caddy
        if (paper && paper.distance < 2.5) return labels.tea
      }
      local.copy(ray.ray).applyMatrix4(inverse)
      if (!local.intersectsBox(bounds)) return null
      let nearest = 3
      for (const box of occluders) {
        if (local.intersectBox(box, point)) nearest = Math.min(nearest, local.origin.distanceTo(point))
      }
      const slip = ray.intersectObject(items.library.source)[0]
      if (slip && slip.distance < nearest) return labels.library
      if (local.origin.y > top.max.y && nearest < 3 && local.at(nearest, point).y > top.min.y) return null
      const front = ray.intersectObject(face)[0]
      if (front && front.distance < nearest) return drawer
      let hit: string[] | null = null
      for (const id of drawerItems) {
        const item = ray.intersectObject(items[id].source)[0]
        if (item && item.distance < nearest) {
          nearest = item.distance
          hit = tray.position.z < 0.19 ? drawer : labels[id]
        }
      }
      const rim = ray.intersectObject(lining)[0]
      return rim && rim.distance < nearest ? drawer : hit
    },
  }
}
