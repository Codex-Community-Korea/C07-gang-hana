import { events } from '../cases/blake/motion.js'

const cues = {
  K: ['strike', 'withdraw'],
  G: ['impact', 'contact'],
  D: ['open', 'contact'],
  F: ['stain', 'impact', 'contact'],
}

export function studySound(snd) {
  const played = new Map()
  function play(action, reverse = false, pan = 0, quiet = false) {
    if (snd.muted || !snd.ctx) return
    const now = snd.now
    if (now - (played.get(action) ?? -Infinity) < 0.28) return
    played.set(action, now)
    const level = (quiet ? 0.56 : 1) * (reverse ? 0.77 : 1)
    const brush = (a, b, duration, gain, at = 0) =>
      snd.note(reverse ? b : a, duration, gain * level, at, pan, 'noise', reverse ? a : b, true)
    const ring = (hz, duration, gain, at = 0) =>
      snd.note(hz, duration, gain * level, at, pan, 'sine', hz * 0.994, reverse)
    switch (action) {
      case 'G':
      case 'portrait':
      case 'impact':
        if (action === 'impact') {
          snd.note(208, 0.119, 0.044 * level, 0, pan, 'sine', 96, reverse)
          brush(1022, 382, 0.12, 0.088)
        }
        ring(1931, 0.169, 0.013)
        ring(3298, 0.102, 0.006, 0.009)
        brush(4080, 1571, 0.061, 0.038, 0.028)
        break
      case 'K':
      case 'caddy':
        brush(1280, 420, 0.16, 0.072)
        ring(action === 'K' ? 1097 : 722, 0.221, 0.013, 0.021)
        ring(2536, 0.119, 0.006, 0.023)
        break
      case 'strike':
        brush(1737, 399, 0.166, 0.097)
        snd.note(reverse ? 66 : 146, 0.21, 0.068 * level, 0.017, pan, 'sine', reverse ? 146 : 66, reverse)
        break
      case 'withdraw':
        brush(378, 1750, 0.215, 0.083)
        brush(2130, 3670, 0.115, 0.021, 0.062)
        ring(1097, 0.199, 0.009, 0.094)
        break
      case 'stain':
        brush(2780, 843, 0.052, 0.047)
        ring(1931, 0.067, 0.004)
        break
      case 'open':
        brush(958, 319, 0.094, 0.101)
        brush(345, 164, 0.38, 0.146)
        snd.note(reverse ? 205 : 262, 0.34, 0.012 * level, 0.022, pan, 'triangle', reverse ? 262 : 205, true)
        break
      case 'contact':
        ring(1437, 0.15, 0.014)
        ring(1931, 0.097, 0.01, 0.008)
        brush(2504, 765, 0.223, 0.062, 0.012)
        break
      case 'latch':
        brush(1313, 371, 0.081, 0.132)
        snd.note(114, 0.205, 0.057, 0, pan, 'sine', 64)
        ring(921, 0.1, 0.01, 0.029)
        break
      case 'step':
        brush(524, 190, 0.163, 0.081)
        snd.note(103, 0.17, 0.038, 0, pan, 'sine', 52)
        break
    }
  }
  function scrub(id, from, to, fast) {
    if (to === from) return
    const reverse = to < from
    for (const cue of cues[id]) {
      const at = events[cue]
      if (reverse ? from > at && to <= at : from < at && to >= at)
        play(cue, reverse, 0, fast)
    }
  }
  return { play, scrub }
}
