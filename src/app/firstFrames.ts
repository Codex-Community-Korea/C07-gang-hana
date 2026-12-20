import type * as T from 'three'
import type { film } from '../engine/render/film'
import type { memory } from '../scenes/study/memory'
import { scene, globals } from '../engine/geometry/kit'
import { afterPaint, progress, reveal, transfer } from '../presentation/boarding'

function largeMaps(root: T.Scene, extra: T.Texture[]) {
  const maps = new Set<T.Texture>(extra.filter(Boolean))
  root.traverseVisible((object: T.Mesh) => {
    if (!object.isMesh) return
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials as T.MeshStandardMaterial[]) {
      for (const map of [material.lightMap, material.map, material.normalMap, material.roughnessMap, material.bumpMap]) {
        const image = map?.image as HTMLImageElement | HTMLCanvasElement
        if (image && !map.isRenderTargetTexture && image.width * image.height >= 512 ** 2) maps.add(map)
      }
    }
  })
  return [...maps]
}

export function firstFrames(
  renderer: T.WebGLRenderer,
  render: ReturnType<typeof film>,
  recall: ReturnType<typeof memory>,
  returnMap: T.Texture,
  failed: (error: unknown) => void,
) {
  let waiting = false
  function prime(root: T.Scene, extra: T.Texture[], start: Promise<unknown>) {
    let requested = false, value = 0
    const advance = (n: number) => {
      value = n
      if (requested) progress(value)
    }
    const ready = start.then(async () => {
      const shaders = render.prepare(root === scene ? undefined : recall)
      const maps = largeMaps(root, extra)
      let i = 0
      while (i < maps.length) {
        const end = performance.now() + 5
        do renderer.initTexture(maps[i++])
        while (i < maps.length && performance.now() < end)
        advance(Math.round(65 * i / maps.length))
        if (i < maps.length) await afterPaint()
      }
      await shaders
      advance(80)
    }).catch(error => console.warn('Scene warmup failed', error))
    async function enter(args: Parameters<typeof render>) {
      waiting = true
      requested = true
      transfer(value)
      await Promise.all([ready, afterPaint()])
      render(...args)
      reveal()
      waiting = false
    }
    return { ready, enter, get requested() { return requested } }
  }
  const train = prime(scene, [globals.diffuseGI.value, globals.skyMask.value], afterPaint())
  const study = prime(recall.study, [returnMap], train.ready)
  return {
    get waiting() { return waiting },
    present(...args: Parameters<typeof render>) {
      const next = args[1] ? study : train
      if (next.requested) render(...args)
      else next.enter(args).catch(failed)
    },
  }
}
