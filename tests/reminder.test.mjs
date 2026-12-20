import test from 'node:test'
import assert from 'node:assert/strict'
import { recallClue, reminderClock } from '../src/cases/blake/reminder.js'

test('관찰, 시간 조사, 심문, 추론에 따라 다음 단서만 떠올린다', () => {
  const state = { phase: 'search', seen: new Set('G'), heard: new Set(['M1']), traced: new Set(), progress: 0 }
  assert.match(recallClue(state), /문 아래/)
  state.seen.add('D')
  assert.match(recallClue(state), /집사/)
  state.heard.add('B1')
  assert.match(recallClue(state), /책상/)
  state.phase = 'watch'
  assert.match(recallClue(state), /안경/)
  state.traced.add('G')
  assert.match(recallClue(state), /황동판/)
  state.traced.add('D')
  assert.match(recallClue(state), /대조/)
  state.progress = 1
  state.heard.clear()
  assert.match(recallClue(state), /집사/)
  state.heard.add('B1')
  assert.match(recallClue(state), /진술/)
  state.progress = 2
  assert.match(recallClue(state), /로즈/)
  state.progress = 3
  assert.match(recallClue(state), /보고서/)
})

test('조사 외 시간은 제외하고 단서를 얻거나 도움을 받으면 안내를 숨긴다', () => {
  const clock = reminderClock()
  assert.equal(clock.tick(38, 1, true), false)
  assert.equal(clock.tick(90, 1, false), false)
  assert.equal(clock.tick(2, 1, true), true)
  assert.equal(clock.tick(1, 2, true), false)
  assert.equal(clock.tick(40, 2, true), true)
  clock.reset()
  assert.equal(clock.tick(1, 2, true), false)
})
