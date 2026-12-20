import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { box, canvas, combine, flat, group, PI, tune, wire } from '../../engine/geometry/kit'

function grain() {
  const buffer = document.createElement('canvas')
  buffer.width = buffer.height = 512
  const c = buffer.getContext('2d', { willReadFrequently: true })
  c.fillStyle = '#808080'
  c.fillRect(0, 0, 512, 512)
  const tile = document.createElement('canvas')
  for (let n = 6; n <= 512; n *= 3) {
    tile.width = tile.height = n + 2
    const brush = tile.getContext('2d')
    const noise = brush.createImageData(n + 2, n + 2)
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const value = Math.random() * 255
        noise.data.set([value, value, value, 255], 4 * ((n + 2) * (y + 1) + x + 1))
      }
    }
    brush.putImageData(noise, 0, 0)
    for (const edge of [0, n + 1]) {
      brush.drawImage(tile, edge ? 1 : n, 1, 1, n, edge, 1, 1, n)
      brush.drawImage(tile, 0, edge ? 1 : n, n + 2, 1, 0, edge, n + 2, 1)
    }
    c.globalAlpha = 0.35 - Math.log(n) * 0.03
    c.drawImage(tile, 1, 1, n, n, 0, 0, 512, 512)
  }
  return tune(new T.CanvasTexture(buffer))
}

export function stoneFloor(scene, noise = grain()) {
  const paving = canvas(1024, 1024, (c) => {
    c.fillStyle = '#292625'
    c.fillRect(0, 0, 1024, 1024)
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 8; x++) {
        const shade = Math.random() * 14 + 69
        for (const d of [0, -1024]) {
          c.beginPath()
          c.roundRect(x * 128 + (y % 2) * 64 + d + 1.1, y * 64 + 1.1, 125.8, 61.8, 2)
          const bevel = c.createLinearGradient(0, y * 64, 0, y * 64 + 64)
          for (const [t, v] of [[0, 29], [0.06, 1], [0.91, 0], [1, -24]]) {
            const a = shade + v
            bevel.addColorStop(t, 'rgb(' + [a + 6, a + 4, a + 2] + ')')
          }
          c.fillStyle = bevel
          c.fill()
          c.strokeStyle = '#807d79'
          c.lineWidth = 0.7
          c.stroke()
        }
      }
    }
    c.globalCompositeOperation = 'overlay'
    c.globalAlpha = 0.22
    for (let i = 0; i < 2; i++) c.drawImage(noise.image, 0, 0, 1024, 1024)
    c.globalAlpha = 0.22
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) c.drawImage(noise.image, x * 256, y * 256, 256, 256)
  })
  paving.repeat.set(1.5, 15)
  const edge = canvas(256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0)
    for (const [t, color] of [
      [0, '#403634'],
      [0.15, '#776964'],
      [0.48, '#e6e2da'],
      [0.69, '#f8faff'],
      [0.91, '#948882'],
      [1, '#443936'],
    ])
      g.addColorStop(t, color)
    c.fillStyle = g
    c.fillRect(0, 0, 256, 256)
  })
  edge.colorSpace = T.NoColorSpace
  const floor = new T.MeshStandardMaterial({
    map: paving,
    aoMap: edge,
    bumpMap: paving,
    bumpScale: 0.013,
    roughness: 0.83,
    metalness: 0.08,
  })
  flat(scene, floor, -0.5, 0, -14, 8, 80).rotation.x = -PI / 2
}
function concourse(scene) {
  const steel = new T.MeshLambertMaterial({ color: '#1f2a28' })
  const stone = new T.MeshLambertMaterial({ color: '#584d43' })
  const glass = new T.MeshBasicMaterial({
    map: canvas(512, 512, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 512)
      sky.addColorStop(0, '#869399')
      sky.addColorStop(0.4, '#dfd2b4')
      sky.addColorStop(0.81, '#aea593')
      sky.addColorStop(1, '#766c5e')
      c.fillStyle = sky
      c.fillRect(0, 0, 512, 512)
      c.fillStyle = '#b4aca1'
      for (let i = -1; i < 21; i++) {
        const x = i * 29
        const y = 328 + 27 * Math.sin(i * 73)
        c.fillRect(x, y, 32, 192)
        c.fillRect(x + 9, y - 21, 6, 22)
      }
      c.fillStyle = '#878888'
      for (let i = -1; i < 13; i++) {
        const x = i * 46
        const y = 383 + 36 * Math.sin(i * 724)
        c.fillRect(x, y, 58, 168)
        c.fillRect(x + 10, y - 34, 7, 35)
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + 23, y - 32)
        c.lineTo(x + 48, y)
        c.fill()
      }
      c.fillStyle = '#cfb88c'
      for (let i = 0; i < 32; i++) {
        if (i % 5 !== 3) c.fillRect(i * 16, 438 + (i % 2) * 3, 5, 8)
      }
    }),
    fog: false,
  })
  const end = group(scene, 0, 0, -23.27)
  flat(end, glass, -0.49, 4.78, -0.811, 8.02, 9.68)
  for (let i = 0; i < 19; i++) {
    const x = -4.38 + i * 0.66
    const opening = x > 3.5 ? 4.63 : 0
    box(end, steel, x, 4.94 + opening * 0.5, 0, i % 3 ? 0.058 : 0.133, 9.88 - opening, 0.143)
  }
  for (const y of [0.44, 1.96, 3.63, 4.61, 5.23, 6.89, 8.28])
    box(end, steel, y < 4.6 ? -0.49 : 1.61, y, 0.029, y < 4.6 ? 8.01 : 12.21, 0.117, 0.159)
  for (let j = 0; j < 2; j++) {
    const center = -2.58 + 3.99 * j
    for (const side of [-1, 1]) {
      const x = center + 1.931 * side
      box(end, stone, x, 1.788, 0, 0.348, 3.58, 0.694)
      box(end, stone, x, 0.496, 0, 0.523, 0.99, 0.79)
      for (const y of [1.031, 3.057, 3.224]) box(end, steel, x, y, 0, 0.546, 0.121, 0.829)
    }
    const arch = Array.from({ length: 29 }, (_, k) => {
      const a = PI * k / 28
      return [center + Math.cos(a) * 1.927, 3.18 + 1.39 * Math.sin(a), 0.109]
    })
    wire(end, steel, arch, 0.148, false, 30, 8)
    box(end, stone, center, 0.347, 0, 3.927, 0.697, 0.459)
  }
  combine(end)
  const other = end.clone()
  other.position.set(0, 0, 20.91)
  other.scale.z = -1
  scene.add(other)
}

export function* weather(scene) {
  concourse(scene)
  yield
  const noise = grain()
  yield
  stoneFloor(scene, noise)
  yield
  const shader = {
    ...Reflector.ReflectorShader,
    uniforms: { ...Reflector.ReflectorShader.uniforms, rain: { value: null } },
    vertexShader:
      'varying vec2 floorUV;\n' +
      Reflector.ReflectorShader.vertexShader.replace('vUv =', 'floorUV = uv * vec2(2.,20.); vUv ='),
    fragmentShader: `
      uniform sampler2D tDiffuse, rain;
      varying vec4 vUv;
      varying vec2 floorUV;
      void main(){
        vec2 grit = vec2(texture2D(rain, floorUV*3.).r,texture2D(rain, floorUV*5.).r) - .23;
        float edge = smoothstep(1.29,1.95,floorUV.x);
        float wet = texture2D(rain, floorUV*.48).r + .18*grit.x;
        float pool = smoothstep(.219,.338,wet + .079*edge);
        vec2 offset = grit * mix(.084,.009,pool);
        vec2 uv = vUv.xy/vUv.w + offset * vec2(.37,1.);
        vec2 d = vec2(.0015,.004) * (1.1-pool);
        vec3 light = (texture2D(tDiffuse,uv + d).rgb + texture2D(tDiffuse,uv - d).rgb
                    + texture2D(tDiffuse,uv + vec2(d.x,-d.y)).rgb + texture2D(tDiffuse,uv - vec2(d.x,-d.y)).rgb)*.25;
        gl_FragColor = vec4(light*vec3(.61,.68,.73), .027+(.235+.098*edge)*pool);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }
  const film = new Reflector(new T.PlaneGeometry(8, 80), {
    textureWidth: 640,
    textureHeight: 368,
    multisample: 0,
    shader,
    clipBias: 0.001,
  })
  film.material.uniforms.rain.value = noise
  film.material.transparent = true
  film.material.depthWrite = false
  film.renderOrder = -5
  film.rotation.x = -PI / 2
  film.position.set(-0.5, 0.002, -14)
  scene.add(film)
  const mist = canvas(256, 256, (c) => {
    const field = noise.image.getContext('2d').getImageData(0, 0, 512, 512)
    const image = c.createImageData(256, 256)
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const coarse = field.data[4 * (y * 512 + x)]
        const fine = field.data[4 * (((y * 5) % 512) * 512 + ((x * 5) % 512))]
        const radius = (x - 128) ** 2 + (y - 128) ** 2
        const profile = 1 - T.MathUtils.smoothstep(Math.sqrt(radius), 0, 128)
        const turbulence = 0.28 + 0.72 * T.MathUtils.smoothstep(coarse * 0.94 + fine * 0.06, 48, 193)
        const offset = 4 * (y * 256 + x)
        image.data[offset] = 239
        image.data[offset + 1] = 246
        image.data[offset + 2] = 255
        image.data[offset + 3] = 255 * profile * turbulence
      }
    c.putImageData(image, 0, 0)
  })
  scene.fog.color.set('#8c9499')
  const clouds = []
  for (let i = 0; i < 32; i++) {
    const m = new T.SpriteMaterial({ map: mist, depthWrite: false, transparent: true, fog: false })
    const sprite = new T.Sprite(m)
    scene.add(sprite)
    clouds.push(sprite)
  }
  return {
    step(t, camera) {
      const clear = T.MathUtils.smoothstep(t, 0.05, 1.2)
      scene.fog.density = 0.035 + (1 - clear) ** 3 * 1.9
      clouds.forEach((sprite, i) => {
        const phase = (i * 0.371 + t * (0.09 + 0.03 * Math.cos(i))) % 1
        if (i < 7) {
          sprite.position.set(1 + i * 0.47 - t * 1.1, 1.4 + i * 0.24 + t * 0.58, 2.4 - i * 0.49)
          sprite.material.opacity = (1 - clear) * 0.84
          sprite.visible = clear < 1
          sprite.scale.set(5, 4, 1)
        } else {
          sprite.position.set(3.26 - phase * 1.33, 0.03 + phase * 0.94, 8 - (i - 7) * 1.2 + phase * 1.6)
          sprite.material.opacity = (0.084 + 0.136 * Math.cos(i) ** 2) * Math.sin(PI * phase)
          sprite.scale.set(1.4 + phase * 3.21, 0.62 + phase * 1.37, 1)
        }
        sprite.material.rotation = t * 0.08 + i
      })
      film.visible = camera.rotation.x < 0.52
    },
    dispose() {
      film.removeFromParent()
      film.dispose()
      film.geometry.dispose()
      noise.dispose()
    },
  }
}
