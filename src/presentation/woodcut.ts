type Context = CanvasRenderingContext2D
const ink = '#392f25',
  buff = '#e0cfab'
export function cameo(c: Context) {
  c.save()
  c.translate(1372, 1156)
  c.fillStyle = ink
  c.fillRect(-151, -151, 302, 310)
  c.beginPath()
  c.ellipse(0, 0, 116, 145, 0, 0, Math.PI * 2)
  c.fillStyle = buff
  c.fill()
  c.clip()
  c.fillStyle = ink
  c.strokeStyle = ink
  for (let i = -147; i < 147; i += 4) c.fillRect(-118, i, 236, 0.92)
  const shape = new Path2D(
    'M -114,157 L -92,90 Q -89,77 -43,49 L -34,18 C -57,-4 -61,-44 -41,-70 Q -31,-84 -17,-85 C 1,-94 33,-86 43,-73 L 53,-63 L 47,-63 L 53,-57 L 44,-58 Q 53,-37 49,-29 L 47,-24 L 62,-4 L 51,-1 L 51,7 L 45,9 L 53,13 L 46,17 L 46,27 Q 44,38 20,32 L 19,53 L 38,66 Q 59,80 95,148 Z',
  )
  c.fill(shape)
  c.fillStyle = buff
  c.fill(new Path2D('M -37,28 L 14,53 L 23,51 L 34,66 L 41,126 L 6,77 L -43,47 Z'))
  c.fillStyle = ink
  c.fill(new Path2D('M 9,57 L 24,63 L 34,57 L 36,72 L 24,68 L 14,76 Z'))
  c.strokeStyle = buff
  c.lineWidth = 1.6
  c.stroke(
    new Path2D(
      'M -43,46 L -64,79 L -41,74 L -54,89 L -3,148 M -81,96 L -58,107 M -10,-21 Q -29,-44 -22,-12 Q -14,4 -7,-5 M 14,-57 Q 31,-62 42,-51',
    ),
  )
  for (let i = 0; i < 9; i++) {
    c.beginPath()
    c.moveTo(-49 + i * 3, -32 - i * 4)
    c.quadraticCurveTo(-38 + i * 5, -89, 24 + i, -78 + i)
    c.lineWidth = 1.32
    c.stroke()
  }
  c.restore()
}
export function western(c: Context) {
  c.save()
  const tau = 2 * Math.PI
  let seed = 9137
  const rnd = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const print = (s, y, f) => {
    c.fillStyle = ink
    c.font = f + ' Georgia'
    c.textAlign = 'center'
    c.fillText(s, 480, y, 830)
  }
  c.strokeStyle = ink
  c.fillStyle = ink
  for (let k of [23, 31, 51]) {
    c.lineWidth = k === 31 ? 5 : 2
    c.strokeRect(k, k, 960 - 2 * k, 1280 - 2 * k)
  }
  for (let x of [71, 889])
    for (let y of [71, 1209]) {
      c.save()
      c.translate(x, y)
      c.beginPath()
      c.arc(0, 0, 28, 0, tau)
      c.fillStyle = buff
      c.fill()
      c.stroke()
      for (let i = 0; i < 8; i++) {
        c.rotate(tau / 8)
        c.beginPath()
        c.ellipse(0, 10, 4, 11, 0, 0, tau)
        c.stroke()
      }
      c.restore()
    }
  print('THE    NEW    WESTERN    SERVICE', 117, 'bold 32px')
  print('V E S P E R', 256, 'bold 136px')
  print('R  A  I  L  W  A  Y', 338, '62px')
  c.save()
  c.beginPath()
  c.ellipse(480, 613, 392, 222, 0, 0, tau)
  c.lineWidth = 7
  c.stroke()
  c.clip()
  for (let i = 392; i < 810; i += 6) c.fillRect(78, i, 812, 0.8)
  c.fillStyle = buff
  c.beginPath()
  c.arc(664, 541, 91, 0, tau)
  c.fill()
  c.fillStyle = ink
  for (let i = 0; i < 4; i++) {
    for (let x = 76; x < 890; x += 3) {
      const y = 552 + i * 49 + Math.sin(x * 0.016 + i * 4) * 31 + Math.sin(x * 0.038 + i) * 12 + rnd() * 12
      c.fillStyle = buff
      c.fillRect(x, y, 3, 260)
      c.fillStyle = ink
      c.fillRect(x, y, 1.3, 10 + i * 9 + rnd() * 23)
    }
  }
  c.fillRect(80, 683, 800, 23)
  c.fillRect(80, 710, 800, 6)
  for (let x = 103; x < 920; x += 133) {
    c.fillRect(x, 716, 23, 178)
    c.beginPath()
    c.arc(x + 79, 777, 59, Math.PI, 2 * Math.PI)
    c.lineWidth = 14
    c.stroke()
  }
  c.lineWidth = 2
  for (let x = 202; x < 562; x += 136) {
    c.fillRect(x, 593, 128, 63)
    c.fillRect(x - 4, 585, 136, 6)
    for (let i = 0; i < 7; i++) {
      c.fillStyle = buff
      c.fillRect(x + 6 + 17 * i, 599, 13, 28)
    }
    c.fillStyle = ink
  }
  c.fillRect(558, 596, 155, 51)
  c.fillRect(545, 574, 76, 72)
  c.fillRect(537, 569, 94, 8)
  c.fillRect(653, 589, 29, 11)
  c.fillRect(692, 551, 20, 48)
  c.fillRect(685, 542, 33, 15)
  c.fillRect(549, 643, 178, 11)
  for (let x of [556, 584]) {
    c.fillStyle = buff
    c.fillRect(x, 582, 22, 23)
  }
  for (let x of [224, 307, 363, 445, 495, 549, 585, 637, 692]) {
    let r = x >= 585 ? 24 : 14
    c.fillStyle = ink
    c.beginPath()
    c.arc(x, 680 - r, r, 0, tau)
    c.fill()
    c.lineWidth = 2
    c.strokeStyle = buff
    c.stroke()
    c.fillStyle = buff
    c.beginPath()
    c.arc(x, 680 - r, r / 4, 0, tau)
    c.fill()
  }
  c.strokeStyle = ink
  c.lineWidth = 2
  for (let i = 0; i < 2340; i++) {
    let t = rnd(),
      x = 701 - 460 * t + rnd() * 20 - 10,
      y = 530 - 61 * Math.sin(Math.sqrt(t) * 2.7) - 22 * t + (rnd() - 0.5) * (23 + 73 * t)
    c.fillStyle = rnd() > 0.37 ? '#36291c88' : '#e2d5ba'
    c.fillRect(x, y, 5 + 8 * rnd(), 1.9)
  }
  c.restore()
  print('From Veyrholt to Morrowfen', 919, 'italic 58px')
  print('Through carriages daily, including Sundays.', 987, '37px')
  c.fillRect(152, 1027, 656, 3)
  print('PRIVATE  COMPARTMENTS', 1093, 'bold 41px')
  print('Apply to the station master for particulars.', 1157, 'italic 34px')
  print('O C T O B E R      1 8 9 4', 1212, '25px')
  c.restore()
}
