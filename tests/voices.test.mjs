import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import test from 'node:test'
import { compare, investigation, links, match, order } from '../src/cases/blake/case.js'
import {
  answers, carriageThoughts, comparisonVoice, greetings, questions, reportVoice, studyThoughts, thoughts,
} from '../src/cases/blake/dialogue.js'
import { collectCards, judge } from '../src/cases/blake/conclusion.js'

const range = (start, count) => Array.from({ length: count }, (_, i) => start + i)

test('each letter, conversation, arrival and thought has a separate recording', () => {
  const ids = [1, 2, ...Object.values(greetings), ...Object.values(questions), ...Object.values(answers), 18,
    ...Object.keys(thoughts).map(Number), ...range(72, 26)]
  assert.deepEqual(ids.sort((a, b) => a - b), range(1, 97))
  for (const id of ids) {
    const file = new URL('../src/presentation/voices/' + String(id).padStart(2, '0') + '.mp3', import.meta.url)
    assert.ok(statSync(file).size > 0)
  }
})

test('inspection lines cover both rooms and leave the original letter readings separate', () => {
  assert.equal(carriageThoughts.identity, 55)
  assert.equal(carriageThoughts.journal, 56)
  assert.equal(carriageThoughts.letter, undefined)
  assert.equal(studyThoughts.L, undefined)
  const ids = [...Object.values(carriageThoughts), ...Object.values(studyThoughts)]
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ids) assert.match(thoughts[id], /[가-힣]/)
})

test('every unproductive comparison has one thought in either order at first availability', () => {
  const cues = []
  for (const [i, b] of order.entries()) {
    for (const a of order.slice(0, i)) {
      const progress = Math.max(0, i - 3)
      const cue = comparisonVoice(a, b, progress)
      assert.equal(comparisonVoice(b, a, progress), cue)
      if (match(a, b)) assert.equal(cue, undefined)
      else {
        assert.equal(compare(a, b), thoughts[cue])
        cues.push(cue)
      }
    }
  }
  assert.deepEqual(cues.sort((a, b) => a - b), range(19, 18))
  assert.equal(comparisonVoice('D', 'B', 1), undefined)
  assert.equal(comparisonVoice('G', 'M', 2), undefined)
  assert.equal(comparisonVoice('G', 'b', 3), undefined)
})

test('incorrect timing and testimony choices use matching captions without advancing', () => {
  for (const [stage, decision, cue] of [[1, 1, 38], [2, 0, 39], [2, 1, 40]]) {
    const s = investigation(stage)
    for (const id of links[stage].ids) s.pick(id)
    s.decision = decision
    assert.equal(s.conclude(), false)
    assert.equal(s.count, stage)
    assert.equal(s.correction, cue)
    assert.equal(s.note, thoughts[cue])
    s.decision = stage === 1 ? 0 : 2
    assert.equal(s.correction, undefined)
    assert.equal(s.conclude(), true)
  }
})

test('report hints correspond to rejected evidence and respect undiscovered documents', () => {
  const seen = new Set('GDFKLA')
  const heard = new Set(Object.keys(answers))
  const valid = { suspect: 'M', inference: 'c', first: 'B1', second: 'G' }
  const cards = collectCards(seen, heard, 3)
  assert.equal(reportVoice(valid, cards), undefined)
  assert.equal(reportVoice({ ...valid, motiveA: 'L', motiveB: 'A' }, cards), undefined)
  for (const [cue, changes] of [
    [41, { inference: 'a' }], [42, { second: 'D' }], [43, { suspect: 'R' }],
    [44, { second: 'K' }], [45, { suspect: 'B' }], [46, { first: 'B0' }],
    [47, { motiveA: 'L' }], [48, { motiveA: 'A' }],
  ]) {
    const found = cue === 47 ? new Set('GDFKL') : seen
    const placement = { ...valid, ...changes }
    assert.ok(judge(placement, found, heard, 3).error)
    assert.equal(reportVoice(placement, collectCards(found, heard, 3)), cue)
  }
  assert.equal(reportVoice({ ...valid, suspect: 'R' }, {}), 45)
  assert.equal(reportVoice({ ...valid, motiveA: 'D' }, {}), undefined)
})
