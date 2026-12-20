import test from 'node:test'
import assert from 'node:assert/strict'
import { canConclude, collectCards, judge, findings } from '../src/cases/blake/conclusion.js'

const seen = new Set(['G', 'D'])
const heard = new Set(['B1', 'M1'])
const core = { suspect: 'M', inference: 'c', first: 'B1', second: 'G' }
const motive = { motiveA: 'L', motiveB: 'A' }

test('the essential investigation is sufficient and can be retracted', () => {
  assert(canConclude(seen, heard, 3))
  assert(!judge(core, seen, heard, 3).error)
  assert(judge(core, seen, heard, 2).error)
  assert(judge(core, seen, new Set(['B0', 'M1']), 3).error)
  assert(judge(core, new Set(['D']), heard, 3).error)
  const cards = collectCards(seen, heard, 2)
  for (const key of ['c', 'F', 'K', 'L', 'A', 'B0', 'M0', 'R1']) assert(!cards[key])
  for (const key of ['a', 'b', 'B1', 'M1', 'G', 'D', 'R', 'B', 'M']) assert(cards[key])
})

test('범인과 핵심 추론만 판정하고 동기 문서 두 장은 결말에 반영한다', () => {
  const all = new Set([...seen, 'K', 'F', 'A', 'L'])
  for (const patch of [{ suspect: 'R' }, { inference: 'a' }, { inference: '' }, { suspect: '' }])
    assert(judge({ ...core, ...patch, ...motive }, all, heard, 3).error)
  for (const inference of ['b', 'c']) {
    const pair = { suspect: 'M', inference }
    for (const extra of [{}, { first: 'M1', second: 'K' }, { motiveA: 'L' }, { motiveB: 'A' }])
      assert.equal(judge({ ...pair, ...extra }, all, heard, 3).motive, false)
    assert.equal(judge({ ...pair, ...motive }, seen, heard, 3).motive, false)
    const result = judge({ ...pair, ...motive }, all, heard, 3)
    assert(result.motive && result.blood && result.knife)
  }
})

test('the closing account only describes substantiated details', () => {
  const details = { motive: '횡령', knife: '한 뼘', blood: '핏방울', rose: '다시 숨', witness: '문간' }
  for (let mask = 0; mask < 32; mask++) {
    const outcome = Object.fromEntries(Object.keys(details).map((key, i) => [key, !!(mask & (1 << i))]))
    const { before, after } = findings(outcome)
    const account = before.concat(after).join(' ')
    for (const [key, word] of Object.entries(details)) assert.equal(account.includes(word), outcome[key])
    assert.equal(account.includes('밝혀지지'), !outcome.motive)
  }
})
