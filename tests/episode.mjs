import { evaluate } from '../src/gameplay/report.js'
import { strict as assert } from 'node:assert'
import { exhibits, questions, pending } from '../src/cases/blake/proof.js'
import { investigation } from '../src/cases/blake/case.js'

const notebook = investigation()
notebook.seen = new Set()
assert.deepEqual(notebook.available, ['M', 'B'])
notebook.seen.add('D')
assert.deepEqual(notebook.available, ['M', 'B', 'D'])
notebook.seen.add('G')
assert.deepEqual(notebook.available, ['G', 'M', 'B', 'D'])

const evidence = exhibits.map(([id]) => id),
  testimony = ['R0', 'R1', 'M0', 'M1', 'B0', 'B1']
let unlocked = 0,
  accepted = 0
for (let mask = 0; mask < 4096; mask++) {
  const observed = new Set(evidence.filter((_, i) => mask & (1 << i)))
  const heard = new Set(testimony.filter((_, i) => mask & (64 << i)))
  for (let progress = 0; progress < 4; progress++) {
    const complete = !pending(observed, heard, progress).length
    assert.equal(complete, mask === 4095 && progress === 3)
    if (complete) unlocked++
  }
}
assert.equal(unlocked, 1)
const verdict = (indices) =>
  evaluate(questions, Object.fromEntries(questions.map((q, i) => [q.id, q.choices[indices[i]]?.id])))
const valid = [1, 2, 0, 1, 2, 0, 1, 2]
assert.equal(verdict(valid), null)
assert(verdict([]))
for (let n = 0; n < 3 ** questions.length; n++) {
  const a = questions.map((_, i) => Math.floor(n / 3 ** i) % 3),
    result = verdict(a)
  if (!result) accepted++
  else {
    assert.equal(
      result.index,
      a.findIndex((q, i) => q !== valid[i]),
    )
    assert(result.feedback)
  }
}
assert.equal(accepted, 1)
for (const reverse of [true, false]) {
  const state = investigation()
  for (const [a, b, value] of [
    ['G', 'D', -1],
    ['a', 'B', 0],
    ['b', 'M', 2],
  ]) {
    state.pick(reverse ? b : a)
    state.pick(reverse ? a : b)
    state.decision = 1
    assert(!state.conclude())
    state.sweep = 0.99
    state.decision = value
    assert(state.conclude())
  }
  assert.equal(state.count, 3)
  state.undo()
  assert.equal(state.count, 2)
  state.pick('M')
  state.pick('b')
  state.decision = 2
  assert(state.conclude())
}
console.log(
  'PASS: 16384 evidence, testimony and progress states; 6561 answer sheets; both card orders, correction and undo.',
)
