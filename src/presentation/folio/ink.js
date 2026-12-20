import * as T from 'three'

export const ink = {
  amount: 0,
  chapter: 0,
  selected: '',
  marked: new Set(),
  objects: null,
  notes: null,
  decal: { value: null },
  stroke: { value: new T.Vector2() },
  receiver: { value: new T.Matrix4() },
  depth: { value: null },
  size: { value: new T.Vector2() },
  near: { value: 0.01 },
}
const vertexShader = `varying vec2 uv0;
 void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`
const fragmentShader = `
 varying vec2 uv0;
 uniform sampler2D base,depth,plate,tooth;
 uniform vec2 size,stroke;
 uniform sampler2D decal;
 uniform mat4 receiver,screenToWorld;
 uniform float showInk,chapter;
 float Y(vec3 c){return dot(c,vec3(.28,.6,.12));}
 float light(vec2 p){return Y(texture2D(base,p).rgb);}
 float noise(vec2 p){return textureLod(tooth,p/512.,0.).r;}
 float paper(vec2 p){
  return noise(p*.21)*.52+noise(p*.48)*.32+noise(p*.98)*.16;
 }
 float stain(vec2 u,vec2 origin,float q){
  vec2 p=u-origin; float aspect=size.x/size.y;p.x*=aspect;
  float d=length(p);
  float maxDist=length(max(origin,1.-origin)*vec2(aspect,1.));
  vec2 n=p/max(d,.00001);
  float lobes=(noise(n*4.4)-.5)*.115+(noise(n*11.6)-.5)*.073;
  float curl=(noise(p*8.)-.5)*.16+(noise(p*18.2)-.5)*.092;
  float wick=(paper(p*243.)-.5)*.059+(paper(p*972.)-.5)*.036;
  float f=d+min(1.,d*3.1)*(lobes+curl)+wick;
  for(int i=0;i<3;i++){
   vec2 a=p*(6.+float(i)*5.6);
   vec2 j=floor(a);
   vec2 pt=fract(a)-.5-vec2(noise(j*3.),noise(j*4.2)+.01)*.62+.31;
   float seed=noise(j*7.17);
   float r=.145*seed*seed;
   f-=max(0.,1.-smoothstep(r,r+.012,length(pt)))*min(.45,d*.76)*seed;
  }
  return f-(maxDist+.49)*pow(max(.0,q),1.27)+.023;
 }
 float line(vec2 p,vec2 n,float width,float bend){
  float x=dot(n,p)+bend;
  return 1.-smoothstep(width,width+.136,abs(fract(x)-.5));
 }
 vec2 sampleAt(vec2 p){
  return vec2(light(p),1.-texture2D(depth,p).x);
 }
 void main(){
  vec2 u=uv0;
  vec3 photo=texture2D(base,u).rgb;
  vec2 px=1./size;
  vec2 xy=u*vec2(size.x/size.y,1.)*980.;
  vec3 grit=textureLod(tooth,xy/512.,0.).rgb-.5;
  float fibre=paper(xy*vec2(.11,.26))-.5;
  float grain=grit.g*.032+fibre*.094;
  vec3 soot=vec3(.124,.128,.124)+grain*.22;
  vec3 sheet=vec3(.984,.867,.744)+grain*.74;
  if(chapter>.0){
   float d=stain(u,vec2(.477,.553),chapter);
   vec3 washed=mix(soot,vec3(.276,.193,.17),smoothstep(-.067,.002,d));
   gl_FragColor=vec4(mix(washed,photo,smoothstep(-.004,.003,d)),1.);return;
  }
  float scale=clamp(size.y/980.,.83,1.94);
  vec2 U=u+px*scale*(vec2(fibre,paper(xy*.11+35.)-.5)*1.59+grit.rb*.44);
  vec2 ax=vec2(px.x,0.)*scale,ay=vec2(0.,px.y)*scale;
  vec2 m=sampleAt(U);
  vec2 l=sampleAt(U-ax),r=sampleAt(U+ax),a=sampleAt(U+ay),b=sampleAt(U-ay);
  vec2 outer=vec2(light(U+ax*3.6)+light(U-ax*3.6),light(U+ay*3.6)+light(U-ay*3.6));
  float ridge=length(vec2(l.x-r.x,a.x-b.x))*.67+max(0.,(a.x+b.x+l.x+r.x)*.25-m.x)*1.3;
  vec2 curve=abs(vec2(l.y+r.y,a.y+b.y)-m.y*2.)/max(m.y,.00005);
  float cut=smoothstep(.009,.063,max(curve.x,curve.y));
  float edge=max(cut,smoothstep(.069,.172,ridge+grain*.55));
  float ink=clamp((m.x*.54+(a.x+b.x+l.x+r.x)*.115-.052)*1.48,0.,1.);
  float value=clamp(ink+(m.x-(outer.x+outer.y)*.25)*.38+grain*.92,0.,1.);
  float wobble=.28*noise(xy*.051)+fibre*.21+grit.r*.066;
  float first=line(xy,vec2(.099,-.171),.078+wobble*.16,wobble);
  float second=line(xy,vec2(.173,.088),.047+wobble*.14,wobble*.8);
  float hatch=first*(1.-smoothstep(.20,.51,value))+.69*second*(1.-smoothstep(.115,.294,value));
  vec3 wash=mix(soot,vec3(.423,.329,.297)+grain,smoothstep(.018,.082,value));
  wash=mix(wash,vec3(.799,.606,.511)+grain,smoothstep(.126,.207,value));
  wash=mix(wash,sheet,smoothstep(.306,.54,value));
  wash=mix(wash,vec3(1.,.959,.852)+grain*.37,smoothstep(.73,.94,value));
  vec3 printColor=mix(wash,soot,max(edge,min(1.,hatch*.69)));
  vec3 mark=texture2D(plate,u).rgb;
  vec3 border=max(max(texture2D(plate,u+ax*1.35).rgb,texture2D(plate,u-ax*1.35).rgb),
                  max(texture2D(plate,u+ay*1.35).rgb,texture2D(plate,u-ay*1.35).rgb));
  float key=max(mark.g,border.g);
  float fill=max(mark.r,border.r*.226);
  vec3 vermilion=mix(vec3(.344,.082,.055),vec3(.901,.298,.166),.245+value*.52+key*.217);
  vermilion=mix(vermilion,vec3(.217,.029,.023),max(edge*.67,hatch*.54));
  vermilion+=max(.0,border.r-mark.r)*vec3(.19,.067,.031)+grain;
  float trim=smoothstep(.38,.95,mark.b);
  float wood=mix(1.,.0,trim);
  printColor=mix(printColor,vermilion,wood*fill*mix(1.,.71,step(.12,mark.b)*(1.-trim)));
  if(stroke.x>0.){
   vec4 w=screenToWorld*vec4(u*2.-1.,texture2D(depth,u).r*2.-1.,1.);
   vec3 local=(receiver*(w/w.w)).xyz;
   vec2 uv=local.xy+.5;
   vec2 text=texture2D(decal,uv).rg;
   if(all(lessThan(abs(local),vec3(.5)))){
    float x=(floor((1.-uv.y)*stroke.y)+uv.x+.013*grit.g+.011*fibre)/stroke.y;
    float visible=1.-smoothstep(stroke.x*1.13-.1,stroke.x*1.13+.03,x);
    float paperLight=.9+.109*value+.13*fibre+.073*grit.r;
    vec3 letters=vec3(1.,.957,.838)*paperLight;
    vec3 tint=printColor*mix(1.,.38,text.r);
    printColor=mix(printColor,mix(tint,letters,text.g),visible);
   }
  }
  if(showInk<.999){
   vec2 pivot=vec2(.134,.194);
   float wet=max(0.,(showInk-.17)/.83);
   float d=stain(u,pivot,wet);
   float aspect=size.x/size.y;
   if(showInk<.17){
    float travel=showInk/.17;
    vec2 tip=vec2((u.x-pivot.x)*aspect,u.y-pivot.y-.875*(1.-travel*travel));
    tip.x-=.011*sin(travel*3.14159);
    tip.y*=.7;
    float width=.019*(1.-.59*smoothstep(-.003,.042,tip.y));
    float drop=1.-smoothstep(width-.001,width+.0009,length(tip));
    float bead=1.-smoothstep(.001,.004,length(tip-vec2(-.007,.002)));
    gl_FragColor=vec4(mix(photo,soot+vec3(.6,.54,.45)*bead,drop),1.);return;
   }
   float ripple=length((u-pivot)*vec2(aspect,1.));
   float flick=1.-smoothstep(.003,.007,abs(ripple-.344*sqrt(wet)));
   printColor=mix(printColor,soot,flick*.7*(1.-smoothstep(.058,.29,wet)));
   printColor=mix(printColor,soot,smoothstep(-.147,-.016,d));
   printColor=mix(printColor,photo,smoothstep(-.003,.002,d));
  }
  gl_FragColor=vec4(printColor,1.);
 }`
function speckle() {
  const d = new Uint8Array(512 * 512 * 4)
  let s = 15834
  for (let i = 0; i < d.length; i++) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    d[i] = s >>> 24
  }
  const t = new T.DataTexture(d, 512, 512)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = t.minFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}
export function printPass(r) {
  const output = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const plate = new T.WebGLRenderTarget(1, 1)
  const masks = new T.Scene(),
    copies = []
  const uniforms = {
    stroke: ink.stroke,
    decal: ink.decal,
    receiver: ink.receiver,
    screenToWorld: { value: new T.Matrix4() },
    depth: ink.depth,
    size: ink.size,
    showInk: { value: 0 },
    chapter: { value: 0 },
    base: { value: null },
    plate: { value: plate.texture },
    tooth: { value: speckle() },
  }
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms,
  })
  function prepare() {
    for (const [key, src] of Object.entries(ink.objects)) {
      const pigment = { value: new T.Vector3() }
      const stain = key === 'F' ? src.children[0].material.map : null
      const mat = new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: { trace: { value: stain }, depth: ink.depth, size: ink.size, pigment, door: { value: key === 'D' ? 1 : 0 } },
        vertexShader:
          'varying vec2 tex;varying float y;varying vec2 jamb;void main(){tex=uv;vec3 at=(modelMatrix*vec4(position,1.)).xyz;y=at.y;jamb=at.xz-vec2(3.452,-.27);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 tex;uniform sampler2D trace;uniform vec2 size;uniform sampler2D depth;uniform vec3 pigment;varying float y;varying vec2 jamb;uniform float door;
     void main(){
      ${stain ? 'if(texture2D(trace,tex).a < .13) discard;' : ''}
      float z=texture2D(depth,gl_FragCoord.xy/size).x;
      if(gl_FragCoord.z>z+.000009)discard;
      float radius=length(jamb);
      float scrape=1.-smoothstep(.34,1.,length(vec2((y-.039)*139.,(radius-.871)*43.)));
      float handle=1.-smoothstep(.023,.049,length(vec2(y-1.083,radius-1.052)));
      float weight=door>.5?max(scrape,handle*.67):1.;
      gl_FragColor=vec4(pigment.r*weight,pigment.gb,1.);
     }`,
      })
      src.traverse((o) => {
        if (
          !o.isMesh ||
          (o.material.transparent && o.material.opacity < 0.5) ||
          (!stain && o.material.depthWrite === false)
        )
          return
        const copy = new T.Mesh(o.geometry, mat)
        copy.matrixAutoUpdate = false
        masks.add(copy)
        copies.push({ copy, o, key, pigment, src })
      })
    }
  }
  return function apply(quad, pass, ortho, base, depth, camera) {
    if (!ink.amount && !ink.chapter) return base.texture
    if (!copies.length && ink.objects) prepare()
    const { width: w, height: h } = base
    output.setSize(w, h)
    plate.setSize(w, h)
    ink.depth.value = depth
    ink.near.value = camera.near
    ink.size.value.set(w, h)
    uniforms.screenToWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    uniforms.showInk.value = ink.amount
    uniforms.chapter.value = ink.chapter
    uniforms.base.value = base.texture
    if (!ink.chapter) {
      for (const { copy, o, key, pigment, src } of copies) {
        copy.visible = src.visible && o.visible
        copy.matrix.copy(o.matrixWorld)
        pigment.value.set(
          1,
          key === ink.selected ? 1 : 0,
          ink.marked.has(key) && key !== ink.selected ? 0.32 : 0,
        )
      }
      r.setRenderTarget(plate)
      r.render(masks, camera)
    }
    quad.material = material
    r.setRenderTarget(output)
    r.render(pass, ortho)
    if (ink.notes && ink.amount > 0.56 && !ink.chapter) {
      const auto = r.autoClear
      r.autoClear = false
      r.render(ink.notes, camera)
      r.autoClear = auto
    }
    return output.texture
  }
}
