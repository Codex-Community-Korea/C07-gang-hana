import * as T from 'three'
import { mat, mesh, plane } from '../folio/bindery'
import { paint, tex, line, rng } from '../folio/materials'

function patina() {
  const rand=rng(327)
  const c=paint(512,512,1)
  c.fillStyle='#808080'
  c.fillRect(0,0,512,512)
  for (const n of [5,13,36,92,256,512]) {
    const field=paint(n,n,1)
    const pixels=field.createImageData(n,n)
    for(let i=0;i<pixels.data.length;i+=4) {
      pixels.data[i]=rand()*255
      pixels.data[i+1]=rand()*255
      pixels.data[i+2]=128
      pixels.data[i+3]=255
    }
    field.putImageData(pixels,0,0)
    c.globalAlpha=n===512 ? .26 : .33
    c.drawImage(field.canvas,0,0,512,512)
  }
  c.globalAlpha=1
  for(let i=0;i<530;i++) {
    const x=rand()*512,y=rand()*512, a=i%3 ? rand()*.12 : rand()*6.28
    const r=4+rand()**3*90
    line(c,x,y,x+r*Math.cos(a),y+r*Math.sin(a),i%4 ? '#cbdbff8a' : '#0c3147bd',.5+rand())
  }
  const map=tex(c)
  map.colorSpace=T.NoColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

export function finishes() {
  const metals = {
    bronze: mat('#a27248', .35, .84),
    gold: mat('#e4bc81', .235, .92),
    black: mat('#241c22', .2, .26),
    enamel: mat('#1a3030', .215, .18),
    rubber: mat('#181519', .79),
    nickel: mat('#c1bdb5', .295, .93),
  }
  const surface = patina()
  for (const material of Object.values(metals)) {
    material.onBeforeCompile = shader => {
      shader.uniforms.patina={value:surface}
      shader.fragmentShader = 'uniform sampler2D patina;\n' + shader.fragmentShader.replace(
        '#include <normal_fragment_maps>', `
          #include <normal_fragment_maps>
          vec3 axis=transformNormalByInverseViewMatrix(normal,viewMatrix);
          vec3 weight=pow(abs(axis),vec3(4.));
          weight/=max(.001,dot(weight,vec3(1.)));
          vec3 p=deskPosition/253.;
          vec3 wear=texture2D(patina,p.yz).rgb*weight.x
                   +texture2D(patina,p.xz).rgb*weight.y
                   +texture2D(patina,p.xy).rgb*weight.z;
          float brass=smoothstep(.48,.8,metalnessFactor);
          float coat=1.-smoothstep(.5,.74,roughnessFactor);
          float scratch=max(0.,wear.b-.505);
          float tarnish=smoothstep(.48,.78,wear.r);
          float ridge=length(fwidth(axis))*(1.-smoothstep(.4,1.4,length(fwidth(axis))));
          roughnessFactor=clamp(roughnessFactor+.36*(wear.g-.5)+.12*tarnish+.42*scratch-.14*ridge,.13,.91);
          diffuseColor.rgb*=1.+.32*(wear.g-.5)-.22*tarnish;
          diffuseColor.rgb+=coat*mix(vec3(.13,.075,.04),vec3(.35,.28,.17),brass)*scratch;
          diffuseColor.rgb+=coat*vec3(.065,.041,.022)*ridge*smoothstep(.52,.65,wear.r);
          metalnessFactor*=1.-.16*tarnish;
          vec3 slope=vec3(wear.rg-.5,wear.b-.5);
          normal=normalize(normal+(.11+.12*brass)*slope);
        `)
    }
  }
  metals.dispose=()=>surface.dispose()
  return metals
}

export function footprint(parent, width, depth) {
  const c=paint(width+340,depth+340,1)
  for (const [blur,offset,alpha] of [[44,37,.64],[13,6,.94],[4,0,.8]]) {
    c.filter='blur('+blur+'px)'
    c.globalAlpha=alpha
    c.fillStyle='#090508'
    c.fillRect(170+offset,170+offset*.62,width,depth)
  }
  const shade = plane(parent,width+340,depth+340,new T.MeshBasicMaterial({
    map:tex(c),transparent:true,depthWrite:false,
  }),0,0,1)
  shade.castShadow=shade.receiveShadow=false
}

export function turned(parent, metal, x, y, z, profile, segments = 48) {
  const points = profile.map(([r,h]) => new T.Vector2(r,h))
  const part = mesh(parent, new T.LatheGeometry(points, segments), metal, x,y,z)
  part.rotation.x = Math.PI/2
  return part
}

export function barrel(parent, metal, x,y,z, radius, height, top = radius, segments = 32) {
  const part = mesh(parent, new T.CylinderGeometry(top, radius, height, segments), metal,x,y,z)
  part.rotation.x = Math.PI/2
  return part
}

export function tube(parent, metal, radius, points, segments = 28) {
  const path = new T.CatmullRomCurve3(points.map(v => new T.Vector3(...v)))
  return mesh(parent, new T.TubeGeometry(path, segments, radius, 8), metal)
}

export function rim(parent, metal, x,y,z, radius, thickness) {
  return mesh(parent,new T.TorusGeometry(radius,thickness,8,64),metal,x,y,z)
}
