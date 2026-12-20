import * as T from 'three'
import { collapse, events, flight, slide } from '../cases/blake/motion'
import { group, box, surface, canvas, ball, wire, combine, wear, dark, old, PI } from '../engine/geometry/kit'
const V = T.Vector3,
  mix = T.MathUtils.lerp,
  ease = (v, a, b) => T.MathUtils.smoothstep(v, a, b)
const ink = new T.MeshStandardMaterial({ color: 0x4d100e, roughness: 0.37 })
export const chest = new V(0.445, 0.271, 0.563)
export function bladeAt(knife, t) {
  const a = collapse(t) * PI / 2
  const thrust = ease(t, 0.075, events.strike + 0.024)
  const resistance = ease(t, events.strike, 0.208)
  const pull = ease(t, 0.81, events.withdraw)
  const retreat = ease(t, events.withdraw, 0.96)
  const h = 1.306
  const reach = 0.254 + 0.316 * (1 - thrust) - 0.015 * (thrust - resistance) + 0.29 * pull
  const wrist = 0.09 * (1 - thrust) + 0.08 * (ease(t, 0.79, 0.832) - pull)
  knife.position.set(
    1.751 - h * Math.sin(a) + reach * Math.cos(a) - 0.21 * retreat,
    0.017 + h * Math.cos(a) + reach * Math.sin(a) + 0.09 * (1 - thrust) + 0.08 * Math.sin(PI * retreat),
    0.563 + 0.052 * (1 - thrust) + 0.017 * pull + 0.23 * retreat,
  )
  knife.rotation.set(0.79 * retreat, 0, a - PI / 2 + wrist, 'XYZ')
  knife.rotateY(PI * 0.419 + 0.18 * (pull - retreat))
}
export function fall(props, t) {
  props.poseGlasses(slide(t))
  const g = props.glasses
  if (t >= 0.68) {
    g.rotation.z = 0
    return
  }
  const { travel, height, roll, yaw } = flight(t)
  g.position.x = mix(2.39, g.position.x, travel)
  g.position.z = mix(0.55, g.position.z, travel)
  g.position.y = height
  g.rotation.y = yaw
  g.rotation.z = roll
}
export function knifeStand(study) {
  const { props, study: scene } = study,
    k = props.knife
  const tray = group(scene, 0.881, 0.0164, 0.964)
  tray.rotation.y = 0.19
  const walnut = dark.clone()
  const weave = canvas(128, 128, (c) => {
    c.fillStyle = '#ceb990'
    c.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 128; i += 4) {
      c.fillStyle = '#604d3b49'
      c.fillRect(i, 0, 1, 128)
      c.fillStyle = '#fff3da64'
      c.fillRect(0, i, 128, 1)
    }
  })
  weave.repeat.set(13, 9)
  const linen = new T.MeshStandardMaterial({
    map: weave,
    roughness: 0.94,
    bumpMap: weave,
    bumpScale: 0.00019,
  })
  const brass = old.clone()
  brass.color.set('#c69553')
  brass.bumpMap = wear
  brass.bumpScale = 0.00012
  function plaque() {
    const sheet = canvas(800, 1080, (c) => {
      c.fillStyle = '#ede0c4'
      c.fillRect(0, 0, 800, 1080)
      c.fillStyle = c.strokeStyle = '#52412e'
      c.lineWidth = 3
      c.strokeRect(32, 35, 736, 1010)
      c.lineWidth = 1.5
      c.strokeRect(40, 43, 720, 994)
      for (const v of [360, 720]) {
        const fade = c.createLinearGradient(0, v - 13, 0, v + 13)
        fade.addColorStop(0, '#5a321500')
        fade.addColorStop(0.44, '#5a321525')
        fade.addColorStop(0.5, '#fff8d87f')
        fade.addColorStop(1, '#fff8d800')
        c.fillStyle = fade
        c.fillRect(0, v - 13, 800, 26)
      }
      c.fillStyle = '#52412e'
      c.textAlign = 'center'
      c.font = 'bold 47px Georgia'
      c.fillText('MEDICAL REPORT', 400, 138)
      c.font = '32px Georgia'
      c.fillText('Sir Edwin Blake     ·     14 September', 400, 215)
      c.fillRect(85, 251, 630, 2)
      c.textAlign = 'left'
      c.font = '36px Georgia'
      ;[
        'One penetrating injury to the front',
        'of the chest. The blade entered the',
        'heart. No further wounds observed.',
        '',
        'Found lying upon his back on the',
        'library carpet. Dagger recovered',
        'and retained for examination.',
      ].forEach((line, i) => c.fillText(line, 90, 345 + i * 61, 625))
      c.font = '62px Allura'
      c.fillText('F. Morris', 418, 903)
      c.font = '25px Georgia'
      c.fillText('MEDICAL EXAMINER', 407, 957)
      c.strokeStyle = c.fillStyle = '#813826'
      c.lineWidth = 6
      c.beginPath()
      c.arc(184, 872, 81, 0, 2 * PI)
      c.stroke()
      c.font = 'bold 24px Georgia'
      c.fillText('FILED', 142, 881)
    })
    const file = group(tray, -0.122, 0.01584, 0)
    file.rotation.y = 0.061
    const front = new T.MeshStandardMaterial({
      map: sheet,
      roughness: 0.89,
      bumpMap: wear,
      bumpScale: 0.00013,
    })
    const report = surface(file, front, 18, 54, (u, v) => [
      0.222 * (u - 0.5),
      0.0038 * (u * (1 - v)) ** 9 + 0.00059 * Math.exp(-Math.abs(Math.sin(v * 3 * PI)) * 6),
      0.302 * (0.5 - v),
    ])
    wire(
      file,
      brass,
      [
        [-0.086, 0.0008, -0.15],
        [-0.086, 0.0008, -0.123],
        [-0.079, 0.0008, -0.12],
        [-0.076, 0.0008, -0.124],
        [-0.076, 0.0008, -0.153],
        [-0.082, 0, -0.156],
        [-0.09, -0.00022, -0.153],
        [-0.09, -0.00022, -0.135],
      ],
      0.00073,
      false,
      36,
      7,
    )
    return report
  }
  box(tray, walnut, 0, 0.006, 0, 0.54, 0.012, 0.4, 0.005)
  box(tray, linen, 0, 0.0135, 0, 0.52, 0.004, 0.38, 0.002)
  for (const s of [-1, 1]) {
    box(tray, walnut, s * 0.265, 0.018, 0, 0.01, 0.027, 0.4, 0.003)
    box(tray, walnut, 0, 0.018, s * 0.195, 0.53, 0.027, 0.01, 0.003)
    box(tray, brass, 0.265 * s, 0.0315, 0, 0.0014, 0.00042, 0.386)
    box(tray, brass, 0, 0.0315, 0.195 * s, 0.524, 0.00042, 0.0014)
    for (const z of [-1, 1]) {
      box(tray, brass, s * 0.265, 0.0318, z * 0.181, 0.0104, 0.0015, 0.038, 0.00065, 1)
      box(tray, brass, s * 0.244, 0.0318, z * 0.195, 0.032, 0.0015, 0.0104, 0.00065, 1)
      ball(tray, brass, s * 0.265, 0.0325, z * 0.17, 0.0026, 0.001, 0.0026, 12)
      box(tray, walnut, s * 0.265, 0.03345, z * 0.17, 0.0038, 0.00019, 0.00048).rotation.y = s * z * 0.47
    }
  }
  box(tray, walnut, 0.017, 0.02, 0, 0.008, 0.014, 0.383, 0.002)
  box(tray, brass, 0.017, 0.027, 0, 0.0014, 0.00042, 0.378)
  const restBlock = group(tray, 0.151, 0.0155, 0.048)
  restBlock.rotation.y = 0.19
  box(restBlock, walnut, 0, 0.0052, 0, 0.065, 0.0104, 0.018, 0.003)
  box(restBlock, linen, 0, 0.0111, 0, 0.054, 0.0035, 0.017, 0.0015)
  for (const s of [-1, 1]) box(restBlock, brass, s * 0.026, 0.01, 0, 0.005, 0.012, 0.018, 0.002)
  const report = plaque()
  combine(tray)
  const drop = ball(scene, ink, 0, 0, 0, 0.005, 0.005, 0.005)
  function rest() {
    props.poseDoor(1)
    props.poseGlasses(1)
    props.glasses.rotation.z = 0
    k.visible = tray.visible = props.stains.visible = props.door.visible = props.glasses.visible = true
    k.rotation.set(-PI / 2, 0.19, 0.19, 'YXZ')
    k.position.set(1.018, 0.048, 0.932)
    drop.visible = false
  }
  rest()
  return { tray, report, drop, reset: rest }
}
