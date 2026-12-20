import * as T from 'three'

export function steam(parent: T.Group) {
  const time = { value: 0 }
  const geometry = new T.PlaneGeometry(0.052, 0.107, 1, 36)
  for (let i = 0; i < 3; i++) {
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      uniforms: { clock: time, start: { value: i * 2.11 } },
      vertexShader: `
 uniform float clock,start;
 varying vec2 v;
 varying float sideView;
 void main(){
 v=uv;
 float h=uv.y;
 vec3 lateral=normalize(vec3(modelViewMatrix[0].x,.00001,modelViewMatrix[2].x));
 vec3 axis=normalize(vec3(modelViewMatrix[0].z,modelViewMatrix[1].z,modelViewMatrix[2].z));
 sideView=1.-smoothstep(.55,1.,abs(axis.y));
 float t=clock*2.5-4.*h+start;
 vec3 drift=vec3(.021*cos(start),.001,.018*sin(start));
 drift.x+=.009*h*sin(t+4.*h)+.016*h*sin(t+1.);
 drift.z+=.01*h*cos(2.*t)+.012*h*h;
 vec3 point=lateral*position.x*(.64+.59*h)+vec3(0.,h*.107,0.)+drift;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
 }`,
      fragmentShader: `
 varying vec2 v;
 varying float sideView;
 uniform float clock,start;
 void main(){
 float y=v.y,t=clock*1.63-y*7.43+start;
 float centre=.5+.064*sin(2.44*t)+.057*y*cos(3.32*t);
 float x=(v.x-centre)/(.095+.045*sin(1.5*t)+y*.122);
 float w=exp(-x*x)*smoothstep(.025,.18,y)*(1.-smoothstep(.32,.94,y));
 float plume=(.72+.28*sin(2.*t+start+sin(t)))*.059;
 float cooling=.26+.74*exp(-.013*clock);
 gl_FragColor=vec4(.998,.937,.826,w*sideView*plume*cooling);
 }`,
    })
    const fog = new T.Mesh(geometry, m)
    fog.renderOrder = 9 + i
    fog.raycast = () => {}
    parent.add(fog)
  }
  return (t: number) => {
    time.value = t
  }
}
