import * as T from 'three'
import { scene, canvas, cos, sin, PI } from '../../engine/geometry/kit'

export function verge(lane: { value: number }) {
  let seed = 77337
  const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const tuft = canvas(1024, 512, (c) => {
    for (let k = 0; k < 24; k++) {
      const cx = 80 + r() * 854,
        y = 505 - r() * 28,
        span = 75 + 245 * r()
      for (let j = 0; j < 64; j++) {
        const dx = (r() - 0.5) * 112,
          h = span * (0.29 + r() * 0.68),
          x = cx + dx,
          tip = x + dx * 1.15 + 42 * r()
        const grad = c.createLinearGradient(0, y, 0, y - h)
        grad.addColorStop(0, '#231e09')
        grad.addColorStop(0.56, r() > 0.5 ? '#76672c' : '#928346')
        grad.addColorStop(1, r() > 0.5 ? '#ffe39b' : '#c9b371')
        c.fillStyle = grad
        c.beginPath()
        c.moveTo(x - 2.3, 512)
        c.quadraticCurveTo(x + dx * 0.3, y - h * 0.75, tip, y - h)
        c.quadraticCurveTo(x + dx * 0.3 + 3, y - h * 0.71, x + 3, 512)
        c.fill()
        if (j % 10 === 1) {
          c.fillStyle = r() > 0.3 ? '#eac487' : '#ffe4a0'
          c.beginPath()
          c.ellipse(tip, y - h, 2.4, 12, (tip - x) / h, 0, 2 * PI)
          c.fill()
        }
      }
    }
  })
  tuft.anisotropy = 2
  const mat = new T.ShaderMaterial({
    uniforms: { lane, tuft: { value: tuft } },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    vertexShader: `
   attribute vec4 root;
   uniform float lane;
   varying vec2 tc;
   varying float lightLevel;
   void main(){
    float z=mod(root.y-lane+1536.,3072.)-1536.;
    float heading=sin(root.y*33.1)*.87;
    vec3 p=vec3(root.x+heading*position.x,-1.47+uv.y*root.w,z+position.x*root.z);
    lightLevel=(.64+.26*cos(root.y*2.)+.24*sin(root.y*.19))*(.37+.8*uv.y);
    tc=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
    fragmentShader: `
   uniform sampler2D tuft; varying vec2 tc; varying float lightLevel;
   void main(){
    vec4 c=vec4(0.);
    for(int i=-3;i<=3;i++){
     vec4 t=texture2D(tuft,tc+vec2(.007*float(i),0.));
     c+=vec4(t.a*t.rgb,t.a);
    }
    if(c.a<.04)discard;
    gl_FragColor=vec4(c.rgb/c.a*lightLevel,c.a/7.);
   }`,
  })
  const geo = new T.PlaneGeometry(1, 1),
    roots = []
  for (let j = 0; j < 4100; j++) {
    const z = (3072 * (j + r() * 0.55)) / 4100
    const swathe = 0.55 + 0.34 * sin(z * 0.177) + 0.19 * cos(z * 0.421)
    roots.push(5.62 + r() * 3.7, z, 2.1 + r() * 2.3, 0.53 + swathe * (0.53 + r() * 0.92))
  }
  geo.setAttribute('root', new T.InstancedBufferAttribute(new Float32Array(roots), 4))
  const grass = new T.InstancedMesh(geo, mat, roots.length / 4)
  grass.renderOrder = -5
  grass.frustumCulled = false
  scene.add(grass)
}
