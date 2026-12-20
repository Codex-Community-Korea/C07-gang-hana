import * as T from 'three'

export function inspectionGlass(renderer, scene, camera, desk) {
  const { lens, letter, contacts, tabletop } = desk
  const origin = lens.position.clone(),
    rest = lens.quaternion.clone()
  const held = new T.Quaternion(),
    v = new T.Vector3(),
    at = new T.Vector3()
  const copy = new T.PerspectiveCamera(),
    size = new T.Vector2()
  const glass = lens.children.find((o) => o.material.isMeshPhysicalMaterial)
  const normal = glass.material
  let time = 0,
    target = 0,
    rt,
    factor = 2.12
  const uniforms = {
    page: { value: null },
    resolution: { value: size },
    centre: { value: new T.Vector2() },
    span: { value: 1 },
  }
  const optic = new T.ShaderMaterial({
    uniforms,
    side: T.FrontSide,
    vertexShader: `varying vec2 local;
   void main(){
    local=position.xy/76.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `uniform sampler2D page;
   uniform vec2 resolution;
   uniform vec2 centre;
   uniform float span;
   varying vec2 local;
   void main(){
    float r=length(local);
    vec2 p=(gl_FragCoord.xy-centre*resolution)/span;
    float f=.906+.070*r*r+.025*pow(r,12.);
    vec2 uv=.5+p*f;
    vec3 value=texture2D(page,uv).rgb;
    float rim=smoothstep(.67,1.,r);
    value*=vec3(.99,1.,.97)*(1.-.37*rim);
    float stripe=exp(-abs(dot(local,vec2(.84,-.45))+.79)*34.);
    float window=exp(-32.*abs(local.y-.84))*smoothstep(.15,.74,-local.x);
    value+=vec3(1.,.94,.74)*(.10*stripe+.68*window+.165*pow(r,18.));
    value+=vec3(.09,.125,.126)*pow(r,3.88)*max(0.,-local.x+local.y*.2);
    gl_FragColor=vec4(value,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  })
  const shadow = renderer.shadowMap
  function draw(dt, pointer, fast) {
    const speed = fast ? 24 : 4.5
    if (time !== target) time = T.MathUtils.clamp(time + Math.sign(target - time) * speed * dt, 0, 1)
    if (!time) {
      glass.material = normal
      lens.position.copy(origin)
      lens.quaternion.copy(rest)
      lens.scale.setScalar(1.07)
      contacts.forEach((o) => (o.visible = true))
      letter.visible = true
      return false
    }
    if (!rt) {
      rt = new T.WebGLRenderTarget(704, 704, { samples: 2, type: T.HalfFloatType, depthBuffer: true })
      uniforms.page.value = rt.texture
    }
    const p = T.MathUtils.smoothstep(time, 0, 1)
    const z = 126 + Math.sin(time * Math.PI) * 118
    v.set(pointer.x, pointer.y, 0.3).unproject(camera).sub(camera.position).normalize()
    v.multiplyScalar((z - camera.position.z) / v.z).add(camera.position)
    lens.position.copy(origin).lerp(v, p)
    held
      .copy(camera.quaternion)
      .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 0.7 - pointer.x * 0.32))
    lens.quaternion.copy(rest).slerp(held, p)
    lens.scale.setScalar(1.07 + p * 0.23)
    lens.updateMatrixWorld()
    renderer.getDrawingBufferSize(size)
    const centre = uniforms.centre.value
    at.copy(lens.position).project(camera)
    centre.set(0.5 * at.x + 0.5, 0.5 * at.y + 0.5)
    v.set(79, 0, 0).applyMatrix4(lens.matrixWorld).project(camera)
    const width = Math.max(1, Math.hypot((v.x - at.x) * size.x, (v.y - at.y) * size.y) * 1.16)
    uniforms.span.value = width
    const w = width / (1 + p * (factor - 1))
    copy.copy(camera)
    copy.setViewOffset(size.x, size.y, centre.x * size.x - w / 2, (1 - centre.y) * size.y - w / 2, w, w)
    copy.updateMatrixWorld()
    lens.visible = letter.visible = false
    contacts.forEach((o) => (o.visible = false))
    glass.material = optic
    const prev = shadow.autoUpdate
    shadow.autoUpdate = false
    renderer.setRenderTarget(rt)
    renderer.render(scene, copy)
    renderer.setRenderTarget(null)
    shadow.autoUpdate = prev
    lens.visible = true
    return time !== target
  }
  return {
    draw,
    set(v) {
      target = +v
    },
    get held() {
      return target === 1
    },
    get active() {
      return time > 0 || target > 0
    },
    zoom(delta) {
      factor = T.MathUtils.clamp(factor - delta * 0.0019, 1.45, 3.35)
    },
    dispose() {
      rt?.dispose()
      optic.dispose()
      normal.dispose()
    },
  }
}
