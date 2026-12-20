import test from 'node:test'
import assert from 'node:assert/strict'
import { createReport, evaluate } from '../src/gameplay/report.js'
import { questions } from '../src/cases/blake/proof.js'

test('a draft survives a change in wording and order', () => {
  const sheet = createReport(questions)
  assert.equal(sheet.verdict().id, 'injury')
  for (const q of questions) assert.ok(sheet.select(q.id, q.correct))
  const translated = questions.toReversed().map((q) => ({
    ...q,
    choices: q.choices.toReversed().map((c) => ({ ...c, label: c.id })),
  }))
  assert.equal(evaluate(translated, sheet.snapshot()), null)
  assert.equal(sheet.selected(translated[0]).label, 'transfer')
  assert.equal(sheet.select('attacker', 'transfer'), false)
  assert.equal(sheet.select('missing', 'martin'), false)
  assert.equal(sheet.verdict(), null)
  sheet.select('attacker', 'butler')
  assert.equal(sheet.verdict().id, 'attacker')
  assert.equal(createReport(questions).selected(questions[0]), undefined)
})
