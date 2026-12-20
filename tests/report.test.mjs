import { strict as assert } from 'node:assert'
import test from 'node:test'
import { investigation } from '../src/cases/blake/case.js'
import { createReport } from '../src/gameplay/report.js'

test('draft accepts wrong placements and can swap, replace and remove cards', () => {
  let progress = 3
  const sheet = createReport(new Set(['G', 'D']), new Set(['M1', 'B1']), () => progress)
  assert(!sheet.move('card:K', 'slot:first'))
  assert(sheet.move('card:G', 'slot:suspect'))
  sheet.choose('card:R')
  sheet.choose('slot:second')
  assert(sheet.move('slot:suspect', 'slot:second'))
  assert.deepEqual(sheet.snapshot(), { suspect: 'R', second: 'G' })
  sheet.move('card:c', 'slot:inference')
  sheet.move('card:B1', 'slot:first')
  sheet.choose('review')
  assert(!sheet.error && sheet.reviewing)
  assert(!sheet.move('card:M', 'slot:suspect'))
  sheet.choose('seal')
  assert(sheet.error && !sheet.sealed)
  sheet.move('card:M', 'slot:suspect')
  sheet.choose('slot:first')
  sheet.choose('remove')
  assert(!sheet.snapshot().first)
  progress = 2
  sheet.refresh()
  assert.deepEqual(sheet.snapshot(), { suspect: 'M', second: 'G' })
  sheet.choose('seal')
  assert(!sheet.sealed)
  progress = 3
  sheet.move('card:c', 'slot:inference')
  sheet.move('card:B1', 'slot:first')
  sheet.choose('review')
  sheet.choose('revise')
  assert(!sheet.reviewing)
  sheet.choose('review')
  sheet.choose('seal')
  assert(sheet.sealed && !sheet.sealed.motive)
  assert(!sheet.move('slot:suspect', 'remove'))
})

test('ordinary inspection records physical details before a rewind reveals motion', () => {
  const notes = investigation(0)
  notes.seen = new Set(['G', 'D'])
  notes.traced = new Set()
  const sheet = createReport(notes.seen, new Set(), () => notes.count, notes.traced)
  assert(notes.available.includes('G'))
  assert.match(sheet.cards.G.detail, /흰 실/)
  assert.doesNotMatch(sheet.cards.G.detail, /밀렸다/)
  notes.pick('G')
  assert.equal(notes.selected, '')
  notes.traced.add('G')
  assert.match(sheet.cards.G.detail, /밀렸다/)
  notes.pick('G')
  notes.pick('D')
  assert.equal(notes.view, 'D')
  assert(!notes.rule)
  notes.traced.add('D')
  notes.pick('D')
  notes.pick('G')
  assert.equal(notes.rule.result, 'a')
})

test('각인으로 주인을 확인해도 시간 조사와 핵심 추론은 별도로 남는다', async () => {
  const { investigation } = await import('../src/cases/blake/case.js')
  for (const pair of ['GM', 'MG']) {
    const s = investigation()
    s.seen = new Set(['G', 'D'])
    s.heard = new Set()
    s.traced = new Set()
    s.lesson = { inscribed: true, owner: false }
    s.pick('G')
    s.pick('R')
    assert.equal(s.conclude(), false)
    s.cancel()
    for (const id of pair) s.pick(id)
    assert.equal(s.conclude(), true)
    assert.equal(s.lesson.owner, true)
    assert.equal(s.count, 0)
    assert.equal(s.needsTrace('G'), true)
    assert.equal(s.needsStatement('M'), true)
  }
})
