import * as T from 'three'

export function windowAir(scene:T.Scene,source:T.Vector3,center:T.Vector3,width:number,height:number){
  const axis=source.clone().normalize()
  const plane=new T.PlaneGeometry(width,height,1,1)
  const layers=new T.InstancedMesh(plane,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 aperture;
      varying float distanceFromGlass;
      void main(){
        aperture=uv;
        distanceFromGlass=float(gl_InstanceID)/40.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 aperture;
      varying float distanceFromGlass;
      void main(){
        vec2 edge=1.-abs(2.*aperture-1.);
        float falloff=smoothstep(0.,.32,min(edge.x,edge.y));
        float soft=falloff*(1.-smoothstep(.05,1.,distanceFromGlass));
        gl_FragColor=vec4(1.,.86,.68,soft*.0085);
      }`
  }),40)
  for(let j=0;j<40;j++){
    const point=center.clone().addScaledVector(axis,-(j+.5)*.071)
    const transform=new T.Matrix4().makeRotationY(Math.PI/2).setPosition(point)
    layers.setMatrixAt(j,transform)
  }
  layers.renderOrder=2
  scene.add(layers)
}
