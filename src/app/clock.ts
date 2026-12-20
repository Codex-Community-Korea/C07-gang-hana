export class Clock {
  time = 0
  rate = 1
  last: number
  constructor(start: number) {
    this.last = start
  }

  tick(now: number, paused: boolean) {
    const elapsed = Math.max(0, now - this.last)
    this.last = Math.max(now, this.last)
    if (paused) return null
    const dt = Math.min(0.05, elapsed * 0.001) * this.rate
    this.time += dt
    return dt
  }
}
