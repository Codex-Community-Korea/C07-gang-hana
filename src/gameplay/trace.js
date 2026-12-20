import * as T from 'three'
import { group, box, flat, canvas, ring, ball, wire, lathe, rod, PI } from '../engine/geometry/kit'
const V = T.Vector3,
  mix = T.MathUtils.lerp,
  ease = (v, a, b) => T.MathUtils.smoothstep(v, a, b)
const ink = new T.MeshStandardMaterial({ color: 0x4d100e, roughness: 0.37 })
export const chest = new V(0.445, 0.271, 0.563)
export function bladeAt(knife, t) {
  const a = (ease(t, 0.22, 0.56) * PI) / 2
  const lift = (1 - ease(t, 0.08, 0.204)) * 0.316 + ease(t, 0.68, 0.85) * 0.36
  const h = 1.306,
    offset = 0.254 + lift
  knife.position.set(
    0.445 + h - h * Math.sin(a) + offset * Math.cos(a),
    h * Math.cos(a) + offset * Math.sin(a) + 0.017,
    0.563,
  )
  knife.rotation.set(0, 0, a - PI / 2)
  knife.rotateY(PI * 0.419)
  if (t > 0.84) {
    const u = ease(t, 0.84, 1)
    knife.position.x -= 0.2 * u
    knife.position.z += 0.26 * u
    knife.rotation.x = u * 0.79
  }
}
export function fall(props, t) {
  if (t >= 0.68) {
    props.poseGlasses(ease(t, 0.68, 1))
    return
  }
  props.poseGlasses(0)
  const g = props.glasses,
    p = g.position
  const f = ease(t, 0.24, 0.52)
  p.x = mix(2.39, p.x, f)
  p.z = mix(0.55, p.z, f)
  p.y = 1.611 * (1 - f * f) + (t > 0.52 && t < 0.6 ? 0.041 * Math.sin((PI * (t - 0.52)) / 0.08) : 0)
  g.rotation.y = mix(-0.06, -0.344, f)
  g.rotation.z = -0.314 * (1 - f)
}
export function knifeStand(study) {
  const { props, study: scene } = study,
    k = props.knife
  const tray = group(scene, 0.874, 0.0164, 0.928)
  tray.rotation.y = 0.19
  const walnut = new T.MeshStandardMaterial({ color: 0x4a2b20, roughness: 0.52 })
  const linen = new T.MeshStandardMaterial({ color: 0xcab791, roughness: 0.99 })
  const brass = new T.MeshStandardMaterial({ color: 0xb58b4c, metalness: 0.75, roughness: 0.4 })
  function plaque() {
    const sheet = canvas(800, 1080, (c) => {
      c.fillStyle = '#ede0c4'
      c.fillRect(0, 0, 800, 1080)
      c.fillStyle = c.strokeStyle = '#52412e'
      c.lineWidth = 3
      c.strokeRect(32, 35, 736, 1010)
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
    const report = flat(
      tray,
      new T.MeshStandardMaterial({ map: sheet, roughness: 0.89 }),
      -0.122,
      0.017,
      0,
      0.222,
      0.302,
    )
    report.rotation.set(-PI / 2, 0, 0.061)
  }
  box(tray, walnut, 0, 0.006, 0, 0.54, 0.012, 0.4, 0.005)
  box(tray, linen, 0, 0.0135, 0, 0.52, 0.004, 0.38, 0.002)
  for (const s of [-1, 1]) {
    box(tray, walnut, s * 0.265, 0.018, 0, 0.01, 0.027, 0.4, 0.003)
    box(tray, walnut, 0, 0.018, s * 0.195, 0.53, 0.027, 0.01, 0.003)
    for (const z of [-0.18, 0.18]) ball(tray, brass, 0.25 * s, 0.016, z, 0.004, 0.002, 0.004)
  }
  plaque()
  for (let i = 0; i < 9; i++) ring(k, brass, 0, 0.019 + i * 0.0104, 0, 0.013, 0.00074).rotation.x = PI / 2
  for (const s of [-1, 1]) {
    ball(k, brass, 0.047 * s, 0, 0, 0.009, 0.008, 0.009)
    wire(
      k,
      brass,
      [
        [0, 0.006, s * 0.009],
        [0.024, 0.008, s * 0.008],
        [0.046, 0.003, s * 0.007],
      ],
      0.0011,
    )
  }
  ball(k, ink, 0, 0.006, 0.011, 0.0058, 0.0058, 0.0027)
  const drop = ball(scene, ink, 0, 0, 0, 0.005, 0.005, 0.005)
  const stain = box(k, ink, 0, -0.119, 0, 0.008, 0.046, 0.0046, 0.001)
  stain.rotation.z = -0.068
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
  return { tray, drop, reset: rest }
}
