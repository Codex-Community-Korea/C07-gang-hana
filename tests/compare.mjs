import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'

const [before, after] = process.argv.slice(2)
if (!before || !after) throw Error('Expected two capture directories')
for (const view of ['hero', 'table', 'bag', 'watch', 'corridor', 'motion', 'study']) {
  const [a, b] = [before, after].map((folder) => PNG.sync.read(readFileSync(join(folder, view + '.png'))))
  assert.equal(a.width, b.width)
  assert.equal(a.height, b.height)
  let maximum = 0,
    changed = 0,
    error = 0
  for (let i = 0; i < a.data.length; i += 4) {
    let sum = 0
    for (let k = 0; k < 3; k++) {
      const d = Math.abs(a.data[i + k] - b.data[i + k])
      maximum = Math.max(maximum, d)
      sum += d
    }
    if (sum) changed++
    error += sum
  }
  console.log(view, {
    maximum,
    changed,
    pixels: a.width * a.height,
    meanChannelError: error / (a.width * a.height * 3),
  })
  if (changed) process.exitCode = 1
}
