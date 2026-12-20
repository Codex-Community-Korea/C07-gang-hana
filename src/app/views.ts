import type { PerspectiveCamera, Vector3Tuple } from 'three'
type Shot = { position: Vector3Tuple; target: Vector3Tuple; fov: number }
export const cameras: Record<string, Shot> = {
  hero: { position: [-0.191, 1.166, 1.329], target: [0.62, 0.785, -1.7], fov: 66 },
  table: { position: [0.18, 1.29, 1.032], target: [0.6, 0.853, 0.4], fov: 58 },
  watch: { position: [0.323, 0.941, 0.581], target: [0.262, 0.793, 0.471], fov: 39 },
  bag: { position: [-0.081, 0.876, -0.51], target: [-0.36, 0.68, -1.28], fov: 40 },
  corridor: { position: [0.11, 1.46, -0.158], target: [-1.2, 1.27, -0.63], fov: 61 },
  motion: { position: [0.018, 1.19, 0.684], target: [1.2, 1.29, -0.15], fov: 58 },
}

export function configureLens(camera: PerspectiveCamera) {
  return function setView({ position, target, fov }: Shot) {
    camera.position.fromArray(position)
    camera.lookAt(...target)
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
}

export function registerShots(
  place: (shot: Shot) => void,
  enter: () => void,
  setTimeScale: (rate: number) => void,
) {
  const names = Object.keys(cameras)
  const setCamera = (name: string) => {
    if (!names.includes(name)) return
    enter()
    place(cameras[name])
  }
  const ready = new Promise<number>((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  Object.assign(window, { __worldTaste: { cameras: names, setCamera, setTimeScale, ready } })
  const initial = new URLSearchParams(location.search).get('cam')
  if (initial) setCamera(initial)
}
