import { contour } from './contour'
import { printPass } from '../../presentation/folio/ink'
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js'
import * as T from 'three'
import { westTransmission } from '../../scenes/study/window'
import { scene, globals } from '../geometry/kit'
export const stage = new T.Scene(),
  eyeCam = new T.PerspectiveCamera(36, 1, 0.01, 18)
export const held = { amount: 0, studyAmount: 0 }
export function film(r: T.WebGLRenderer, cam: T.PerspectiveCamera, sun: T.DirectionalLight) {
  const target = new T.WebGLRenderTarget(innerWidth, innerHeight, {
    type: T.HalfFloatType,
    samples: 4,
    depthTexture: new T.DepthTexture(innerWidth, innerHeight),
  })
  const front = new T.WebGLRenderTarget(innerWidth, innerHeight, { type: T.HalfFloatType, samples: 4 })
  const glow = new T.WebGLRenderTarget(Math.ceil(innerWidth / 4), Math.ceil(innerHeight / 4), {
    type: T.HalfFloatType,
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const pass = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const data = {
    toneMappingExposure: { value: 1 },
    opacity: { value: 0 },
    incidence: { value: new T.Vector2() },
    memory: { value: 0 },
    journey: { value: 0 },
    portrait: { value: 0 },
    sunMatrix: { value: sun.shadow.matrix },
    beamDepth: { value: null as T.DepthTexture | null },
    hand: { value: front.texture },
    focus: { value: 0 },
    ...globals,
    source: { value: target.texture },
    depths: { value: target.depthTexture },
    size: { value: new T.Vector2() },
    bloom: { value: glow.texture },
    inverseP: { value: cam.projectionMatrixInverse },
    camWorld: { value: cam.matrixWorld },
    eye: { value: 0 },
  }
  const shader = (fragmentShader: string) =>
    new T.ShaderMaterial({
      uniforms: data,
      vertexShader: 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 st;uniform float opacity,memory,focus,journey,portrait;uniform sampler2D hand,source,depths,bloom;uniform vec2 slope,incidence,size;uniform mat4 inverseP,camWorld;uniform highp sampler2DShadow beamDepth;uniform mat4 sunMatrix;uniform vec4 windowSun;uniform float phase,speed,eye,sun,haze,contrast,saturation,bloomScale,black,occlusion;\n' +
        fragmentShader,
      depthTest: false,
      depthWrite: false,
    })
  const bright = shader(`
 void main(){
 vec3 acc=vec3(0.);
 for(int i=0;i<4;i++)for(int j=0;j<4;j++){
 vec3 c=texture2D(source,st+(vec2(i,j)-1.5)/size).rgb;
 acc+=max(min(c,vec3(6.))-.41,0.);
 }
 gl_FragColor=vec4(acc/16.,1.);
 }`)
  const print = printPass(r)
  const graded = new T.WebGLRenderTarget(innerWidth, innerHeight, { depthBuffer: false })
  const aa = new T.ShaderMaterial({
    ...FXAAShader,
    uniforms: T.UniformsUtils.clone(FXAAShader.uniforms),
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  })
  aa.uniforms.tDiffuse.value = graded.texture
  aa.fragmentShader = aa.fragmentShader
    .replace(
      'float finalBlend = max( pixelBlend, edgeBlend );',
      'float finalBlend = max( pixelBlend*.32, edgeBlend*.69 );',
    )
    .replace(
      'gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );',
      `
  vec2 d=resolution.xy;
  vec3 c=ApplyFXAA(tDiffuse,d,vUv).rgb;
  vec3 l=texture2D(tDiffuse,vUv-vec2(d.x,0.)).rgb;
  vec3 r=texture2D(tDiffuse,vUv+vec2(d.x,0.)).rgb;
  vec3 t=texture2D(tDiffuse,vUv-vec2(0.,d.y)).rgb;
  vec3 b=texture2D(tDiffuse,vUv+vec2(0.,d.y)).rgb;
  vec3 band=c-(l+r+t+b)*.25;
  vec3 lo=min(min(l,r),min(t,b)),hi=max(max(l,r),max(t,b));
  float range=dot(hi-lo,vec3(.25,.64,.11));
  c+=clamp(band,-.064,.064)*(.33-.32*smoothstep(.08,.4,range));
  if(strength>0.){
    vec2 stepUV = max(1.,1./(900.*resolution.y)) * resolution.xy;
    vec2 h=vec2(stepUV.x,0.),v=vec2(0.,stepUV.y);
    float fill=texture2D(contour,vUv).r;
    float surround=max(max(texture2D(contour,vUv+h).r,texture2D(contour,vUv-h).r),
                       max(texture2D(contour,vUv+v).r,texture2D(contour,vUv-v).r));
    float edge=max(0.,surround-fill);
    c=mix(c,vec3(1.,.84,.51),strength*edge*.88);
  }
  gl_FragColor=vec4(c,1.);
 `,
    )
  const outline = contour(r, target.depthTexture!, aa)
  const finishing = `
 #include <tonemapping_pars_fragment>
 vec3 vp(vec2 p){
 vec4 q=inverseP*vec4(p*2.-1.,texture2D(depths,p).x*2.-1.,1.);
 return q.xyz/q.w;
 }
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float ao(vec3 p,float noise){
 vec2 stepUV=1./size;
 vec3 l=p-vp(st-vec2(stepUV.x,0.)),r=vp(st+vec2(stepUV.x,0.))-p;
 vec3 b=p-vp(st-vec2(0.,stepUV.y)),t0=vp(st+vec2(0.,stepUV.y))-p;
 vec3 dir=cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t0.z)?b:t0);
 vec3 n=dir*inversesqrt(max(1.e-20,dot(dir,dir)));
 float sum=0.;vec2 ray=vec2(cos(noise*6.28),sin(noise*6.28));
 vec2 rad=vec2(size.y/size.x,1.)*min(.16,.128/(-p.z*inverseP[1][1]));
 for(int i=0;i<18;i++){
 float t=(float(i)+.75)/18.;
 vec3 d=vp(st+ray*rad*t*t)-p;
 float len=max(length(d),.0001);
 sum+=max(0.,dot(n,d)/len-.115)*(.001<len ? 1.:.1)/(1.+100.*len*len);
 ray=mat2(-.737,.676,-.676,-.737)*ray;
 }
 return exp(-sum*.147);
 }
 ${westTransmission}
 float rays(vec3 p,float seed){
 vec3 ro=camWorld[3].xyz,rd=mat3(camWorld)*p;
 float L=min(length(rd),8.);
 vec3 delta=normalize(rd)*L/56.;
 vec3 uv=(sunMatrix*vec4(ro,1.)).xyz;
 vec3 stepUV=(sunMatrix*vec4(delta,0.)).xyz;
 float f=0.;
 float forward=max(0.,dot(normalize(rd),normalize(vec3(-1.,incidence.y,incidence.x))));
 for(int i=0;i<56;i++){
 float d=float(i)+seed;
 vec3 pos=ro+delta*d;
 float dist=pos.x+3.6;
 vec2 hit=pos.zy+incidence*dist;
 float weight=smoothstep(-.17,.27,min(min(hit.x+2.183,1.106-hit.x),min(hit.y-.638,2.951-hit.y)));
 float lit=texture(beamDepth,uv+stepUV*d);
 float lower=1.-smoothstep(.47,2.43,pos.y);
 float nearPane=exp(-max(0.,dist)*.564);
 float path=weight*smoothstep(-.05,.1,dist);
 f+=path*(lit*westSun(pos)*(.104+lower*.988)*(.049+nearPane)+nearPane*.165);
 }
 return L*f*.0039*(.96+.47*forward*forward)*smoothstep(.69,3.72,L);
 }
 float fog(vec3 p,float seed){
 vec3 ro=camWorld[3].xyz,rd=mat3(camWorld)*p;
 float L=min(length(rd),3.2);
 vec3 delta=normalize(rd)*L/28.;
 vec3 uv=(sunMatrix*vec4(ro,1.)).xyz;
 vec3 stepUV=(sunMatrix*vec4(delta,0.)).xyz;
 float f=0.;
 for(int i=0;i<28;i++){
 vec3 pos=ro+delta*(float(i)+seed);
 float dist=1.2-pos.x;
 vec2 hit=pos.zy+slope*dist;
 float a=smoothstep(.0,.17,min(1.994-hit.y,hit.y-.8));
 float b=max(.39-abs(hit.x+.866),.54-abs(hit.x-.64));
 float vis=texture(beamDepth,uv+stepUV*(float(i)+seed));
 float m=vis*smoothstep(.0,.17,dist)*step(-1.68,pos.z)*step(-1.15,pos.x);
 float dim=mix(mix(windowSun.x,windowSun.y,smoothstep(-1.17,-.56,hit.x)),
 mix(windowSun.z,windowSun.w,smoothstep(.27,1.02,hit.x)),smoothstep(-.53,.1,hit.x));
 f+=m*a*smoothstep(-.12,.06,b)*dim*(.96+.04*sin(phase+hit.x*9.))*exp(-max(0.,dist)*.89);
 }
 // Forward scattering falls off when facing the corridor. A narrow
 // beam stays in register with the shadow camera when the player moves.
 vec3 axis=normalize(vec3(1.,slope.y,slope.x));
 float toward=dot(normalize(rd),axis);
 return L*f*.0042*(.84+.5*toward+.31*toward*toward);
 }
 void main(){
 vec3 p=vp(st);
 float seed=hash(gl_FragCoord.xy);
 float contact=1.;
 if(-p.z<5.+3.*memory){
  vec2 acc=vec2(0.);
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   vec2 tap=texture2D(contactMap,st+vec2(float(x),float(y))/size).rg;
   float dz=(p.z+tap.y)/(.0024-.006*p.z);
   float wt=1./((1.+dz*dz)*float(1+x*x+y*y));
   acc+=vec2(tap.x,1.)*wt;
  }
  contact=acc.x/max(acc.y,.0001);
 }
 vec3 c=texture2D(source,st).rgb;
 if(portrait>0. && -p.z>1.85){
  float radius=portrait*smoothstep(1.85,6.,-p.z)*.0056;
  float weight=1.;
  for(int i=0;i<16;i++){
   float a=float(i)*2.4+seed*.2;
   vec2 uv=st+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/16.)*radius*size.y/size;
   float w=smoothstep(1.8,2.2,-vp(uv).z);
   c+=textureLod(source,uv,0.).rgb*w;
   weight+=w;
  }
  c/=weight;
 }
 // A short, depth-aware shutter for solid objects beyond the window glass.
 // The transparent tree crowns have their own filter in metres in route.ts.
 vec3 world=(camWorld*vec4(p,1.)).xyz;
 if(journey<.5 && memory<.5 && abs(world.x)>3.45 && abs(world.x)<76. && -p.z<89.){
 vec3 delta=vec3(camWorld[0].z,camWorld[1].z,camWorld[2].z)*speed*.008;
 vec3 w=p+delta;
 vec2 motion=(p.xy/p.z-w.xy/w.z)*.5/vec2(inverseP[0][0],inverseP[1][1]);
 float weight=1.;
 for(int j=-5;j<=5;j++){
 if(j==0)continue;
 vec2 uv=st+motion*(float(j)+seed*.38)*.2;
 vec3 q=(camWorld*vec4(vp(uv),1.)).xyz;
 float a=step(3.3,abs(q.x))*(1.-.36*abs(float(j))*.2);
 c+=texture2D(source,uv).rgb*a;weight+=a;
 }
 c/=weight;
 }
 if(-p.z<5.+3.*memory) c*=pow(contact,occlusion);
 vec3 b=textureLod(bloom,st,1.4).rgb*.09+textureLod(bloom,st,3.7).rgb*.13+textureLod(bloom,st,5.3).rgb*.09;
 if(journey>.5)c+=b*bloomScale*.76;
 else if(memory>.5)c=c*vec3(1.15,1.235,1.19)+b*.49+rays(p,seed)*haze*vec3(1.,.925,.651);
 else c+=b*bloomScale+fog(p,seed)*haze*vec3(1.,.8,.5);
 vec2 v=st-.5;
 c*=1.-.67*dot(v,v);
 if(focus>.001||eye>.01){
 vec3 defocus=vec3(0.);
 for(int i=0;i<28;i++){
 float a=float(i)*2.4+seed*.24;
 vec2 d=vec2(cos(a),sin(a))*sqrt(float(i)+.5)*size.y*.0023/size;
 defocus+=texture2D(source,st+d).rgb;
 }
 c=mix(c,defocus/28.*mix(1.,.19,focus),max(focus,eye));
 }
 if(opacity>0.){
 vec4 o=texture2D(hand,st);
 float k=opacity;
 if(memory>.5){
 float ink=dot(o.rgb,vec3(.299,.587,.114));
 k=smoothstep(.0,1.,opacity*1.4-.4*clamp(ink,0.,1.));
 }
 c=c*(1.-o.a*k)+o.rgb*k;
 }
 gl_FragColor=vec4(c,1.);
 gl_FragColor=sRGBTransferOETF(vec4(ACESFilmicToneMapping(c),1.));
 vec3 rgb=gl_FragColor.rgb;
 float l=dot(rgb,vec3(.27,.64,.09));
 rgb=mix(vec3(l),rgb,saturation);
 rgb=(rgb-.38)*contrast+.35+vec3(black,black-.001,black+.004);
 gl_FragColor.rgb=rgb+(seed-.5)*.003;
 }`
  const ambient = new T.WebGLRenderTarget(1, 1, {
    format: T.RGFormat,
    type: T.HalfFloatType,
    depthBuffer: false,
  })
  const contactPass = shader(
    finishing.slice(0, finishing.indexOf('float rays(')) +
      `
 void main(){
  vec3 p=vp(st);
  float v=ao(p,hash(gl_FragCoord.xy));
  gl_FragColor=vec4(v,-p.z,0.,1.);
 }`,
  )
  const finish = shader('uniform sampler2D contactMap;\n' + finishing)
  finish.uniforms.contactMap = { value: ambient.texture }
  let quad = new T.Mesh(new T.PlaneGeometry(2, 2), bright)
  quad.frustumCulled = false
  pass.add(quad)
  function render(
    eye = 0,
    other?: { study: T.Scene; key: T.DirectionalLight; lens: T.PerspectiveCamera },
    fade = 0,
    journey?: { scene: T.Scene; camera: T.PerspectiveCamera; portrait?: number },
  ) {
    const dw = r.domElement.width,
      dh = r.domElement.height
    const density = Math.min(1.36, Math.max(1, Math.sqrt(3950000 / (dw * dh))))
    const w = Math.round(dw * density),
      h = Math.round(dh * density)
    if (w !== target.width || h !== target.height) {
      ambient.setSize(w, h)
      graded.setSize(w, h)
      target.setSize(w, h)
      front.setSize(w, h)
      glow.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
    }
    const head = journey?.camera ?? other?.lens ?? cam,
      light = other ? other.key : sun
    data.journey.value = journey ? 1 : 0
    data.portrait.value = journey?.portrait ?? 0
    data.memory.value = other ? 1 : 0
    if (other)
      data.incidence.value.set(light.position.z / -light.position.x, light.position.y / -light.position.x)
    data.inverseP.value = head.projectionMatrixInverse
    data.camWorld.value = head.matrixWorld
    data.sunMatrix.value = light.shadow.matrix
    data.opacity.value = journey ? 0 : other ? Math.max(fade, held.studyAmount) : held.amount > 0 ? 1 : 0
    data.focus.value = journey ? 0 : other ? held.studyAmount : held.amount
    data.size.value.set(w, h)
    data.eye.value = eye
    r.setRenderTarget(target)
    r.render(journey?.scene ?? other?.study ?? scene, head)
    data.beamDepth.value = light.shadow.map?.depthTexture ?? null
    if (data.opacity.value > 0) {
      eyeCam.aspect = cam.aspect
      eyeCam.updateProjectionMatrix()
      r.setRenderTarget(front)
      r.setClearColor(0, 0)
      r.render(stage, eyeCam)
      r.setClearColor(0, 1)
    }
    quad.material = bright
    r.setRenderTarget(glow)
    r.render(pass, ortho)
    data.toneMappingExposure.value = r.toneMappingExposure
    quad.material = contactPass
    r.setRenderTarget(ambient)
    r.render(pass, ortho)
    quad.material = finish
    r.setRenderTarget(graded)
    r.render(pass, ortho)
    aa.uniforms.tDiffuse.value = journey ? graded.texture : print(quad, pass, ortho, graded, target.depthTexture, head)
    outline(head, !journey && !data.opacity.value)
    aa.uniforms.resolution.value.set(1 / w, 1 / h)
    quad.material = aa
    r.setRenderTarget(null)
    r.render(pass, ortho)
  }
  render.prepare = (other?: { study: T.Scene; lens: T.PerspectiveCamera }) => {
    const previous = r.getRenderTarget()
    r.setRenderTarget(target)
    try {
      if (other) return r.compileAsync(other.study, other.lens)
      const effects = new T.Group()
      for (const material of [bright, contactPass, finish, aa]) {
        effects.add(new T.Mesh(quad.geometry, material))
      }
      return Promise.all([r.compileAsync(scene, cam), r.compileAsync(effects, ortho, pass)])
    } finally {
      r.setRenderTarget(previous)
    }
  }
  return render
}
