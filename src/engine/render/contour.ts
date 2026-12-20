import * as T from 'three'

export const focusObject: { current: T.Object3D | null } = { current: null }

export function contour(renderer: T.WebGLRenderer, depth: T.DepthTexture, aa: T.ShaderMaterial) {
  const mask = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, format: T.RedFormat })
  const silhouettes = new T.Scene()
  silhouettes.background = new T.Color(0)
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    depthTest: false,
    depthWrite: false,
    uniforms: { depth: { value: depth }, size: { value: new T.Vector2() } },
    vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      uniform sampler2D depth;
      uniform vec2 size;
      void main(){
        float bias=.000008+1.4*fwidth(gl_FragCoord.z);
        if(gl_FragCoord.z>texture2D(depth,gl_FragCoord.xy/size).x+bias)discard;
        gl_FragColor=vec4(1.);
      }`,
  })
  aa.uniforms.contour = { value: mask.texture }
  aa.uniforms.strength = { value: 0 }
  aa.fragmentShader = 'uniform sampler2D contour; uniform float strength;\n' + aa.fragmentShader
  const trace = material.clone()
  trace.uniforms = { ...material.uniforms, stain: { value: null } }
  trace.vertexShader =
    'varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
  trace.fragmentShader =
    'uniform sampler2D stain;varying vec2 tex;' +
    material.fragmentShader.replace('void main(){', 'void main(){if(texture2D(stain,tex).a<.18)discard;')
  const copies = new WeakMap<T.Object3D, T.Mesh>()
  let last: T.Object3D | null = null,
    since = 0
  return (camera: T.Camera, enabled: boolean) => {
    const target = enabled ? focusObject.current : null
    if (target !== last) {
      since = performance.now()
      last = target
      silhouettes.clear()
    }
    aa.uniforms.strength.value = target ? T.MathUtils.smoothstep(performance.now() - since, 0, 180) : 0
    if (!target) return
    const { width, height } = depth.image
    mask.setSize(width, height)
    material.uniforms.size.value.set(width, height)
    target.traverseVisible((part) => {
      if (!(part instanceof T.Mesh)) return
      const stain = part.userData.trace
      if (!stain && (!part.material.depthWrite || part.material.opacity < 0.45)) return
      let copy = copies.get(part)
      if (!copy) {
        if (stain) trace.uniforms.stain.value = part.material.map
        copy = new T.Mesh(part.geometry, stain ? trace : material)
        copy.matrixAutoUpdate = false
        copies.set(part, copy)
      }
      copy.matrix.copy(part.matrixWorld)
      if (!copy.parent) silhouettes.add(copy)
    })
    renderer.setRenderTarget(mask)
    renderer.render(silhouettes, camera)
  }
}
