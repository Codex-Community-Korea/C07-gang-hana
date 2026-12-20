import { Clock } from '../src/app/clock.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
test('pause, queued frames and a long shader stall', () => {
  const clock = new Clock(100)
  assert.equal(clock.tick(90, false), 0)
  assert.equal(clock.tick(110, false), 0.01)
  assert.equal(clock.tick(5000, true), null)
  assert.equal(clock.tick(5010, false), 0.01)
  assert.equal(clock.tick(6000, false), 0.05)
  clock.rate = 0
  assert.equal(clock.tick(7000, false), 0)
  assert.equal(clock.time, 0.07)
})
