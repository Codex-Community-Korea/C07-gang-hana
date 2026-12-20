import * as T from 'three'
import { ball, box, group, PI, surface, wire } from '../../engine/geometry/kit'
import { decode } from '../../engine/decode'
import shape from './driver.bin?url&inline'

const { sin, cos, abs } = Math
const { smoothstep } = T.MathUtils

function bowler(parent, wool, band, gold) {
  const hat = group(parent, 0, 47, -13)
  hat.rotation.set(0.12, 0.055, -0.069)
  hat.scale.set(1.04, 0.91, 1.05)
  const crown = [
    [0, 86, 102],
    [12, 87, 104],
    [56, 84, 98],
    [74, 80, 95],
    [88, 73, 87],
    [99, 59, 70],
    [104, 43, 47],
    [106, 26, 28],
    [106, 0, 0],
  ]
  surface(hat, wool, 56, crown.length - 1, (u, v) => {
    const [y, w, d] = crown[Math.round(v * (crown.length - 1))]
    return [w * sin(2 * PI * u), y, d * cos(2 * PI * u)]
  })
  surface(hat, band, 56, 1, (u, v) => [88 * sin(2 * PI * u), 5 + 28 * v, (106 - v) * cos(2 * PI * u)])
  const trim = (a, r) => [(86 + 48 * r) * sin(a), r * r * (22 * sin(a) ** 4 - 6), (103 + 41 * r) * cos(a)]
  const brim = surface(hat, wool, 64, 6, (u, v) => trim(u * 2 * PI, v))
  brim.material = wool.clone()
  brim.material.side = T.DoubleSide
  wire(
    hat,
    band,
    Array.from({ length: 30 }, (_, i) => trim((i * PI) / 15, 1)),
    2.2,
    true,
    64,
    6,
  )
  const badge = group(hat, 74, 19, 57)
  badge.rotation.y = 1.06
  box(badge, gold, 0, 0, 0, 26, 17, 4, 2)
  box(badge, band, 0, 0, 2, 19, 10, 3, 1)
  ball(badge, gold, 0, 0, 4, 4, 6, 2, 9)
}

function expression(face) {
  const { geometry } = face
  const pos = geometry.attributes.position
  const jaw = new T.BufferAttribute(new Float32Array(pos.count * 3), 3)
  for (let i = 0; i < pos.count; i++) {
    const x = abs(pos.getX(i))
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const weight = (1 - smoothstep(y, 80, 88)) * smoothstep(y, 20, 45) *
      (1 - smoothstep(x, 12, 49)) * smoothstep(z, 38, 89)
    jaw.setXYZ(i, 0, -6.2 * weight, -1.9 * weight)
  }
  geometry.morphTargetsRelative = true
  geometry.morphAttributes.position = [jaw]
  face.updateMorphTargets()
  const lip = new T.MeshStandardMaterial({ color: '#2a1210' })
  const mouth = ball(face, lip, 0, 84.6, 96.6, 19, 1, 1.35, 24)
  const eyes = []
  const white = new T.MeshStandardMaterial({ color: '#927966', roughness: 0.48 })
  const iris = new T.MeshStandardMaterial({ color: '#43362c', roughness: 0.37 })
  const pupil = new T.MeshStandardMaterial({ color: '#190f0b', roughness: 0.34 })
  const glint = new T.MeshBasicMaterial({ color: '#ede1c2' })
  for (const side of [-1, 1]) {
    const eye = group(face, 30.1 * side, 143.9, 72)
    eye.rotation.y = side * 0.18
    eye.rotation.z = side * 0.06
    eyes.push(eye)
    const arc = (x, h) => [x, h * (1 - (x / 14) ** 2), 3.6 - 0.018 * x * x]
    surface(eye, white, 24, 10, (u, v) => arc(u * 28 - 14, v * 6.7 - 2.84))
    const points = Array.from({ length: 15 }, (_, i) => arc(2 * i - 14, 3.86))
    wire(eye, lip, points, 0.8, false, 18, 6)
    ball(eye, iris, -side * 0.8, 0.2, 3.51, 5.2, 3.66, 0.62, 18)
    ball(eye, pupil, -side * 0.8, 0.25, 4, 2.7, 2.85, 0.52, 15)
    ball(eye, glint, -side * 0.8 - 1.55, 1.7, 4.46, 0.74, 0.62, 0.25, 8)
  }
  return (time, speech) => {
    const blink = smoothstep(abs((time + 0.75) % 3.76 - 1.95), 0.014, 0.107)
    for (const eye of eyes) eye.scale.y = 0.035 + 0.965 * blink
    const talking = (speech > 0.52 && speech < 1.88) || (speech > 2.04 && speech < 3.55) ||
      (speech > 3.79 && speech < 7.01)
    const open = talking ? (0.5 + 0.5 * sin(speech * 23)) * (0.65 + 0.35 * cos(speech * 11)) : 0
    face.morphTargetInfluences[0] = open
    mouth.position.y = 84.6 - 2.8 * open
    mouth.scale.y = 0.6 + open * 2.16
  }
}

export function* portrait(parent, wool, band, gold) {
  const head = group(parent, 0, 1.632, 0.037)
  head.scale.set(0.001017, 0.001066, 0.001)

  const bytes = decode(shape).buffer
  const [count, length] = new Uint32Array(bytes, 0, 2)
  const geometry = new T.BufferGeometry()
  const position = new T.BufferAttribute(new Float32Array(bytes, 8, count * 3), 3)
  geometry.setAttribute('position', position)
  const offset = 8 + position.array.byteLength
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes, offset, length), 1))
  geometry.setAttribute('normal', new T.BufferAttribute(new Int8Array(bytes, offset + length * 2, count * 3), 3, true))
  geometry.setAttribute('color', new T.BufferAttribute(new Uint8Array(bytes, offset + length * 2 + count * 3, count * 3), 3, true))
  const face = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: T.DoubleSide }))
  face.position.set(0, -147, -2)
  head.add(face)
  yield
  const animate = expression(face)
  bowler(head, wool, band, gold)
  return (t, turn, speaking) => {
    animate(t, speaking)
    head.rotation.y = turn - 0.027 + 0.026 * sin(t * 1.4)
    head.rotation.z = 0.04 + 0.018 * cos(t * 1.7) - 0.051 * smoothstep(speaking, 0.43, 1.15)
    head.rotation.x = 0.012 + 0.015 * sin(t * 1.1) + 0.17 * sin(PI * smoothstep(speaking, 0.48, 1.36))
  }
}
