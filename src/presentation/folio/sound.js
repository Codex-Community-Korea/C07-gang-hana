import { answers, thoughts } from '../../cases/blake/dialogue.js'
import { voiceUrl } from '../voice'
import { rng } from './materials'
export function folioAudio(muted, changed, narrator) {
  let context,
    voice = null,
    noise,
    output,
    speaking = false,
    last = '',
    lastTime = -1,
    leafTime = -1,
    closed = false
  function speech(active) {
    speaking = active
    if (!output) return
    const t = context.currentTime
    output.gain.cancelScheduledValues(t)
    output.gain.setTargetAtTime(active ? 0.32 : 1, t, active ? 0.009 : 0.09)
  }
  function foley(type) {
    if (closed || muted || (type === 'tick' && speaking)) return
    if (!window.AudioContext || !navigator.userActivation?.hasBeenActive) return
    try {
      const ctx = (context ??= new AudioContext())
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      if (!output) {
        output = ctx.createGain()
        output.gain.value = speaking ? 0.32 : 1
        output.connect(ctx.destination)
      }
      const t = ctx.currentTime
      if (type.startsWith('leaf')) {
        if (t - leafTime < 0.043) return
        leafTime = t
      } else {
        if (type === last && t - lastTime < (type === 'tick' ? 0.103 : 0.056)) return
        last = type
        lastTime = t
      }
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        let f = noise.getChannelData(0),
          rand = rng(212)
        for (let i = 0; i < f.length; i++) f[i] = rand() * 2 - 1
      }
      function tap(start, length, peak, f0, f1, filter = 'bandpass', q = 0.68, tone = false) {
        const g = ctx.createGain(),
          e = g.gain,
          a = t + start
        const src = tone ? ctx.createOscillator() : ctx.createBufferSource()
        if (!tone) src.buffer = noise
        const fl = tone ? null : ctx.createBiquadFilter()
        if (fl) {
          fl.type = filter
          fl.Q.value = q
        }
        const freq = tone ? src.frequency : fl.frequency
        freq.setValueAtTime(f0, a)
        freq.exponentialRampToValueAtTime(f1, a + length)
        e.setValueAtTime(0.0001, a)
        e.linearRampToValueAtTime(peak, a + length * (length > 0.25 ? 0.38 : 0.085))
        e.exponentialRampToValueAtTime(0.0001, a + length)
        if (tone) src.connect(g)
        else src.connect(fl).connect(g)
        g.connect(output)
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
      } else if (type === 'land') {
        tap(0.01, 0.19, 0.128, 680, 174, 'bandpass')
        tap(0.02, 0.163, 0.032, 152, 74, 'lowpass', 1, true)
      } else if (type === 'cover' || type === 'turn') {
        const cover = type === 'cover'
        tap(0, 0.28, 0.088, 670, 149)
        tap(0.039, 0.24, 0.043, 2850, 900)
        tap(0.093, 0.121, 0.038, 1902, 521)
        if (cover) {
          tap(0.247, 0.129, 0.219, 285, 91, 'lowpass')
          tap(0.248, 0.127, 0.031, 117, 61, 'lowpass', 1, true)
        }
      } else if (type === 'seal') {
        tap(0, 0.065, 0.049, 1730, 631)
        tap(0.051, 0.171, 0.196, 712, 131, 'lowpass')
        tap(0.052, 0.158, 0.063, 177, 79, 'lowpass', 1, true)
        tap(0.059, 0.081, 0.061, 3017, 1032)
        tap(0.233, 0.118, 0.036, 769, 1989)
      } else if (type === 'lift') {
        tap(0, 0.086, 0.039, 742, 2652)
        tap(0.024, 0.126, 0.052, 1322, 472)
      } else if (type === 'place') {
        tap(0, 0.099, 0.064, 2382, 853)
        tap(0.018, 0.113, 0.107, 631, 182, 'lowpass')
        tap(0.024, 0.085, 0.018, 213, 92, 'lowpass', 1, true)
      } else if (type === 'erase') {
        tap(0, 0.141, 0.063, 1276, 625)
        tap(0.091, 0.125, 0.049, 768, 1682)
      } else if (type === 'write') {
        tap(0, 0.072, 0.031, 2820, 1210)
        tap(0.051, 0.052, 0.022, 1410, 2850)
        tap(0.135, 0.104, 0.035, 3160, 986)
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
    speech(false)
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
    speech(true)
    track.onended = () => {
      if (track === voice) stop()
    }
    track.play().catch(() => {
      if (track === voice) stop()
    })
    changed(true)
  }
  function silence() {
    output?.disconnect()
    context?.close().catch(() => {})
    context = output = noise = null
    lastTime = leafTime = -1
  }
  return {
    foley,
    speech,
    play,
    stop,
    think(cue) {
      stop()
      if (cue) narrator?.say(cue, 280, true, { subtitle: thoughts[cue], muted })
    },
    mute(v) {
      muted = v
      if (v) {
        stop()
        silence()
      }
    },
    dispose() {
      closed = true
      stop()
      silence()
    },
  }
}
