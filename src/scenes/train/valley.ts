import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { PI, scene, cos, sin, group, rod, box, wire } from '../../engine/geometry/kit'

function ground(x: number, d: number) {
  const z = T.MathUtils.euclideanModulo(d, 3072)
  const t = T.MathUtils.smoothstep(z, 2840, 3072)
  const swell = (p: number) =>
    sin(x * 0.044 + p * 0.016) + 0.51 * cos(p * 0.053 + x * 0.018) + 0.294 * sin(x * 0.101 - p * 0.07)
  return (
    -1.41 +
    T.MathUtils.smoothstep(Math.abs(x), 10, 119) * (4.7 + 4.1 * T.MathUtils.lerp(swell(z), swell(z - 3072), t))
  )
}
export function buildings(
  place: (x: number, d: number, yaw: number, scale: number, j: number, i: number, origin: number) => void,
) {
  for (const [i, d] of [172, 582, 1104, 1382, 1973, 2227, 2581, 2999].entries()) {
    const sign = i === 3 || i === 5 ? -1 : 1,
      base = 43 + 7 * (i % 4)
    for (let j = 0; j < 3 + (i % 3); j++) {
      const x = sign * (base + (j % 2) * 17 + 4 * cos(i + j)),
        z = (j - 1) * 17.8 + 4 * sin(i * 34 + j)
      place(x, d + z, -PI / 2 + 0.61 * sin(i * 0.59 + j * 1.55), j ? 0.83 : 1, j, i, d)
    }
  }
}
export const viaduct = 1320
export const bridgeX = (z: number) => 36 + 0.0047 * (z - viaduct) ** 2
export const bridgePiers = Array.from({ length: 24 }, (_, i) => viaduct + (i - 11.5) * 15.6)
export function valley() {
  const clay = new T.MeshBasicMaterial({ color: '#a8583b' })
  const shale = new T.MeshBasicMaterial({ color: '#505059' })
  const stone = new T.MeshBasicMaterial({ color: '#e3c8a2' })
  const iron = new T.MeshBasicMaterial({ color: '#382e25' })
  const white = new T.MeshBasicMaterial({ color: '#eee3ce' })
  const glass = new T.MeshBasicMaterial({ color: '#394040' })
  const brick = new T.MeshBasicMaterial({ color: '#9c6149' })
  const neutral = new T.MeshBasicMaterial({ vertexColors: true })
  const sections: { node: T.Mesh; z: number }[] = []
  function finish(g: T.Group, d: number) {
    const shapes: T.BufferGeometry[] = []
    g.updateWorldMatrix(true, true)
    g.traverse((m: any) => {
      if (!m.isMesh) return
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      geo.applyMatrix4(m.matrixWorld)
      geo.deleteAttribute('uv')
      const norm = geo.attributes.normal,
        n = norm.count,
        colors = new Float32Array(3 * n)
      const c = m.material.color
      for (let i = 0; i < n; i++) {
        const light =
          0.41 +
          0.19 * norm.getY(i) +
          Math.max(0, 0.658 * norm.getX(i) + 0.407 * norm.getY(i) + 0.644 * norm.getZ(i)) * 0.91
        colors[i * 3] = c.r * light * 1.18
        colors[i * 3 + 1] = c.g * light
        colors[i * 3 + 2] = c.b * light * 0.91
      }
      geo.setAttribute('color', new T.BufferAttribute(colors, 3))
      shapes.push(geo)
      m.geometry.dispose()
    })
    const mesh = new T.Mesh(mergeGeometries(shapes), g === arcade ? ashlar : neutral)
    mesh.geometry.computeBoundingSphere()
    sections.push({ node: mesh, z: d })
    scene.add(mesh)
    for (const g of shapes) g.dispose()
  }
  function cottage(g: T.Group, tall: boolean, red: boolean) {
    const height = tall ? 5.44 : 3.26,
      w = tall ? 11.2 : 8.7,
      a = 3.74,
      angle = 0.671,
      rise = Math.tan(angle) * a
    const roof = red ? clay : shale
    box(g, stone, 0, height / 2 - 1.3, 0, w, height + 2.6, 6.74)
    box(g, brick, 0, 0.12, 0, w + 0.11, 1.42, 6.86)
    for (const s of [-1, 1]) {
      const p = box(g, roof, 0, height + rise * 0.5, s * a * 0.5, w + 0.64, 0.258, a / Math.cos(angle) + 0.22)
      p.rotation.x = s * angle
      box(g, iron, 0, height - 0.059, s * 3.46, w + 0.4, 0.27, 0.3)
      const shape = new T.Shape()
      shape.moveTo(-3.37, 0)
      shape.lineTo(3.37, 0)
      shape.lineTo(0, rise)
      shape.closePath()
      const wall = new T.Mesh(new T.ShapeGeometry(shape), stone)
      wall.position.set(s * w * 0.5, height, 0)
      wall.rotation.y = PI * 0.5 * s
      g.add(wall)
      for (let i = 0; i < (tall ? 2 : 1); i++) {
        for (let x of [-0.33, 0, 0.33]) {
          const y = i * 2.28 + 1.74,
            d = s * 3.41
          const door = i === 0 && !x
          box(g, door ? iron : glass, w * x, door ? 0.72 : y, d, 1.18, door ? 3 : 1.53, 0.086)
          box(g, white, w * x, y + 0.84, d, 1.42, 0.16, 0.27)
          for (const side of [-1, 1]) {
            box(g, brick, w * x + side * 0.634, y, d, 0.15, 1.74, 0.26)
            if (!door && x !== 0) box(g, iron, w * x + side * 0.89, y, d, 0.37, 1.53, 0.142)
          }
          if (door) box(g, shale, 0, 2.68, d + 0.43 * s, 2.19, 0.19, 1.35).rotation.x = s * 0.25
          if (!door) {
            box(g, iron, w * x, y - 0.807, d, 1.398, 0.148, 0.28)
            box(g, white, w * x, y, d + s * 0.054, 0.064, 1.54, 0.055)
            box(g, white, w * x, y, d + s * 0.054, 1.19, 0.052, 0.053)
          }
        }
      }
      box(g, glass, s * (w / 2 + 0.01), height + 0.76, 0, 0.14, 1.08, 0.75)
      box(g, white, s * (w / 2 + 0.04), height + 0.133, 0, 0.18, 0.14, 0.89)
      const x = s * (w * 0.5 - 0.77)
      box(g, brick, x, height + 2.86, -0.37, 0.88, 2.23, 0.89)
      box(g, stone, x, height + 3.94, -0.37, 1.08, 0.18, 1.09)
      for (let i of [-1, 1]) box(g, iron, x + i * 0.248, height + 4.224, -0.37, 0.31, 0.48, 0.34)
    }
    box(g, iron, 0, height + rise + 0.1, 0, w + 0.5, 0.15, 0.32)
    for (let s of [-1, 1]) {
      for (let k = -1; k <= 1; k++) box(g, brick, k * w * 0.45, height * 0.5, s * 3.39, 0.19, height, 0.18)
      for (let z of [0, 2.48, height - 0.34]) box(g, brick, 0, z, s * 3.37, w, 0.17, 0.19)
    }
  }
  const arcade = new T.Group()
  const ashlar = neutral.clone()
  ashlar.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 masonry,face;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
 #include <begin_vertex>
 masonry=position;face=normal;`,
      )
    s.fragmentShader =
      `
 varying vec3 masonry,face;
 float blockHash(vec2 v){
  vec3 a=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
 }
 float blotch(vec2 p){
  vec2 f=fract(p);f=f*f*(3.-2.*f);
  vec2 base=floor(p);
  return mix(mix(blockHash(base),blockHash(base+vec2(1,0)),f.x),mix(blockHash(base+vec2(0,1)),blockHash(base+1.),f.x),f.y);
 }
 ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 vec2 st=vec2(abs(face.x)>.56?masonry.z:masonry.x,masonry.y);
 float grain=blotch(st*3.6);
 float chalk=blotch(st*vec2(.85,.28))*.64+grain*.36;
 float smoke=blotch(st*vec2(2.1,.12));
 vec2 bricks=st*vec2(1.56,2.98);
 bricks.x+=.5*mod(floor(bricks.y),2.);
 vec2 uv=fract(bricks);
 vec2 edge=min(uv,1.-uv);
 float d=min(edge.x,edge.y);
 float dw=clamp(length(fwidth(bricks))*.28,.025,.36);
 float joint=smoothstep(.046-dw,.046+dw,d);
 float cap=1.-.37*exp(-abs(masonry.y-10.27)*3.6)-.39*exp(-abs(masonry.y-2.83)*5.);
 float age=.56+.45*chalk+.22*smoke+.26*(blockHash(floor(bricks))-.5);
 age*=.46+.54*smoothstep(-.94,2.9,masonry.y+.48*grain);
 age*=.64+.36*smoothstep(-.79,.14,face.y);
 diffuseColor.rgb*=cap*age*mix(.61,1.,joint)*vec3(1.02,.95,.84);
 `,
      )
  }
  const sandstone = new T.MeshBasicMaterial({ color: '#ad8868' })
  const limestone = new T.MeshBasicMaterial({ color: '#d0b791' })
  const stonework = [limestone, stone, sandstone, limestone, limestone]
  const blocks = new T.MeshBasicMaterial({ color: '#987259' })
  function extrude(parent: T.Group, outline: T.Shape, depth: number, offset: number, m: T.Material) {
    const geo = new T.ExtrudeGeometry(outline, { depth, curveSegments: 16, bevelEnabled: false })
    const stone = new T.Mesh(geo, m)
    stone.position.z = offset
    parent.add(stone)
  }
  const bed = 10.86,
    base = 3.15
  for (const [i, d] of bridgePiers.entries()) {
    const x = bridgeX(d)
    const pier = group(arcade, x, 0, d - viaduct)
    pier.rotation.y = -Math.atan2(1, (d - viaduct) * 0.0094)
    box(pier, blocks, 0, -1.1, 0, 2.98, 6.05, 6.67)
    box(pier, sandstone, 0, base * 0.5, 0, 2.6, base, 6.53)
    box(pier, limestone, 0, 1.51, 0, 3.12, 0.17, 6.79)
    box(pier, limestone, 0, base - 0.19, 0, 3.23, 0.39, 6.92)
    box(pier, blocks, 0, base + 0.14, 0, 2.23, 0.28, 6.03)
    box(pier, sandstone, 0, 7, 0, 1.63, 7.44, 6.03)
    box(pier, limestone, 0, bed - 0.31, 0, 2.01, 0.48, 6.57)
    for (const side of [-1, 1]) {
      box(pier, blocks, 0, bed + 0.33, side * 2.96, 1.63, 1.27, 0.7)
      box(pier, limestone, 0, bed + 0.99, side * 2.96, 1.74, 0.19, 0.88)
    }
    const end = bridgePiers[i + 1]
    if (!end) break
    const dx = bridgeX(end) - x,
      L = Math.hypot(end - d, dx),
      g = group(arcade, x + 0.5 * dx, 0, (d + end) * 0.5 - viaduct)
    g.rotation.y = -Math.atan2(end - d, dx)
    const hw = 0.5 * L,
      r = hw - 1.44,
      h = 6.45
    const shape = new T.Shape()
    shape.moveTo(-hw, base)
    shape.lineTo(-r, base)
    for (let j = 0; j <= 38; j++) {
      const u = PI * (1 - j / 38)
      shape.lineTo(r * cos(u), base + h * sin(u))
    }
    shape.lineTo(hw, base)
    shape.lineTo(hw, bed)
    shape.lineTo(-hw, bed)
    shape.closePath()
    extrude(g, shape, 5.84, -2.92, sandstone)
    for (let j = 0; j < 23; j++) {
      const a = (j * PI) / 23 + 0.004,
        b = ((j + 1) * PI) / 23 - 0.004,
        u = new T.Shape()
      const extra = j === 11 ? 0.97 : 0.695
      u.moveTo(r * cos(a), base + h * sin(a))
      u.lineTo(r * cos(b), base + h * sin(b))
      u.lineTo((r + extra) * cos(b), base + (h + extra) * sin(b))
      u.lineTo((r + extra) * cos(a), base + (h + extra) * sin(a))
      u.closePath()
      extrude(g, u, j === 11 ? 0.28 : 0.18, -(j === 11 ? 3.15 : 3.05), stonework[(j * 17 + i) % 5])
    }
    for (const side of [-1, 1]) {
      box(g, blocks, 0, 10.38, side * 2.96, L, 0.17, 0.29)
      box(g, limestone, 0, 10.715, side * 2.96, L, 0.36, 0.5)
      box(g, sandstone, 0, 11.17, side * 2.82, L, 0.62, 0.29)
      box(g, limestone, 0, 11.546, side * 2.82, L, 0.13, 0.51)
    }
  }
  finish(arcade, viaduct)
  const villages = new Map<number, T.Group>()
  buildings((x, z, yaw, scale, j, i, origin) => {
    let village = villages.get(origin)
    if (!village) {
      village = new T.Group()
      villages.set(origin, village)
    }
    const block = group(village, x, ground(x, z) - 0.29, z - origin)
    block.rotation.y = yaw
    block.scale.setScalar(scale)
    cottage(block, j === 0 || j === 3, (j + i) % 2 === 0)
  })
  for (const [d, g] of villages) finish(g, d)
  for (const d of [352, 826, 1588, 1790, 2415, 2780]) {
    const tele = new T.Group()
    const point = (i: number) => new T.Vector3(6.06 + 7 * Math.max(0, Math.abs(i) - 2) ** 2, 4.5, i * 32)
    for (let i = -4; i <= 4; i++) {
      const c = point(i)
      const g = group(tele, c.x, 0, c.z)
      rod(g, iron, [0, -1.63, 0], [0, c.y, 0], 0.099, 10)
      for (const y of [c.y - 0.75, c.y - 0.15]) {
        box(g, iron, 0, y, 0, 1.98, 0.14, 0.13)
        for (const s of [-1, 1]) {
          box(g, stone, s * 0.81, y + 0.152, 0, 0.13, 0.21, 0.14)
          if (i < 4) {
            const end = point(i + 1)
            const span = Array.from({ length: 9 }, (_, j) => [
              s * 0.81 + ((end.x - c.x) * j) / 8,
              y + 0.23 - 0.73 * sin((PI * j) / 8),
              (32 * j) / 8,
            ])
            wire(g, iron, span, 0.013, false, 17, 4)
          }
        }
      }
    }
    finish(tele, d)
  }
  return (d: number) => {
    for (const { node, z } of sections) node.position.z = T.MathUtils.euclideanModulo(z - d + 1536, 3072) - 1536
  }
}
