type Bar = [bass: number, strings: number[], piano: [beat: number, key: number][]]
export type Score = { beat: number; bars: Bar[]; rests: number }

export const stationBars: Bar[] = [
  [38, [50, 57], [[0, 69], [1, 53], [2, 62], [3.5, 76], [4.5, 74]]],
  [34, [50, 53], [[1, 57], [2, 62], [3, 69], [5, 65]]],
  [31, [46, 55], [[0, 67], [1, 50], [2, 58], [3.5, 74], [4.5, 73]]],
  [33, [49, 55], [[1, 52], [2, 57], [3, 64], [4, 67], [5, 69]]],
  [41, [50, 57], [[0, 76], [1, 57], [2, 62], [3, 74], [5, 69]]],
  [40, [48, 55], [[0, 67], [1, 55], [2, 60], [3, 72], [4.5, 70]]],
  [31, [46, 53], [[0, 69], [1, 50], [2, 58], [3, 67], [4, 65], [5, 64]]],
  [33, [45, 52], [[0, 61], [1, 52], [2, 55], [4, 64]]],
  [34, [50, 57, 65], [[0, 69], [1, 53], [2, 62], [3.5, 76], [4.5, 77]]],
  [37, [49, 55, 64], [[0, 70], [1, 52], [2, 58], [3, 76], [4, 74], [5, 73]]],
  [38, [50, 57, 65], [[0, 74], [1, 53], [2, 57], [3, 69], [5, 65]]],
  [35, [50, 55, 62], [[0, 67], [1, 50], [2, 55], [3.5, 62], [4.5, 64]]],
  [31, [46, 53], [[0, 65], [1, 50], [2, 58], [3, 69], [5, 67]]],
  [33, [50, 53], [[0, 62], [2, 58], [3, 65], [4, 64], [5, 62]]],
  [33, [49, 55], [[0, 61], [2, 52], [3, 58], [4.5, 57]]],
  [38, [50, 57], [[0, 62], [1, 53], [3, 64], [4.5, 69]]],
  [38, [], [[1, 57], [2, 62]]],
]

const stationScore = { beat: 0.37, bars: stationBars, rests: 3 }

export class VestigeTheme {
  private readonly input: GainNode
  private readonly level: GainNode
  private readonly felt: PeriodicWave
  private readonly hammer: PeriodicWave
  private readonly bow: PeriodicWave
  private next = 0

  constructor(
    private ctx: BaseAudioContext,
    destination: GainNode,
    private start: number,
    private air: AudioBuffer,
    private score: Score = stationScore,
  ) {
    const wave = (values: number[]) => ctx.createPeriodicWave(new Float32Array(values.length), values)
    this.felt = wave([0, 1, 0.21, 0.055, 0.013])
    this.hammer = wave([0, 0, 0.43, 0.61, 0.25, 0.48, 0.08, 0.15, 0.1, 0.03, 0.07, 0.05])
    this.bow = wave([0, 1, 0.62, 0.47, 0.39, 0.14, 0.28, 0.19, 0.08, 0.04, 0.03, 0.02])
    this.input = ctx.createGain()
    this.level = ctx.createGain()
    this.input.connect(this.level).connect(destination)
    const hall = ctx.createConvolver()
    const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.85), ctx.sampleRate)
    const noise = air.getChannelData(0)
    for (let side = 0; side < 2; side++) {
      const channel = ir.getChannelData(side)
      let damped = 0
      for (let i = Math.floor(0.029 * ctx.sampleRate); i < channel.length; i++) {
        damped = damped * 0.69 + noise[side * channel.length + i] * 0.31
        channel[i] = damped * (1 - i / channel.length) ** 4
      }
    }
    hall.buffer = ir
    const wet = ctx.createGain()
    wet.gain.value = 0.66
    this.input.connect(hall).connect(wet).connect(this.level)
  }

  fade(value: number, now: number) {
    this.level.gain.setTargetAtTime(value, now, value === 0 ? 0.46 : 0.2)
  }

  private play(t: number, key: number, gain: number, pan: number, held = false) {
    const c = this.ctx
    const bar = this.score.beat * 6
    const pitch = 440 * 2 ** ((key - 69) / 12)
    const duration = held ? bar * 1.52 : key < 50 ? 4.7 : 3.8
    const panner = c.createStereoPanner()
    panner.pan.value = pan
    panner.connect(this.input)
    const voice = (wave: PeriodicWave, cents: number, amplitude: number, length: number) => {
      const src = c.createOscillator()
      src.setPeriodicWave(wave)
      src.frequency.value = pitch
      src.detune.value = cents
      const envelope = c.createGain()
      const g = envelope.gain
      g.setValueAtTime(0, t)
      if (held) {
        src.detune.setValueAtTime(cents - 6, t)
        src.detune.linearRampToValueAtTime(cents + 2, t + 0.31)
        for (let i = 1; i < 30; i++) {
          src.detune.linearRampToValueAtTime(cents + (i % 2 ? 4 : -4), t + 0.31 + i * (0.09 + cents / 900))
        }
        g.linearRampToValueAtTime(amplitude, t + 0.76)
        g.linearRampToValueAtTime(amplitude * 0.87, t + bar - 0.16)
        g.linearRampToValueAtTime(0, t + length)
      } else {
        src.detune.setValueAtTime(cents + 4, t)
        src.detune.linearRampToValueAtTime(cents, t + 0.135)
        g.linearRampToValueAtTime(amplitude, t + 0.005)
        g.exponentialRampToValueAtTime(amplitude * 0.35, t + length * 0.08)
        g.exponentialRampToValueAtTime(amplitude * 0.11, t + length * 0.31)
        g.exponentialRampToValueAtTime(0.00004, t + length)
      }
      src.connect(envelope).connect(panner)
      src.start(t)
      src.stop(t + length)
    }
    if (held) {
      voice(this.bow, -5, gain, duration)
      voice(this.bow, 6, gain * 0.84, duration)
    } else {
      voice(this.felt, -1, gain, duration)
      voice(this.felt, 2, gain * 0.61, duration * 0.75)
      voice(this.hammer, 5, gain * 0.87, key < 50 ? 2.1 : 1.46)
      const strike = c.createBufferSource()
      strike.buffer = this.air
      const filter = c.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 440 + pitch * 2
      const g = c.createGain()
      g.gain.setValueAtTime(gain * 1.45, t)
      g.gain.exponentialRampToValueAtTime(0.00004, t + 0.08)
      strike.connect(filter).connect(g).connect(panner)
      strike.start(t, key * 0.024)
      strike.stop(t + 0.08)
    }
  }

  update(now: number) {
    if (now < this.start - 0.25) return
    const { beat, bars, rests } = this.score
    const bar = beat * 6
    this.next = Math.max(this.next, Math.floor((now - this.start) / bar))
    const t = this.start + this.next * bar
    if (t > now + 0.25) return
    const index = this.next++ % (bars.length + rests)
    if (index >= bars.length) return
    const [bass, strings, piano] = bars[index]
    const swell = index >= 8 && index < 12 ? 1.15 : 1
    if (t >= now - 0.08) {
      this.play(t, bass, 0.113, -0.18)
      strings.forEach((key, i) => this.play(t + 0.02 * i, key, 0.048 * swell, i % 2 ? 0.53 : -0.47, true))
    }
    for (const [count, key] of piano) {
      const at = t + count * beat + (count === 0 ? 0 : 0.032 * Math.sin(count + index))
      const volume = (count === 1 || count === 2 ? 0.048 : 0.115) * swell * (1 + 0.13 * Math.cos(count * 3 + index))
      if (at >= now - 0.08) this.play(at, key, volume, (key - 60) / 58)
    }
  }
}
