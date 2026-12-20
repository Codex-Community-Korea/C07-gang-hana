export class Rail {
  ctx: AudioContext | OfflineAudioContext
  get now() {
    return this.ctx instanceof OfflineAudioContext ? this.frameTime : this.ctx.currentTime
  }
  frameTime = 0
  volume: GainNode
  bed: GainNode
  private wheels: GainNode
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
      let source = c.createBufferSource()
      source.buffer = this.air
      source.loop = true
      source.playbackRate.value = 1 + pan * 0.2
      let filter = c.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = f
      filter.Q.value = q
      let gain = c.createGain()
      gain.gain.value = g
      if (f === 1230) this.airGain = gain
      this.links.push(source)
      const p = c.createStereoPanner()
      p.pan.value = pan
      source.connect(filter).connect(gain).connect(p).connect(this.wheels)
      source.start(0, Math.random() * this.air.duration)
    }
    for (const f of [326, 405, 489]) this.note(f, 2.7, 0.027, 0.26, -0.78, 'sine', f * 0.962, true, this.bed)
    this.china(1.74, this.bed)
  }
  mute() {
    this.muted = !this.muted
    if (this.ctx) this.volume.gain.setTargetAtTime(this.muted ? 0 : 0.54, this.now, 0.033)
  }
  fade(g: number) {
    if (this.ctx) this.bed.gain.setTargetAtTime(g, this.now, 0.3)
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
      src.loop = true
      src.start(t, Math.random() * this.air.duration)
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
  sound(id: string, delay = 0) {
    if (['article', 'letter', 'ticket', 'identity', 'journal'].includes(id)) {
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
    else if (id === 'bag' || id === 'luggage' || id === 'caseOpen') {
      for (let i = 0; i < 3; i++) this.note(280 + i * 77, 0.246, 0.058, delay + 0.062 * i, -0.16, 'noise', 361)
      this.note(1218, 0.132, 0.037, delay + 0.069, 0.28, 'triangle', 792)
      this.note(2921, 0.091, 0.043, delay + 0.102, 0.26, 'noise', 1350)
      if (id === 'luggage') {
        this.note(630, 0.5, 0.15, delay + 0.07, -0.22, 'noise', 207, true)
        this.note(192, 0.27, 0.021, delay + 0.11, -0.18, 'triangle', 259, true)
        this.note(91, 0.34, 0.079, delay + 0.34, -0.31, 'sine', 58)
        this.note(1172, 0.23, 0.12, delay + 0.34, -0.32, 'noise', 489)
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
      this.note(287, 0.72, 0.24, 0, -0.83, 'noise', 156)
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
