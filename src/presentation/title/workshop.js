import * as T from 'three'
import { mat, mesh, plane } from '../folio/bindery'
import { paint, tex } from '../folio/materials'

export function finishes() {
  const metals = {
    bronze: mat('#896347', .39, .83),
    gold: mat('#dbb47a', .27, .86),
    black: mat('#19191d', .27, .43),
    enamel: mat('#1d292b', .23, .33),
    rubber: mat('#100e12', .78),
    nickel: mat('#ada9a1', .32, .82),
  }
  for (const material of Object.values(metals)) {
    material.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec3 metalPoint;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nmetalPoint = (modelMatrix*vec4(transformed,1.)).xyz;')
      shader.fragmentShader = 'varying vec3 metalPoint;\n' + shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>', `
          #include <roughnessmap_fragment>
          float groove=dot(metalPoint,vec3(.13,.23,4.53));
          float brushed=sin(groove)*(1.-smoothstep(1.,3.,fwidth(groove)));
          vec3 h=fract(metalPoint*.286);
          h+=dot(h,h.yzx+31.3);
          float grit=fract((h.x+h.y)*h.z);
          roughnessFactor=clamp(roughnessFactor+.09*(grit-.3)+.04*brushed,.14,1.);
          diffuseColor.rgb*=.84+.16*grit;
        `).replace('#include <opaque_fragment>',`
          float falloff=smoothstep(400.,1310.,length(metalPoint.xy));
          float bounce=smoothstep(-75.,130.,metalPoint.z);
          outgoingLight*=mix(vec3(1.),vec3(.55,.61,.72),falloff)*(.53+.47*bounce);
          outgoingLight+=vec3(.011,.006,.003)*(1.-falloff)*bounce;
          #include <opaque_fragment>
        `)
    }
  }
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
