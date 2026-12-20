import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const [file = 'release/Vestige.html', dest = 'artifacts/shots'] = process.argv.slice(2)
mkdirSync(dest, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 }, offline: true })
  await p.addInitScript(() => {
    let state = 1984
    Math.random = () => {
      state = (Math.imul(state, 48271) + 12345) >>> 0
      return state / 4294967296
    }
  })
  const faults = []
  p.on('pageerror', (e) => {
    faults.push(e.message)
    console.error(e.message.slice(0, 300))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') faults.push(m.text().slice(0, 160))
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) faults.push(r.url())
  })
  const url = pathToFileURL(resolve(file)).href
  p.setDefaultTimeout(240000)
  await p.goto(url + '?lab&cam=hero&audit&controls=drag')
  await p.waitForFunction(() => window.relight && window.metrics)
  assert.ok(await p.evaluate(() => window.engine().baked))
  for (const view of ['hero', 'table', 'bag', 'watch', 'corridor', 'motion']) {
    await p.evaluate((v) => {
      for (let frame = 0; frame < 3; frame++) window.relight({}, 5.67, v)
    }, view)
    await p.screenshot({ path: dest + '/' + view + '.png' })
    console.log(view)
  }
  const study = await p.evaluate(() => window.studyFrame())
  writeFileSync(dest + '/study.png', Buffer.from(study, 'base64'))
  assert.deepEqual(faults, [])
  if (!process.argv.includes('--shots')) {
    await p.goto(url + '?cam=hero&audit&controls=drag')
    await p.waitForFunction(() => window.metrics && window.__worldTaste)
    await p.evaluate(() => window.__worldTaste.ready)
    const runs = []
    for (const [width, height, rate] of [
      [1920, 1080, 1],
      [1920, 1080, 0.25],
      [2560, 1440, 1],
    ]) {
      await p.setViewportSize({ width, height })
      await p.evaluate((r) => {
        window.__worldTaste.setCamera('hero')
        window.__worldTaste.setTimeScale(r)
      }, rate)
      await p.waitForTimeout(2300)
      const before = await p.evaluate(() => {
        window.metrics()
        return window.engine()
      })
      await p.waitForTimeout(6000)
      const result = await p.evaluate(() => ({ metrics: window.metrics(), after: window.engine() }))
      const { metrics: m, after } = result
      assert.ok(m.width === width && m.height === height && m.n > 0)
      assert.notEqual(before.position, after.position)
      assert.ok(after.time > before.time)
      const run = { rate, ...m, fps: Math.round(10000 / m.ms) / 10, elapsed: after.time - before.time }
      console.log(run)
      runs.push(run)
    }
    writeFileSync(dest + '/timings.json', JSON.stringify(runs, null, 2))
    assert.deepEqual(faults, [])
  }
} finally {
  await browser.close()
}
