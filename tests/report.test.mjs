import { strict as assert } from 'node:assert'
import test from 'node:test'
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
