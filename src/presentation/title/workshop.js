import * as T from 'three'
import { mat, mesh } from '../folio/bindery'

export function finishes() {
  return {
    bronze: mat('#896347', .39, .83),
    gold: mat('#dbb47a', .27, .86),
    black: mat('#19191d', .27, .43),
    enamel: mat('#1d292b', .23, .33),
    rubber: mat('#100e12', .78),
    nickel: mat('#ada9a1', .32, .82),
  }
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
