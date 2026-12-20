import * as T from 'three'
import { wear } from '../../engine/geometry/kit'

// Radiant exitance of the six enclosing surfaces, including two diffuse reflections.
function radiosity(bounds, divide, aperture, lights) {
  const patches = []
  const [lo, hi] = bounds
  for (let axis = 0; axis < 3; axis++) {
    const a = (axis + 1) % 3, b = (axis + 2) % 3
    const du = (hi[a] - lo[a]) / divide[a], dv = (hi[b] - lo[b]) / divide[b]
    for (const side of [0, 1])
      for (let u = 0; u < divide[a]; u++)
        for (let v = 0; v < divide[b]; v++) {
          const p = [...lo], n = [0, 0, 0]
          p[axis] = bounds[side][axis]
          p[a] += du * (u + 0.5)
          p[b] += dv * (v + 0.5)
          n[axis] = 1 - 2 * side
          const emission = aperture(axis, side, p)
          const albedo = axis === 1 ? (side ? [0.57, 0.48, 0.38] : [0.23, 0.065, 0.046]) : [0.27, 0.146, 0.083]
          const base = emission || [0, 0, 0]
          if (!emission) for (const { position, intensity, color, distance } of lights) {
            const dx = position.x - p[0], dy = position.y - p[1], dz = position.z - p[2]
            const r2 = dx * dx + dy * dy + dz * dz
            const cos = Math.max(0, dx * n[0] + dy * n[1] + dz * n[2]) / Math.sqrt(r2)
            const decay = Math.max(0, 1 - (r2 / (distance * distance)) ** 2)
            const flux = intensity * cos * decay * decay / Math.max(0.12, r2)
            base[0] += flux * color.r * albedo[0]
            base[1] += flux * color.g * albedo[1]
            base[2] += flux * color.b * albedo[2]
          }
          patches.push({ p, n, base, albedo, area: du * dv / Math.PI, light: base, emission })
        }
  }
  for (let bounce = 0; bounce < 2; bounce++) {
    const next = patches.map(({ p, n, base, albedo, emission }) => {
      if (emission) return base
      let r = 0, g = 0, b = 0
      for (const source of patches) {
        const dx = source.p[0] - p[0], dy = source.p[1] - p[1], dz = source.p[2] - p[2]
        const r2 = dx * dx + dy * dy + dz * dz
        const facing = dx * n[0] + dy * n[1] + dz * n[2]
        const back = -dx * source.n[0] - dy * source.n[1] - dz * source.n[2]
        if (facing <= 0 || back <= 0) continue
        const weight = source.area * facing * back / (r2 * (r2 + source.area))
        r += weight * source.light[0]
        g += weight * source.light[1]
        b += weight * source.light[2]
      }
      return [base[0] + r * albedo[0], base[1] + g * albedo[1], base[2] + b * albedo[2]]
    })
    patches.forEach((patch, i) => (patch.light = next[i]))
  }
  return patches
}

function probeGrid(bounds, divide, sources) {
  const [w, h, d] = divide
  const [lo, hi] = bounds
  const pixels = new Uint8Array(w * h * d * 6 * 4)
  const energy = new Float32Array(18)
  for (let k = 0; k < d; k++)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const x = lo[0] + (hi[0] - lo[0]) * (i + 0.5) / w
        const y = lo[1] + (hi[1] - lo[1]) * (j + 0.5) / h
        const z = lo[2] + (hi[2] - lo[2]) * (k + 0.5) / d
        energy.fill(0)
        for (const { p, n, area, light } of sources) {
          const dx = p[0] - x, dy = p[1] - y, dz = p[2] - z
          const r2 = dx * dx + dy * dy + dz * dz
          const back = -(dx * n[0] + dy * n[1] + dz * n[2])
          if (back <= 0) continue
          const solid = area * back / (r2 * (r2 + area))
          for (let c = 0; c < 3; c++) {
            const flux = solid * light[c]
            energy[(dx < 0 ? 0 : 3) + c] += flux * Math.abs(dx)
            energy[(dy < 0 ? 6 : 9) + c] += flux * Math.abs(dy)
            energy[(dz < 0 ? 12 : 15) + c] += flux * Math.abs(dz)
          }
        }
        for (let lobe = 0; lobe < 6; lobe++) {
          const offset = 4 * (i + w * (lobe + 6 * (j + k * h)))
          for (let c = 0; c < 3; c++)
            pixels[offset + c] = Math.min(255, Math.round(90 * Math.sqrt(energy[3 * lobe + c])))
        }
      }
  const map = new T.Data3DTexture(pixels, w * 6, h, d)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function bounceLight(room, parts, bounds, divide, aperture) {
  const sources = radiosity(bounds, divide, aperture, room.scene.children.filter((o) => o.isPointLight))
  illuminate(room, parts, bounds, divide, sources)
}

export function gardenLight(room, world, sources, sun, sky) {
  const cosine = sun.position.clone().sub(sun.target.position).normalize().y
  const light = sky.color.clone().multiplyScalar(sky.intensity)
    .add(sun.color.clone().multiplyScalar(cosine * sun.intensity))
  for (let z = -33; z < 2; z += 2)
    for (let x = -24; x <= 24; x += 2) {
      const ground = Math.abs(x) <= 3 || z > -6 ? [0.19, 0.13, 0.09] : [0.074, 0.095, 0.05]
      sources.push({
        p: [x, 0, z], n: [0, 1, 0], area: 4 / Math.PI,
        light: [light.r * ground[0], light.g * ground[1], light.b * ground[2]],
      })
    }
  illuminate(room, [world], [[-20, 0, -36], [20, 14, -2]], [23, 11, 21], sources, world.position)
}

function illuminate(room, parts, bounds, divide, sources, offset) {
  const probes = probeGrid(bounds, divide, sources)
  const uniforms = {
    indirect: { value: probes },
    origin: { value: offset || new T.Vector3() },
    abrasion: { value: wear },
    lower: { value: new T.Vector3(...bounds[0]) },
    upper: { value: new T.Vector3(...bounds[1]) },
  }
  const surfaces = new Set()
  for (const root of parts) root.traverse((o) => {
    if (offset ? !(o.material?.isMeshPhongMaterial || o.material?.isMeshLambertMaterial)
      : !o.material?.isMeshStandardMaterial) return
    surfaces.add(o.material)
  })
  for (const material of surfaces) {
    material.customProgramCacheKey = () => offset ? 'garden-light' : 'compartment-light'
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms)
      s.vertexShader = 'uniform vec3 origin; varying vec3 roomPos;\n' + s.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\nroomPos=(modelMatrix*vec4(transformed,1.)).xyz-origin;',
      )
      s.fragmentShader = `
        varying vec3 roomPos;
        uniform highp sampler3D indirect;
        uniform sampler2D abrasion;
        uniform vec3 lower,upper;
        vec3 readLight(vec3 coord, float axis){
          vec3 p = vec3((coord.x + axis) / 6., coord.yz);
          vec3 flux = texture(indirect,p).rgb;
          return flux*flux*8.;
        }
      ` + s.fragmentShader.replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        vec3 grain = texture2D(abrasion, roomPos.xz*1.86 + roomPos.zy*.67 + roomPos.xy*.87).rgb - .5;
        float patina = texture2D(abrasion, roomPos.zy*.38 + roomPos.xy*.56).r-.5;
        diffuseColor.rgb *= clamp(1.+.46*grain.r+.76*patina,.73,1.31);
        roughnessFactor = clamp(roughnessFactor+.48*grain.g+.29*patina,.14,1.);
      `).replace('#include <lights_fragment_maps>', `
        #include <lights_fragment_maps>
        vec3 nw = inverseTransformDirection(normal,viewMatrix);
        vec3 uvw = (roomPos-lower)/(upper-lower);
        vec3 edge = .5/vec3(textureSize(indirect,0))*vec3(6.,1.,1.);
        uvw=clamp(uvw,edge,1.-edge);
        vec3 side=step(vec3(0.),nw);
        vec3 ambient = nw.x*nw.x*readLight(uvw,side.x)
                     + nw.y*nw.y*readLight(uvw,side.y+2.)
                     + nw.z*nw.z*readLight(uvw,side.z+4.);
        ${offset ? `
        float occlusion = .56 + .44*smoothstep(-.1,1.5,roomPos.y);
        float mottling = texture2D(abrasion, roomPos.xy*.125+roomPos.zy*.17+roomPos.xz*.12).r - .5;
        irradiance = (irradiance * occlusion + ambient) * (1.+mottling*.68);
        ` : `
        vec3 margin=max(vec3(0.),min(roomPos-lower,upper-roomPos));
        float ao=1.-.39*min(1.,dot(exp(-margin*12.),1.-abs(nw)));
        irradiance = (irradiance*.2+ambient)*ao;
        iblIrradiance *= .18*ao;
        vec3 dir=reflect(normalize(roomPos-cameraPosition),nw);
        vec3 high=step(vec3(0.),dir);
        vec3 hit=(mix(lower,upper,high)-roomPos)/(dir+vec3(.00001));
        float distanceToWall=max(0.,min(hit.x,min(hit.y,hit.z)));
        vec3 mirror=clamp((roomPos+distanceToWall*dir-lower)/(upper-lower),edge,1.-edge);
        float lobe = hit.x<=min(hit.y,hit.z) ? high.x : (hit.y<hit.z ? high.y+2. : high.z+4.);
        float nextWall=min(max(hit.x,hit.y),min(max(hit.z,hit.x),max(hit.z,hit.y)));
        float edgeFade=smoothstep(0.,.36,nextWall-distanceToWall)*smoothstep(0.,.12,distanceToWall);
        radiance = (radiance*.78+readLight(mirror,lobe)*.34*(1.-roughnessFactor)*edgeFade)*ao;
        `}
      `)
    }
  }
  const dispose = room.dispose
  room.dispose = () => {
    probes.dispose()
    dispose()
  }
}

// Clone only the materials. Cabin fittings otherwise share their shaders and lifetime with the train.
export function ownFittings() {
  const copies = new Map()
  return (root) => root.traverse((o) => {
    if (!o.material) return
    const original = o.material
    if (!copies.has(original)) {
      const m = original.clone()
      if (m.map?.isCanvasTexture) m.map = m.map.clone()
      copies.set(original, m)
    }
    o.material = copies.get(original)
  })
}
