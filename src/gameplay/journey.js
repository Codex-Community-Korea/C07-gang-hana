import { MathUtils } from 'three'
import { legend, pointLabel } from '../presentation/commands'
import { corridor } from '../scenes/journey/corridor'
import { hall } from '../scenes/station/hall'
import { room } from '../engine/geometry/kit'
import { carriage } from '../scenes/journey/carriage'
import { manor, prepareManor } from '../scenes/journey/manor'
import { prepareStation } from '../scenes/station/platform'

const { smoothstep } = MathUtils
export function prepareCorridor() {
  const ready = corridor(hall)
  const restore = ready.outside(room)
  return () => {
    restore()
    return ready
  }
}

export function journey(ctx, modal, enterCorridor) {
  const { snd, keys, narrator } = ctx
  const sound = (id) => snd.sound(id)
  const hint = legend([['recall', 'H', '단서 떠올리기']])
  modal.innerHTML =
    `<section id="journey"><h1><small>PROLOGUE</small>Vestige</h1><i></i><div class="callout"></div><p role="status"></p><b></b><div class="epilogue" role="status" hidden><div><small>END OF THE</small>Prologue</div></div><footer class="controls" hidden>${hint}</footer></section>`
  const [title, sight, hit, subtitle, fade, epilogue, controls] = modal.firstElementChild.children
  let stage = 'corridor',
    elapsed = 0,
    sceneTime = 0,
    walking = false,
    ending = -1,
    voice = 0,
    speechTime = 0,
    scene = enterCorridor ? enterCorridor() : corridor(hall)
  const platform = prepareStation()
  function enter(next, create) {
    scene.dispose()
    scene = create()
    elapsed = 0
    sceneTime = 0
    stage = next
    walking = false
    voice = 0
    say('')
  }
  function say(text, seconds = 4, cue) {
    if (cue && !snd.muted) narrator.say(cue)
    if (!text && stage === 'manor' && narrator.active >= 79) narrator.stop()
    speechTime = seconds
    subtitle.textContent = text
  }
  function target(x, y) {
    const aimed = scene.target?.(x, y)
    if (stage === 'corridor') return aimed ? '승강장' : ''
    if (stage === 'platform') return aimed ? '마부' : ''
    return typeof aimed === 'string' ? aimed : ''
  }
  function aim() {
    return (ctx.freeLook() && scene.pointer) || ctx.aim()
  }
  function act(x, y) {
    if (x === undefined) {
      ;[x, y] = aim()
      if (!ctx.freeLook() && !target(x, y)) [x, y] = [innerWidth / 2, innerHeight / 2]
    }
    if (!target(x, y)) return
    if (stage === 'corridor') {
      scene.leave()
      sound('vestibule')
    } else if (stage === 'platform') {
      scene.greet()
      stage = 'greeting'
      elapsed = 0
      walking = false
      keys.clear()
    } else scene.act?.(x, y)
  }
  function step(dt, visible) {
    modal.hidden = !visible
    if (!visible) return
    elapsed += dt
    sceneTime += dt
    speechTime -= dt
    if (speechTime <= 0 && subtitle.textContent && (narrator.active !== 80 || speechTime < -4)) say('')
    walking = !!scene.step(sceneTime, dt, keys)
    if (controls.hidden === !!scene.canHint) controls.hidden = !scene.canHint
    if (scene.atEpilogue && !subtitle.textContent && ending < 0) {
      ending = 0
      epilogue.hidden = false
    }
    if (!epilogue.hidden) {
      if (!scene.atEpilogue || ending > 5.8) epilogue.hidden = true
      else {
        if (ending < 0.48 && ending + dt >= 0.48) {
          epilogue.classList.add('struck')
          sound('prologueEnd')
        }
        ending += dt
      }
    }
    let cover = 0
    if (stage === 'corridor') {
      cover = Math.max(1 - smoothstep(elapsed, 0, 0.54), smoothstep(scene.exit, 0.88, 1.41))
      platform.advance()
      if (scene.exit > 1.48) enter('platform', platform.take)
    } else if (stage === 'platform') {
      cover = 1 - smoothstep(elapsed, 0, 0.38)
    } else if (stage === 'greeting') {
      if (!voice && elapsed > 0.52) {
        voice = 1
        say('호손 탐정님이시죠? 저택으로 모시겠습니다.', 3.1)
        if (!snd.muted) narrator.say(18)
      }
      if (voice === 1 && elapsed > 3.6) {
        voice = 2
        say('아가씨께서 아버님의 유품을 직접 보여 드리고 싶어 하십니다.', 3.86)
      }
      cover = smoothstep(elapsed, 7.26, 8.11)
      if (elapsed > 8.16) {
        enter('carriage', carriage)
        prepareManor()
      }
    } else if (stage === 'carriage') {
      cover = 1 - smoothstep(elapsed, 0, 0.94)
      cover = Math.max(cover, smoothstep(elapsed, 10.55, 11.52))
      if (elapsed > 11.6) {
        keys.clear()
        enter('manor', () => manor({ sound, say }))
      }
    } else if (stage === 'manor') {
      cover = 1 - smoothstep(elapsed, 0, 0.85)
    }
    fade.style.opacity = String(cover)
    const amount = stage === 'platform' ? smoothstep(elapsed, 0.84, 1.78) * (1 - smoothstep(elapsed, 2.72, 4.6)) : 0
    title.style.opacity = String(amount)
    title.style.scale = String(0.97 + 0.05 * smoothstep(elapsed, 0.84, 4.6))
    const [x, y] = aim()
    if (ctx.freeLook()) {
      sight.style.left = x + 'px'
      sight.style.top = y + 'px'
    }
    const label = target(x, y)
    pointLabel(hit, epilogue.hidden ? label : '', x, y)
    sight.hidden = !epilogue.hidden || !ctx.freeLook() || amount > 0.2 || stage === 'greeting' || stage === 'carriage'
    ctx.cursor(label)
  }
  return {
    step,
    act,
    key(k) {
      if (k === 'KeyP') return false
      if (k === 'KeyM') ctx.audio()
      if (k === 'KeyH' && scene.canHint) scene.hint()
      if (k === 'KeyE' || k === 'Enter') act()
      if (k === 'Escape') scene.back?.()
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(k)) keys.add(k)
      return true
    },
    get elapsed() {
      return elapsed
    },
    get scene() {
      return scene
    },
    get stage() {
      return stage
    },
    get walking() {
      return walking
    },
  }
}
