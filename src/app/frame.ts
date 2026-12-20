import * as T from 'three'
import { room, globals, PI } from '../engine/geometry/kit'
import { drapes } from '../scenes/train/cabin'
import type { route } from '../scenes/train/route'
import type { film } from '../engine/render/film'
import type { play, World } from './play'

export function frameLoop(
  renderer: T.WebGLRenderer,
  camera: T.PerspectiveCamera,
  world: World,
  game: ReturnType<typeof play>,
  travel: ReturnType<typeof route>,
  render: (...args: Parameters<ReturnType<typeof film>>) => void,
) {
  const { study: recall } = world
  return (dt: number, t: number) => {
    const d = travel(dt, t, undefined, game.rolling)
    world.second.rotation.z = (-Math.floor(t) * PI) / 30
    world.vapour(t)
    const impact = Math.exp(-T.MathUtils.euclideanModulo(d, 12.6) * 0.63)
    world.liquid.rotation.z = (0.011 + 0.028 * impact) * Math.sin(t * 7.5)
    world.liquid.rotation.x = (0.009 + 0.031 * impact) * Math.sin(t * 5.78)
    world.chain.rotation.z = 0.031 * Math.sin(t * 4.4)
    drapes.forEach((m, i) => {
      m.rotation.z = 0.0027 * Math.sin(t * 2.4 + i)
    })
    const blur = game.update(dt, t, d)
    if (game.platform) {
      renderer.setRenderTarget(null)
      renderer.render(game.platform.scene, game.platform.camera)
      return
    }
    globals.cupOnTable.value = world.tea.parent === room ? 1 : 0
    if (game.inStudy) {
      recall.update(camera.aspect, game.recallTime)
      render(0, recall, game.dissolve)
    } else render(blur)
  }
}
