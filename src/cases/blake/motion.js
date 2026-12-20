import { MathUtils } from 'three'

const { clamp, smoothstep } = MathUtils
export const events = {
  strike: 0.15, stain: 0.224, release: 0.24, impact: 0.52,
  open: 0.62, contact: 0.68, stop: 0.8, withdraw: 0.895,
}

export function collapse(t) {
  const u = clamp((t - 0.22) / 0.34, 0, 1)
  const bounce = clamp((t - 0.56) / 0.053, 0, 1)
  return u * u * (0.78 + 0.22 * u) - 0.022 * 4 * bounce * (1 - bounce)
}

export function slide(t) {
  return smoothstep(t, events.contact, events.stop)
}

export function doorAt(t, contact) {
  return contact * smoothstep(t, events.open, events.contact) + (1 - contact) * slide(t)
}

export function flight(t) {
  const gravity = 9.81
  const start = 1.611
  const duration = Math.sqrt(2 * start / gravity)
  const u = clamp((t - events.release) / (events.impact - events.release), 0, 1)
  const seconds = u * duration
  let height = Math.max(0, start - 0.5 * gravity * seconds * seconds)
  let roll = -0.314 * (1 - u) + 0.45 * Math.sin(Math.PI * u)
  let yaw = -0.06 - 0.41 * u
  let travel = 0.938 * u
  if (t >= events.impact) {
    const after = (t - events.impact) * duration / (events.impact - events.release)
    let remaining = after
    let speed = gravity * duration * 0.143
    for (let i = 0; i < 3; i++) {
      const span = 2 * speed / gravity
      if (remaining < span) {
        height = remaining * (speed - 0.5 * gravity * remaining)
        roll = (i === 0 ? 0.22 : -0.047) * Math.sin(Math.PI * remaining / span)
        break
      }
      remaining -= span
      speed *= 0.33
    }
    const skid = Math.min(1, after / 0.16)
    travel += 0.062 * skid * (2 - skid)
    yaw += 0.126 * skid * (2 - skid)
  }
  return { height, travel, roll, yaw }
}
