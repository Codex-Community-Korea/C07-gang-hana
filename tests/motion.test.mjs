import test from 'node:test'
import assert from 'node:assert/strict'
import { collapse, doorAt, events, flight, slide } from '../src/cases/blake/motion.js'

test('안경은 가속 낙하하고 두 번의 반동 뒤 문에 밀린다', () => {
  const { release, impact, contact, stop } = events
  const initial = flight(release).height
  assert.ok(Math.abs(flight((impact + release) / 2).height - initial * 0.75) < 1e-6)
  assert.ok(flight(impact).height < 1e-6)
  assert.ok(flight(impact + 0.04).height > flight(impact + 0.09).height)
  assert.ok(flight(impact + 0.09).height > 0)
  assert.equal(flight(contact).height, 0)
  assert.equal(doorAt(contact, 0.23), 0.23)
  assert.equal(slide(contact), 0)
  assert.equal(slide(stop), 1)
})

test('되감기와 정방향의 같은 시각에 같은 자세를 복원한다', () => {
  const sample = t => [flight(t), collapse(t), slide(t), doorAt(t, 0.23)]
  const poses = Array.from({ length: 1001 }, (_, i) => sample(i / 1000))
  for (let i = 1000; i >= 0; i--) {
    assert.deepEqual(sample(i / 1000), poses[i])
    assert.ok(poses[i][0].height >= 0)
    assert.ok(poses[i][1] >= 0 && poses[i][1] <= 1)
  }
})
