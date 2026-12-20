import { VestigeTheme, stationBars, type Score } from '../theme'

const nocturne: Score = {
  beat: 0.47,
  rests: 0,
  bars: [
    [38, [], [[0, 69], [2, 57], [3, 62], [4.5, 65]]],
    [34, [], [[0, 64], [1, 53], [2, 57], [3.5, 62]]],
    [31, [50], [[0, 58], [2, 53], [3, 62], [5, 67]]],
    [33, [52], [[0, 65], [2, 57], [3, 64], [4.5, 61]]],
    [38, [53], [[0, 62], [1, 57], [2, 65], [3, 69], [5, 72]]],
    [36, [52, 55], [[0, 71], [1, 55], [2, 60], [3.5, 67], [5, 64]]],
    [34, [50, 53], [[0, 65], [1, 58], [2, 62], [3, 69], [4.5, 67]]],
    [33, [49, 55], [[0, 64], [2, 57], [3, 61], [5, 64]]],
    ...stationBars.slice(0, 4),
    [41, [53, 57], [[0, 72], [1, 57], [2, 60], [3, 76], [4.5, 74]]],
    [40, [52, 55], [[0, 72], [1, 55], [2, 60], [3, 67], [5, 64]]],
    [34, [50, 57], [[0, 65], [1, 53], [2, 62], [3.5, 69], [4.5, 70]]],
    [33, [49, 55], [[0, 69], [2, 57], [3, 64], [4, 67]]],
    [38, [50, 53], [[0, 65], [1, 57], [2, 62], [3, 69]]],
    [36, [52], [[1, 55], [2, 60], [3, 67], [4.5, 64]]],
    [34, [50, 53], [[0, 62], [1, 53], [2, 58], [3, 65], [5, 64]]],
    [31, [46, 53], [[0, 62], [2, 55], [3.5, 58]]],
    [38, [50], [[0, 57], [1, 53], [3, 65], [4.5, 62]]],
    [33, [49, 52], [[0, 61], [2, 55], [3, 64], [5, 67]]],
    [38, [50], [[0, 65], [1, 57], [2, 62], [3.5, 64]]],
    [38, [], [[0, 62], [2, 53], [3, 57], [5, 64]]],
  ],
}

export function titleMusic(muted: boolean) {
  const events = new AbortController()
  const { signal } = events
  let ctx: AudioContext
  let output: GainNode
  let score: VestigeTheme
  let timer: number

  function schedule() {
    if (!signal.aborted && ctx.state === 'running' && !document.hidden && !muted) {
      score.update(ctx.currentTime)
    }
  }

  function unlock() {
    if (signal.aborted || muted || document.hidden || !window.AudioContext) return
    if (!ctx) {
      try {
        ctx = new AudioContext()
        output = ctx.createGain()
        output.gain.value = 0.31
        output.connect(ctx.destination)
        const air = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
        const noise = air.getChannelData(0)
        for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1
        score = new VestigeTheme(ctx, output, ctx.currentTime + 0.08, air, nocturne)
        ctx.addEventListener('statechange', schedule, { signal })
        timer = window.setInterval(schedule, 100)
        schedule()
      } catch {
        events.abort()
        ctx?.close().catch(() => {})
        return
      }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }

  function sync() {
    if (muted || document.hidden) {
      if (ctx) {
        output.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
        ctx.suspend().catch(() => {})
      }
      return
    }
    if (output) output.gain.setTargetAtTime(0.31, ctx.currentTime, 0.08)
    unlock()
  }

  document.addEventListener('visibilitychange', sync, { signal })
  window.addEventListener('pointerdown', unlock, { capture: true, signal })
  window.addEventListener('pointerup', unlock, { capture: true, signal })
  unlock()

  return {
    unlock,
    mute(value: boolean) {
      if (value === muted || signal.aborted) return
      muted = value
      sync()
    },
    depart() {
      if (signal.aborted) return
      events.abort()
      clearInterval(timer)
      if (!ctx) return
      const close = () => ctx.close().catch(() => {})
      if (ctx.state !== 'running' || muted || document.hidden) {
        void close()
        return
      }
      output.gain.setTargetAtTime(0, ctx.currentTime, 0.18)
      window.setTimeout(close, 1100)
    },
  }
}
