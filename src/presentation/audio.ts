import { VestigeTheme } from './theme'

type Stage = 'study' | 'return' | 'braking' | 'corridor' | 'platform' | 'greeting' | 'carriage' | 'manor'

const ambience: Partial<Record<Stage, number[][]>> = {
  study: [[123, 1.8, 0.19, -0.22], [405, 1.1, 0.027, 0.64]],
  braking: [[132, 1.4, 0.28, 0.29], [622, 0.9, 0.04, -0.5]],
  corridor: [[96, 1.3, 0.44, -0.32], [330, 1.5, 0.086, 0.52], [1309, 0.8, 0.027, -0.7]],
  platform: [[152, 1.3, 0.26, -0.26], [334, 1.1, 0.108, 0.5], [617, 1.2, 0.038, -0.3], [1830, 1, 0.017, -0.77]],
  carriage: [[87, 1.2, 0.58, 0.17], [233, 1.7, 0.19, -0.64], [985, 0.8, 0.025, 0.7]],
  manor: [[86, 1.6, 0.32, 0.23], [242, 1.3, 0.084, -0.67], [1100, 0.85, 0.014, 0.51]],
}

export class Rail {
  ctx: AudioContext | OfflineAudioContext
  get now() {
    return this.ctx instanceof OfflineAudioContext ? this.frameTime : this.ctx.currentTime
  }
  frameTime = 0
  volume: GainNode
  bed: GainNode
  private wheels: GainNode
  private stage?: Stage
  private stageTime = 0
  private theme?: VestigeTheme
  private space: GainNode
  private layers: AudioBufferSourceNode[] = []
  private stopped = false
  private lastBrake = -Infinity
  private lastSteam = -Infinity
  private footfall = 0
  private nextDetail = 0
  air: AudioBuffer
  muted = false
  prev = 0
  shoe = 0
  joint = 0
  lastTick = -1
  airGain: GainNode
  links: AudioBufferSourceNode[] = []
  speed = 10.2
  init() {
    if (this.ctx) {
      if (this.ctx instanceof AudioContext) this.ctx.resume()
      return
    }
    const c = (this.ctx = new URLSearchParams(location.search).has('timeline')
      ? new OfflineAudioContext(2, 48000 * 85, 48000)
      : new AudioContext())
    this.volume = c.createGain()
    this.volume.gain.value = this.muted ? 0 : 0.54
    this.volume.connect(c.destination)
    this.bed = c.createGain()
    this.bed.connect(this.volume)
    this.wheels = c.createGain()
    this.wheels.connect(this.bed)
    this.air = c.createBuffer(1, c.sampleRate * 5, c.sampleRate)
    const a = this.air.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    for (let [f, q, g, pan] of [
      [96, 1, 1.29, -0.1],
      [340, 0.65, 0.14, 0.25],
      [1230, 0.6, 0.027, 0.73],
      [51, 4, 0.42, -0.4],
    ]) {
      const { source, gain } = this.layer(f, q, g, pan, this.wheels)
      if (f === 1230) this.airGain = gain
      this.links.push(source)
    }
    for (const f of [326, 405, 489]) this.note(f, 2.7, 0.027, 0.26, -0.78, 'sine', f * 0.962, true, this.bed)
    this.china(1.74, this.bed)
  }
  private layer(f: number, q: number, level: number, pan: number, bus: GainNode) {
    const c = this.ctx
    const source = c.createBufferSource()
    source.buffer = this.air
    source.loop = true
    source.playbackRate.value = 1 + pan * 0.2
    const filter = c.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = f
    filter.Q.value = q
    const gain = c.createGain()
    gain.gain.value = level
    const p = c.createStereoPanner()
    p.pan.value = pan
    source.connect(filter).connect(gain).connect(p).connect(bus)
    source.start(this.now, Math.random() * this.air.duration)
    return { source, gain }
  }
  mute() {
    this.muted = !this.muted
    if (this.ctx) this.volume.gain.setTargetAtTime(this.muted ? 0 : 0.54, this.now, 0.033)
  }
  fade(g: number) {
    if (!this.ctx) return
    if (this.stage === 'study' && g >= 1) return this.changeStage('return')
    this.bed.gain.setTargetAtTime(g, this.now, 0.3)
    if (this.stage === 'study') this.space.gain.setTargetAtTime(g < 0.01 ? 0.16 : 1, this.now, 0.19)
  }
  note(freq, len, gain, delay = 0, pan = 0, kind = 'sine', end = freq, long = false, bus = this.volume) {
    const c = this.ctx
    if (!c) return
    const t = this.now + delay,
      g = c.createGain(),
      p = c.createStereoPanner()
    p.pan.value = pan
    g.connect(p).connect(bus)
    g.gain.setValueAtTime(0.0001, t)
    if (long) {
      g.gain.linearRampToValueAtTime(gain, t + Math.min(0.44, len * 0.27))
      g.gain.linearRampToValueAtTime(gain * 0.65, t + len * 0.58)
    } else g.gain.exponentialRampToValueAtTime(gain, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    if (kind === 'noise') {
      const src = c.createBufferSource(),
        f = c.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.setValueAtTime(freq, t)
      f.frequency.linearRampToValueAtTime(end, t + len)
      src.buffer = this.air
      src.connect(f).connect(g)
      src.loop = len > this.air.duration
      src.start(t, Math.random() * Math.max(0, this.air.duration - len))
      src.stop(t + len)
    } else {
      const src = c.createOscillator()
      src.type = kind as OscillatorType
      src.frequency.setValueAtTime(freq, t)
      src.frequency.exponentialRampToValueAtTime(end, t + len)
      src.connect(g)
      src.start(t)
      src.stop(t + len)
    }
  }
  listen(doorOpen: boolean, nearDoor: number, speed: number) {
    if (!this.ctx) return
    const t = this.now
    if (t < this.joint) return
    this.joint = t + 0.125
    this.speed = Math.min(Math.max(speed, 0), 15)
    const pace = this.speed / 10.2
    const wind = (doorOpen ? 0.033 + 0.032 * nearDoor : 0.022) * pace
    this.wheels.gain.setTargetAtTime(Math.sqrt(pace) * (doorOpen ? 1 + 0.23 * nearDoor : 1), t, 0.22)
    this.airGain.gain.setTargetAtTime(wind, t, 0.25)
    this.links.forEach((s, i) =>
      s.playbackRate.setTargetAtTime((0.96 + 0.047 * i) * (0.53 + 0.47 * pace), t, 0.33),
    )
  }
  tick(t: number, range: number, examining: boolean, yaw: number) {
    const sec = Math.floor(t)
    if (sec === this.lastTick || !this.ctx) return
    this.lastTick = sec
    const r = Math.max(1.3, range)
    const level = (examining ? 0.056 : 0.037) / r,
      pan = 0.61 * Math.sin(0.33 + yaw)
    this.note(sec % 2 ? 2114 : 2486, 0.046, level, 0, pan, 'noise', 711, false, this.bed)
    this.note(sec % 2 ? 1073 : 978, 0.056, level * 0.45, 0.012, pan, 'sine', 655, false, this.bed)
  }
  step(carpet: boolean) {
    this.shoe = -this.shoe || 1
    const p = this.shoe * 0.19
    const pressure = 0.89 + Math.random() * 0.21
    const toe = 0.078 + Math.random() * 0.029
    this.note(98 * pressure, 0.185, 0.06 * pressure, 0, p, 'sine', 43)
    this.note(carpet ? 466 : 733, 0.201, carpet ? 0.09 : 0.17, 0.008, p, 'noise', 166)
    this.note(847 * pressure, 0.192, 0.069, toe, p, 'noise', 411)
    if (!carpet) {
      this.note(187 * pressure, 0.137, 0.04, 0.023, p, 'triangle', 118)
      this.note(2290, 0.08, 0.069 * pressure, toe, p, 'noise', 1250)
    }
  }
  private china(delay: number, bus: GainNode) {
    for (const f of [1793, 2671, 3531]) this.note(f, 0.51, 0.014, delay, 0.73, 'sine', f, false, bus)
    this.note(1811, 0.32, 0.008, delay + 0.044, 0.73, 'sine', 1806, false, bus)
  }
  private wheelJoint(dt: number, strength: number, bus: GainNode) {
    this.note(87, 0.24, 0.16 * strength, dt, -0.22, 'sine', 39, false, bus)
    this.note(335, 0.24, 0.47 * strength, dt, 0.15, 'noise', 79, false, bus)
    this.note(1320, 0.104, 0.16 * strength, dt, -0.45, 'noise', 880, false, bus)
    this.note(463, 0.21, 0.034 * strength, dt + 0.009, -0.12, 'sine', 421, false, bus)
    this.note(277, 0.29, 0.044 * strength, dt + 0.013, 0.22, 'sine', 220, false, bus)
  }
  roll(d: number) {
    const i = Math.floor(d / 12.6)
    if (i === this.prev) return
    this.prev = i
    if (!this.ctx || this.speed < 1.5) return
    this.wheelJoint(0, 0.9 + Math.random() * 0.12, this.wheels)
    this.wheelJoint(1.387 / this.speed, 0.76, this.wheels)
    if (i % 5 === 2) {
      this.note(231, 0.63, 0.009, 0.42, -0.87, 'triangle', 196, true, this.wheels)
      this.note(771, 0.49, 0.053, 0.48, -0.87, 'noise', 284, true, this.wheels)
    }
    if (i % 7 === 4) this.china(0.17, this.wheels)
  }
  private stopTrain() {
    if (this.stopped) return
    this.stopped = true
    this.wheels.gain.setTargetAtTime(0, this.now, 0.11)
    this.wheelJoint(0, 0.85, this.volume)
    this.note(187, 0.59, 0.072, 0.08, -0.6, 'noise', 55, true)
    this.note(1793, 0.41, 0.009, 0.16, 0.73)
    this.note(1302, 0.21, 0.078, 0.156, 0.68, 'noise', 330)
    this.note(1980, 1.36, 0.046, 0.19, 0.72, 'noise', 578, true)
  }
  private changeStage(stage: Stage) {
    const t = this.now
    const was = this.stage
    this.stage = stage
    this.stageTime = 0
    if (stage === 'greeting' || (was === 'greeting' && stage === 'platform')) {
      this.space?.gain.setTargetAtTime(stage === 'greeting' ? 0.32 : 1, t, 0.13)
      this.theme?.fade(stage === 'greeting' ? 0.23 : 1, t)
      if (stage === 'greeting') {
        this.note(712, 0.28, 0.048, 0, 0.19, 'noise', 239, true, this.space)
        this.note(1956, 0.19, 0.035, 0.067, 0.16, 'noise', 794, true, this.space)
      }
      return
    }
    this.theme?.fade(0, t)
    this.theme = undefined
    this.footfall = 0
    this.nextDetail = t + 1.2
    if (this.space) {
      this.space.gain.setTargetAtTime(0, t, 0.15)
      for (const source of this.layers) source.stop(t + 1.1)
    }
    this.space = this.ctx.createGain()
    this.space.gain.value = 0
    this.space.gain.setTargetAtTime(1, t, stage === 'corridor' ? 1.1 : 0.45)
    this.space.connect(this.volume)
    this.layers = (ambience[stage] ?? []).map(([f, q, g, p]) => this.layer(f, q, g, p, this.space).source)
    if (stage === 'study') {
      this.fade(0.02)
    } else if (stage === 'return') {
      this.stopped = false
      this.fade(1)
      this.note(243, 1.46, 0.078, 0, 0.38, 'noise', 535, true, this.bed)
    } else if (stage === 'braking') {
      this.sound('brake')
    } else if (stage === 'corridor') {
      this.stopTrain()
      this.fade(0)
      this.note(231, 1.5, 0.29, 0, -0.74, 'noise', 110, true, this.space)
      this.note(1074, 1.6, 0.06, 0.17, -0.68, 'noise', 750, true, this.space)
    } else if (stage === 'platform') {
      this.fade(0)
      this.sound('platform')
      this.theme = new VestigeTheme(this.ctx, this.volume, t + 1.65, this.air)
      this.footfall = 0.42
      this.nextDetail = t + 4.2
    } else if (stage === 'carriage') {
      this.nextDetail = t + 0.24
      this.note(156, 0.45, 0.15, 0, 0.2, 'sine', 53)
      this.note(727, 0.34, 0.23, 0.013, 0.18, 'noise', 102)
    } else if (stage === 'manor') {
      this.nextDetail = t + 4.6
      for (const f of [146.8, 294, 352, 441, 592, 788])
        this.note(f, 3.2, 2.1 / f, 0.12, -0.76, 'sine', f, false, this.space)
    }
  }
  private detail(stage: Stage) {
    const p = Math.random() * 1.6 - 0.8
    const bus = this.space
    if (stage === 'carriage') {
      if (this.stageTime >= 9) return Infinity
      const deceleration = Math.max(0, (this.stageTime - 5) / 4)
      const pace = 0.71 + Math.random() * 0.06 + deceleration ** 2 * 0.65
      for (const d of [0, 0.073, pace * 0.5, pace * 0.5 + 0.094]) {
        if (this.stageTime + d >= 9) break
        const side = d < 0.3 ? 0.32 : -0.32
        const pitch = 235 + Math.random() * 60
        this.note(pitch, 0.137, 0.06, d, side, 'sine', 97, false, bus)
        this.note(pitch * 3, 0.163, 0.17, d, side, 'noise', 208, false, bus)
      }
      this.note(1577, 0.2, 0.008, 0.16, p, 'sine', 1572, false, bus)
      return pace
    }
    if (stage === 'platform') {
      const side = p < 0 ? -0.68 : 0.74
      for (const delay of [0, 0.39, 0.79]) {
        const pitch = 790 + Math.random() * 190
        this.note(pitch, 0.23, 0.052, delay, side - delay * 0.29, 'noise', 291, false, bus)
        this.note(184, 0.16, 0.015, delay + 0.01, side, 'sine', 98, false, bus)
      }
      this.note(1650, 1.14, 0.026, 0.44, -side, 'noise', 743, true, bus)
      return 4.5 + Math.random() * 5.5
    }
    if (stage === 'corridor') {
      this.note(353, 1.9, 0.138, 0, p, 'noise', 507, true, bus)
      this.note(723, 1.3, 0.046, 0.21, -p, 'noise', 379, true, bus)
      this.note(581, 0.46, 0.162, 0.38, p, 'noise', 122, true, bus)
      this.note(132, 0.26, 0.086, 0.65, p, 'sine', 69, false, bus)
      this.note(2021, 0.17, 0.048, 0.67, p, 'noise', 1011, false, bus)
      return 2.2 + Math.random() * 3.5
    }
    if (stage === 'study' || stage === 'manor') {
      this.note(365, 3.47, 0.049, 0, p, 'noise', 168, true, bus)
      this.note(957, 2.5, 0.01, 0.36, -p, 'noise', 584, true, bus)
      if (stage === 'study' && p > 0) {
        this.note(166, 0.62, 0.006, 0.71, -p, 'triangle', 142, true, bus)
        this.note(413, 0.45, 0.049, 0.78, -p, 'noise', 163, true, bus)
      }
    }
    return 5 + Math.random() * 7
  }
  journey(stage: Stage, dt: number, walking: boolean) {
    if (!this.ctx) return
    if (this.stage !== stage) this.changeStage(stage)
    if (stage === 'braking' && this.speed <= 0.3) this.stopTrain()
    if (dt <= 0) return
    const before = this.stageTime
    this.stageTime += dt
    if (stage === 'greeting' && before < 7.26 && this.stageTime >= 7.26) {
      this.theme?.fade(0, this.now)
      this.space.gain.setTargetAtTime(0, this.now, 0.28)
    }
    if (stage === 'manor' && this.stageTime > 4.5 && before < Math.floor(this.stageTime)) {
      const tick = Math.floor(this.stageTime) % 2
      this.note(tick ? 1698 : 1431, 0.079, 0.024, 0, -0.5, 'noise', 481, false, this.space)
      this.note(tick ? 720 : 641, 0.092, 0.004, 0.011, -0.49, 'sine', 491, false, this.space)
    }
    if (stage === 'carriage' && before < 9 && this.stageTime >= 9) {
      this.space.gain.setTargetAtTime(0.13, this.now, 0.37)
      this.note(239, 0.7, 0.036, 0, -0.53, 'triangle', 172, true)
      this.note(531, 0.58, 0.12, 0.04, -0.47, 'noise', 161, true)
      this.note(1836, 0.32, 0.008, 0.18, 0.36, 'sine', 1822)
      this.note(1141, 0.27, 0.006, 0.23, 0.33, 'sine', 1092)
    }
    if (stage === 'carriage' && before < 10.54 && this.stageTime >= 10.54) {
      this.note(790, 0.17, 0.087, 0, 0.74, 'noise', 340)
      this.note(140, 0.23, 0.044, 0.034, 0.67, 'sine', 79)
      this.note(1350, 0.84, 0.038, 0.069, 0.7, 'noise', 719, true)
    }
    this.theme?.update(this.now)
    if (this.now >= this.nextDetail) this.nextDetail = this.now + this.detail(stage)
    this.footfall = Math.max(0, this.footfall - dt)
    if (walking && !this.footfall && (stage === 'study' || stage === 'corridor' || stage === 'platform' || stage === 'manor')) {
      this.step(stage === 'corridor' || stage === 'manor')
      this.footfall = stage === 'platform' ? 0.39 : 0.43
      if (stage === 'platform') this.note(547, 0.38, 0.076, 0.08, -this.shoe * 0.54, 'noise', 239)
    }
  }
  sound(id: string, delay = 0) {
    if (!this.ctx) return
    if (id === 'vestibule') {
      this.nextDetail = Infinity
      this.note(1343, 0.146, 0.098, delay, 0.17, 'noise', 410)
      this.note(407, 0.69, 0.198, delay + 0.043, 0.44, 'noise', 698, true)
      this.note(127, 0.23, 0.09, delay + 0.72, 0.68, 'sine', 53)
      this.note(893, 0.22, 0.086, delay + 0.734, 0.64, 'noise', 229)
      this.note(1320, 1.08, 0.055, delay + 0.34, -0.46, 'noise', 703, true)
    } else if (id === 'prologueEnd') {
      this.note(590, 0.18, 0.14, delay, 0, 'noise', 133)
      this.note(154, 0.23, 0.11, delay, 0, 'sine', 52)
      this.note(74, 2.25, 0.108, delay + 0.008, 0, 'sine', 72)
      this.note(148, 1.38, 0.045, delay + 0.012, -0.12, 'triangle', 146)
      this.note(221, 1.74, 0.023, delay + 0.015, 0.12, 'sine', 219)
    } else if (id === 'caseClose') {
      this.note(427, 0.44, 0.067, delay, -0.1, 'noise', 211, true)
      this.note(152, 0.24, 0.065, delay + 0.55, 0.12, 'sine', 74)
      this.note(814, 0.19, 0.102, delay + 0.56, 0.11, 'noise', 162)
      this.note(1913, 0.135, 0.012, delay + 0.607, 0.15, 'sine', 1820)
    } else if (id === 'photoTilt') {
      this.note(1734, 0.17, 0.052, delay, 0.1, 'noise', 639, true)
    } else if (id === 'brake') {
      if (this.now < this.lastBrake + 2.5) return
      this.lastBrake = this.now
      this.note(524, 2.9, 0.162, delay, -0.57, 'noise', 284, true, this.bed)
      this.note(2897, 2.6, 0.05, delay + 0.22, -0.33, 'noise', 1090, true, this.bed)
      this.note(1177, 2.3, 0.021, delay + 0.32, -0.44, 'sine', 1132, true, this.bed)
      this.note(1185, 1.9, 0.012, delay + 0.43, -0.52, 'sine', 1134, true, this.bed)
      this.note(884, 1.93, 0.019, delay + 1.02, 0.39, 'triangle', 804, true, this.bed)
    } else if (id === 'platform') {
      if (this.now < this.lastSteam + 2.5) return
      this.lastSteam = this.now
      this.note(139, 0.28, 0.132, delay, 0.12, 'sine', 58)
      this.note(927, 0.28, 0.29, delay + 0.017, 0.16, 'noise', 192)
      this.note(2530, 1.68, 0.136, delay, -0.53, 'noise', 1180, true)
      this.note(1118, 2.17, 0.16, delay + 0.11, 0.19, 'noise', 346, true)
      this.note(5249, 1.24, 0.033, delay + 0.15, 0.62, 'noise', 2010, true)
    } else if (id === 'wax') {
      this.note(2920, 0.049, 0.129, delay, -0.06, 'noise', 876)
      this.note(617, 0.068, 0.037, delay + 0.007, -0.05, 'triangle', 261)
      this.note(4201, 0.076, 0.062, delay + 0.031, 0.06, 'noise', 1751)
      this.note(1567, 0.167, 0.044, delay + 0.044, 0.05, 'noise', 690, true)
    } else if (id === 'extract') {
      this.note(846, 0.35, 0.073, delay, -0.08, 'noise', 2530, true)
      this.note(3088, 0.24, 0.038, delay + 0.091, 0.05, 'noise', 1437, true)
      this.note(1390, 0.162, 0.058, delay + 0.328, 0.1, 'noise', 473)
    } else if (['article', 'letter', 'ticket', 'identity', 'journal'].includes(id)) {
      for (let i = 0; i < 7; i++)
        this.note(
          1200 + Math.random() * 2400,
          0.08 + Math.random() * 0.139,
          0.062,
          i * 0.034 + delay,
          0.12,
          'noise',
          490,
        )
    } else if (id === 'tea') this.china(delay, this.volume)
    else if (id === 'bag') {
      this.note(371, 0.259, 0.118, delay, -0.1, 'noise', 167, true)
      this.note(933, 0.184, 0.047, delay + 0.036, 0.08, 'noise', 394, true)
    } else if (id === 'bagClose') {
      this.note(117, 0.195, 0.069, delay, -0.04, 'sine', 56)
      this.note(785, 0.16, 0.125, delay, 0.02, 'noise', 198)
      this.note(1987, 0.077, 0.058, delay + 0.04, 0.12, 'noise', 813)
      this.note(1472, 0.104, 0.012, delay + 0.044, 0.12, 'sine', 1435)
    } else if (id === 'bagOpen' || id === 'luggage' || id === 'caseOpen') {
      for (let i = 0; i < 3; i++) this.note(280 + i * 77, 0.246, 0.058, delay + 0.062 * i, -0.16, 'noise', 361)
      this.note(1218, 0.132, 0.037, delay + 0.069, 0.28, 'triangle', 792)
      this.note(2921, 0.091, 0.043, delay + 0.102, 0.26, 'noise', 1350)
      if (id === 'luggage') {
        this.note(630, 0.5, 0.31, delay + 0.07, -0.22, 'noise', 207, true)
        this.note(192, 0.27, 0.053, delay + 0.11, -0.18, 'triangle', 259, true)
        this.note(91, 0.34, 0.147, delay + 0.34, -0.31, 'sine', 58)
        this.note(1172, 0.23, 0.2, delay + 0.34, -0.32, 'noise', 489)
        this.note(1532, 0.16, 0.011, delay + 0.35, -0.32)
        this.note(2711, 0.1, 0.008, delay + 0.36, -0.32)
      } else if (id === 'caseOpen') {
        this.note(1883, 0.16, 0.014, delay + 0.115, 0.18)
        this.note(1105, 0.18, 0.12, delay + 0.11, 0.15, 'noise', 429)
        this.note(131, 0.21, 0.047, delay + 0.13, 0.11, 'sine', 92)
        this.note(469, 0.42, 0.012, delay + 0.16, -0.1, 'triangle', 376, true)
        this.note(423, 0.52, 0.115, delay + 0.15, 0.16, 'noise', 180, true)
      }
    } else if (id === 'drawer') {
      this.note(475, 0.13, 0.17, delay, -0.09, 'noise', 140)
      this.note(266, 0.47, 0.22, delay + 0.03, 0.09, 'noise', 620, true)
      this.note(188, 0.35, 0.014, delay + 0.1, 0.15, 'triangle', 224, true)
      this.note(146, 0.22, 0.087, delay + 0.38, 0, 'sine', 73)
      this.note(843, 0.19, 0.13, delay + 0.39, 0.04, 'noise', 221)
    } else if (id === 'photoSlide') {
      this.note(850, 0.29, 0.092, delay, -0.19, 'noise', 2350, true)
      this.note(3240, 0.146, 0.047, delay + 0.16, 0.15, 'noise', 1100)
      this.note(569, 0.09, 0.07, delay + 0.2, 0.23, 'noise', 293)
    } else if (id === 'uncap' || id === 'recap') {
      const remove = id === 'uncap'
      const at = delay + (remove ? 0.046 : 0.214)
      this.note(remove ? 811 : 1875, 0.162, 0.047, delay, -0.09, 'noise', remove ? 1931 : 882, true)
      this.note(remove ? 533 : 843, 0.084, 0.027, at, -0.06, 'sine', remove ? 252 : 624)
      this.note(3314, 0.059, 0.073, at, -0.1, 'noise', 1516)
      this.note(2132, 0.109, 0.009, at + 0.004, -0.1)
    } else if (id === 'pen') {
      this.note(3710, 0.087, 0.042, 0, 0.11, 'noise', 1547)
      this.note(1155, 0.091, 0.028, 0.071, 0.07, 'triangle', 616)
    } else if (id === 'watch') {
      this.note(3611, 0.147, 0.019, 0.005, 0.1)
      this.note(534, 0.048, 0.09, 0, 0.08, 'noise', 2109)
      this.note(2532, 0.108, 0.018, 0.014, 0.13)
    } else if (id === 'rise') {
      this.note(360, 0.5, 0.21, 0, -0.12, 'noise', 153)
      this.note(129, 0.39, 0.048, 0.045, -0.16, 'triangle', 86)
    } else if (id === 'zip') {
      this.note(170, 0.22, 0.15, 0, 0.1, 'noise', 570)
      this.note(87, 0.17, 0.091, 0.087, 0.01, 'sine', 42)
    } else if (id === 'lamp') {
      this.note(412, 0.116, 0.047, 0, 0.64, 'triangle', 241)
      this.note(1640, 0.081, 0.053, 0.012, 0.64, 'noise')
      this.note(2197, 0.36, 0.008, 0.061, 0.65)
    } else if (id === 'door') {
      this.note(974, 0.15, 0.19, 0, -0.73, 'noise', 245)
      this.note(287, 0.63, 0.22, 0, -0.83, 'noise', 156, true)
      this.note(387, 0.47, 0.018, 0.16, -0.77, 'triangle', 304, true)
      this.note(76, 0.267, 0.14, 0.47, -0.7)
    } else if (id === 'memory') {
      this.note(687, 3, 0.094, 0, -0.36)
      this.note(1378, 2, 0.032, 0.009, -0.36)
      this.note(93, 3, 0.12, 0.01, 0, 'sine', 37)
    } else {
      this.note(470, 0.063, 0.064, delay, 0.14, 'triangle', 170)
      this.note(2340, 0.046, 0.061, delay + 0.055, 0.18, 'noise')
      this.note(1354, 0.114, 0.019, delay + 0.058, 0.17)
    }
  }
}
