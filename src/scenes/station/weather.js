import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { canvas, flat, PI } from '../../engine/geometry/kit'

function grain() {
  return canvas(512, 512, (c) => {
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
  })
}

export function stoneFloor(scene, noise = grain()) {
  const paving = canvas(1024, 1024, (c) => {
    c.fillStyle = '#1a1b1c'
    c.fillRect(0, 0, 1024, 1024)
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 8; x++) {
        const shade = Math.random() * 30 + 85
        for (const d of [0, -1024]) {
          c.beginPath()
          c.roundRect(x * 128 + (y % 2) * 64 + d + 1, y * 64 + 1, 126, 62, 3)
          c.fillStyle = 'rgb(' + [shade, shade + 2, shade + 4] + ')'
          c.fill()
          c.strokeStyle = '#807d79'
          c.lineWidth = 0.7
          c.stroke()
        }
      }
    }
    c.globalCompositeOperation = 'overlay'
    c.globalAlpha = 0.24
    for (let i = 0; i < 2; i++) c.drawImage(noise.image, 0, 0, 1024, 1024)
    c.globalAlpha = 0.18
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) c.drawImage(noise.image, x * 256, y * 256, 256, 256)
  })
  paving.repeat.set(2, 20)
  const floor = new T.MeshPhongMaterial({
    map: paving,
    bumpMap: paving,
    bumpScale: 0.038,
    specular: 0x242424,
    shininess: 55,
  })
  flat(scene, floor, -0.5, 0, -14, 8, 80).rotation.x = -PI / 2
}
export function weather(scene) {
  const noise = grain()
  stoneFloor(scene, noise)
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
        float pool = smoothstep(.165,.35,texture2D(rain, floorUV*.7).r);
        vec2 offset = grit * mix(.23,.028,pool);
        vec2 uv = vUv.xy/vUv.w + offset * vec2(.37,1.);
        vec2 d = vec2(.0015,.004) * (1.1-pool);
        vec3 light = (texture2D(tDiffuse,uv + d).rgb + texture2D(tDiffuse,uv - d).rgb
                    + texture2D(tDiffuse,uv + vec2(d.x,-d.y)).rgb + texture2D(tDiffuse,uv - vec2(d.x,-d.y)).rgb)*.25;
        gl_FragColor = vec4(light*vec3(.72,.78,.8), .04+.28*pool);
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
    const gradient = c.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, '#fff')
    gradient.addColorStop(0.46, '#f1f9ff9a')
    gradient.addColorStop(1, '#fff0')
    c.fillStyle = gradient
    c.fillRect(0, 0, 256, 256)
    c.save()
    c.globalCompositeOperation = 'destination-out'
    c.globalAlpha = 0.8
    for (let k = 0; k < 19; k++) {
      c.fillStyle = 'rgba(0,0,0,.14)'
      c.beginPath()
      c.arc(60 + Math.random() * 136, 55 + Math.random() * 140, 30 + Math.random() * 41, 0, PI * 2)
      c.fill()
    }
    c.restore()
    c.globalCompositeOperation = 'source-atop'
    c.globalAlpha = 0.18
    c.drawImage(noise.image, 0, 0, 256, 256)
  })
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
      scene.fog.density = 0.052 + (1 - clear) ** 3 * 4
      clouds.forEach((sprite, i) => {
        const phase = (i * 0.371 + t * (0.09 + 0.03 * Math.cos(i))) % 1
        if (i < 7) {
          sprite.position.set(1 + i * 0.47 - t * 1.1, 1.4 + i * 0.24 + t * 0.58, 2.4 - i * 0.49)
          sprite.material.opacity = (1 - clear) * 0.84
          sprite.visible = clear < 1
          sprite.scale.set(5, 4, 1)
        } else {
          sprite.position.set(3.22 - phase * 1.86, 0.03 + phase * 1.08, 8 - (i - 7) * 1.2 + phase * 1.6)
          sprite.material.opacity = (0.29 + 0.54 * Math.cos(i) ** 2) * Math.sin(PI * phase)
          sprite.scale.set(2 + phase * 4, 1 + phase * 2, 1)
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
