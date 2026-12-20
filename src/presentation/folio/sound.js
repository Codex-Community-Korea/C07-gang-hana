import { answers } from '../../cases/blake/dialogue.js'
import { voiceUrl } from '../voice'
import { rng } from './materials'
export function folioAudio(muted, changed, narrator) {
  let context,
    voice = null,
    noise
  function foley(type) {
    if (muted || !window.AudioContext || !navigator.userActivation?.hasBeenActive) return
    try {
      const ctx = (context ??= new AudioContext())
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        let f = noise.getChannelData(0),
          rand = rng(212)
        for (let i = 0; i < f.length; i++) f[i] = rand() * 2 - 1
      }
      const t = ctx.currentTime
      function tap(start, length, peak, f0, f1, filter = 'bandpass', q = 0.68, tone = false) {
        const g = ctx.createGain(),
          e = g.gain,
          a = t + start
        const src = tone ? ctx.createOscillator() : ctx.createBufferSource()
        if (!tone) src.buffer = noise
        const fl = ctx.createBiquadFilter()
        fl.type = filter
        fl.Q.value = q
        const freq = tone ? src.frequency : fl.frequency
        freq.setValueAtTime(f0, a)
        freq.exponentialRampToValueAtTime(f1, a + length)
        e.setValueAtTime(0.0001, a)
        e.linearRampToValueAtTime(peak, a + length * (length > 0.25 ? 0.38 : 0.085))
        e.exponentialRampToValueAtTime(0.0001, a + length)
        if (tone) src.connect(g)
        else src.connect(fl).connect(g)
        g.connect(ctx.destination)
        if (tone) src.start(a)
        else src.start(a, (f0 * 0.037 + t * 0.23) % Math.max(0.02, 0.98 - length))
        src.stop(a + length + 0.02)
      }
      if (type === 'tick') {
        tap(0.002, 0.034, 0.028, 1686, 740, 'bandpass', 3, true)
        tap(0, 0.044, 0.076, 2108, 470)
        tap(0.018, 0.028, 0.052, 4911, 1260)
      } else if (type.startsWith('leaf')) {
        const n = +type.slice(4)
        const amp = 0.022 + 0.013 * Math.sin(n * 3.4) ** 2
        tap(0, 0.122 + (n % 3) * 0.021, amp, 3390 + 630 * Math.sin(n * 1.54), 700 + n * 27)
        tap(0.023, 0.073, 0.023, 1138 + n * 46, 335)
      } else if (type === 'open') {
        tap(0.004, 0.43, 0.133, 547, 188)
        tap(0.06, 0.38, 0.047, 2131, 470)
        tap(0.59, 0.136, 0.176, 305, 107, 'lowpass')
      } else if (type === 'land') {
        tap(0.01, 0.19, 0.128, 680, 174, 'bandpass')
        tap(0.02, 0.163, 0.032, 152, 74, 'lowpass', 1, true)
      } else if (type === 'cover' || type === 'turn') {
        const slow = type === 'cover'
        tap(0, 0.4, 0.118, 670, 149)
        tap(0.07, 0.42, 0.062, 2900, 900)
        for (let i = 0; i < 4; i++) tap(0.022 * i + 0.05, 0.112, 0.046, 2400 - 300 * i, 981)
        tap(slow ? 0.68 : 0.32, 0.24, 0.25, 150, 68, 'lowpass')
        tap(slow ? 0.68 : 0.32, 0.15, 0.039, 105, 57, 'lowpass', 1, true)
      } else if (type === 'write') {
        for (let i = 0; i < 4; i++) tap(0.064 * i, 0.072, 0.04, 3500, 1100)
      } else if (type === 'pin') {
        tap(0, 0.062, 0.115, 1923, 376)
        tap(0.007, 0.11, 0.075, 582, 227, 'bandpass', 2, true)
        tap(0.004, 0.091, 0.007, 1844, 1612, 'bandpass', 2, true)
      } else if (type === 'snap') {
        tap(0, 0.19, 0.027, 171, 66, 'bandpass', 1, true)
        tap(0.012, 0.072, 0.064, 2400, 1240)
      } else tap(0, 0.163, 0.036, 1821, 630)
    } catch {}
  }
  function stop() {
    narrator?.stop()
    if (!voice) return
    voice.pause()
    voice = null
    changed(false)
  }
  function play(id) {
    narrator?.stop()
    if (voice) {
      stop()
      return
    }
    if (muted) return
    const track = (voice = new Audio(voiceUrl(answers[id.length === 1 ? id + '1' : id])))
    track.volume = 0.68
    track.onended = () => {
      if (track === voice) stop()
    }
    track.play().catch(() => {
      if (track === voice) stop()
    })
    changed(true)
  }
  return {
    foley,
    play,
    stop,
    think(cue) {
      stop()
      if (!muted && cue) narrator?.say(cue, 280, true)
    },
    mute(v) {
      muted = v
      if (v) stop()
    },
    dispose() {
      stop()
      context?.close().catch(() => {})
    },
  }
}
