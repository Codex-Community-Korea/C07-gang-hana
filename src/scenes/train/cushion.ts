import * as T from 'three'

export function fitCushion(bench: T.Group, bag: T.Group) {
  const { surface, batch } = bench.userData.cushion as { surface: T.BufferGeometry; batch: T.BufferGeometry }
  delete bench.userData.cushion
  const pos = surface.getAttribute('position'),
    uv = surface.getAttribute('uv'),
    idx = surface.index!
  const height = bag.position.y,
    dx = bag.position.x - bench.position.x,
    dz = bag.position.z - bench.position.z
  const c = Math.cos(bag.rotation.y),
    s = Math.sin(bag.rotation.y),
    blend = T.MathUtils.smoothstep
  let centre = 0,
    min = Infinity
  const free = surface.clone(),
    release = free.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const X = pos.getX(i),
      Z = pos.getZ(i),
      u = uv.getX(i),
      v = uv.getY(i)
    const x = (X - dx) * c - (Z - dz) * s,
      z = (X - dx) * s + (Z - dz) * c
    const r = Math.hypot(x, z)
    if (r < min) {
      centre = i
      min = r
    }
    if (X > 0.14) continue
    const a = Math.abs(x) - 0.255,
      b = Math.abs(z) - 0.088
    const outside = Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - 0.02
    const taut = Math.pow(Math.max(0, Math.sin(Math.PI * u) * Math.sin(Math.PI * v)), 0.24)
    const slack =
      0.0022 * Math.sin(51 * u + Math.sin(v * 14)) * Math.sin(23 * v) +
      0.0017 * Math.cos(X * 48 + 32 * (Z - 0.015))
    const rest = 0.476 + taut * 0.039 + 0.28 * slack
    const crease = Math.exp(-(((outside - 0.044) / 0.058) ** 2))
    const around = Math.atan2(z, x)
    const strain =
      Math.sin(29 * around + 43 * r + 0.8 * Math.sin(10 * around)) + 0.48 * Math.sin(77 * around - 22 * r)
    const sag = (1 - blend(outside, -0.007, 0.106)) * Math.max(0, rest - height + 0.0003)
    const ridge = crease * (0.0022 + 0.0027 * strain) * blend(outside, 0.001, 0.03) * taut
    const shade = 0.9 - 0.27 * v ** 7 + 0.061 * Math.sin(u * 21) * Math.cos(16 * v)
    const contact = shade * (1 - 0.79 * (1 - blend(outside, -0.018, 0.054)) - 0.092 * crease)
    release.setY(i, rest)
    free.attributes.color.setXYZ(i, shade, shade, shade)
    pos.setY(i, rest - sag + ridge)
    surface.attributes.color.setXYZ(i, contact, contact, contact)
  }
  free.computeVertexNormals()
  surface.computeVertexNormals()
  const p = batch.getAttribute('position') as T.BufferAttribute
  const n = batch.getAttribute('normal') as T.BufferAttribute
  const col = batch.getAttribute('color') as T.BufferAttribute
  let local = -1
  const offsets: number[] = [],
    values: number[] = []
  for (let j = 0; j < idx.count; j++) {
    const i = idx.getX(j)
    if (Math.abs(p.getX(j) - pos.getX(i)) > 1e-5 || Math.abs(p.getZ(j) - pos.getZ(i)) > 1e-5)
      throw Error('Seat surface batch order changed')
    if (i === centre) local = j
    if (pos.getX(i) > 0.17) continue
    offsets.push(3 * j)
    values.push(release.getY(i), pos.getY(i) - release.getY(i))
    for (const k of ['color', 'normal'])
      for (let channel = 0; channel < (k === 'normal' ? 3 : 1); channel++) {
        const a = free.attributes[k].getComponent(i, channel)
        values.push(a, surface.attributes[k].getComponent(i, channel) - a)
      }
  }
  const slots = Uint32Array.from(offsets),
    data = Float32Array.from(values)
  const count = 3 * idx.count,
    depth = Math.max(0, release.getY(centre) - pos.getY(centre))
  let pressure = 1,
    rate = 0,
    previous = -1,
    shadeBefore = -1
  function deform(weight: number, shade: number) {
    if (weight === previous && shade === shadeBefore) return
    for (let a = 0, i = 0; a < slots.length; a++, i += 10) {
      const k = slots[a],
        g = data[i + 2] + shade * data[i + 3]
      p.array[k + 1] = data[i] + data[i + 1] * weight
      col.array[k] = col.array[k + 1] = col.array[k + 2] = g
      n.array[k] = data[i + 4] + data[i + 5] * weight
      n.array[k + 1] = data[i + 6] + data[i + 7] * weight
      n.array[k + 2] = data[i + 8] + data[i + 9] * weight
    }
    for (const attr of [p, n, col]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, count)
      attr.needsUpdate = true
    }
    previous = weight
    shadeBefore = shade
  }
  deform(1, 1)
  return {
    sample: () => ({ pressure, height: p.getY(local), shade: col.getX(local), depth, base: bag.position.y }),
    step(dt: number, lifted: boolean, travel: number, descending: boolean) {
      const target = lifted && (!descending || travel > 0.18) ? 0 : 1
      if (pressure === target && rate === 0 && previous === target && shadeBefore === target) return
      const freq = target ? 36 : 16,
        diff = pressure - target
      const f = rate + diff * freq,
        decay = Math.exp(-dt * freq)
      pressure = target + (diff + f * dt) * decay
      rate = (rate - f * dt * freq) * decay
      if (Math.abs(pressure - target) < 0.00015 && Math.abs(rate) < 0.006) {
        pressure = target
        rate = 0
      }
      const shade = lifted ? 1 - blend(travel, 0, 0.19) : 1
      deform(pressure, shade)
      if (!lifted) bag.position.y = height + depth * (1 - pressure)
    },
  }
}
