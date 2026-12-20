import { chromium } from 'playwright'
import fs from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const [root = 'release', name = 'story'] = process.argv.slice(2)
const opt = (key, fallback) => process.argv.find((a) => a.startsWith(key + '='))?.split('=')[1] || fallback
const core = process.argv.includes('--core')
const order = opt('order', core ? 'GD' : 'GDFK'),
  route = +opt('route', '0')
const lean = process.argv.includes('--lean')
const [width, height] = opt('size', '1600x900').split('x').map(Number)
const started = Date.now(),
  profile = {}
const dir = 'artifacts/' + name
fs.mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ viewport: { width, height }, offline: true })
const simulate = process.argv.includes('--look')
const lock = () => p.evaluate(() => document.pointerLockElement?.id || '')
if (simulate) {
  await p.addInitScript(() => {
    let target = null
    function change(value) {
      target = value
      queueMicrotask(() => document.dispatchEvent(new Event('pointerlockchange')))
    }
    Object.defineProperty(document, 'pointerLockElement', { get: () => target })
    Element.prototype.requestPointerLock = async function () {
      change(this)
    }
    document.exitPointerLock = () => change(null)
  })
}
const faults = []
p.on('request', (r) => {
  if (/^https?:/.test(r.url())) faults.push(r.url())
})
p.on('pageerror', (e) => {
  console.error(e.stack?.slice(0, 400))
  faults.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') {
    console.error(m.text().slice(0, 400))
    faults.push(m.text().slice(0, 350))
  }
})
const wait = (ms) => p.waitForTimeout(ms)
const read = () => p.evaluate(() => window.audit())
const test = (fn, v, timeout = 45000) => p.waitForFunction(fn, v, { timeout })
const key = async (k, t = 200) => {
  await p.keyboard.press(k)
  await wait(t)
}
const shot = async (n) => {
  console.log(n)
  if (lean && !['failed', 'platform'].includes(n)) return
  await p.screenshot({ path: dir + '/' + n + '.png' })
}
const metric = async (id) => {
  profile[id] = await p.evaluate(() => window.metrics?.())
}
const mode = (s) => test((v) => window.audit().inquiry.mode === v, s)
const fol = async (id) => {
  await test((s) => !!window.folioPoint(s), id, 18000)
  const xy = await p.evaluate((s) => window.folioPoint(s), id)
  assert(xy, id)
  await p.mouse.click(...xy)
  await wait(id === 'confirm' ? 910 : id === 'sweepAuto' ? 1360 : 410)
}
try {
  await p.goto(
    pathToFileURL(resolve(root, 'Vestige.html')).href + '?audit' + (simulate ? '' : '&controls=drag'),
    { timeout: 240000 },
  )
  await p.locator('#start').click({ timeout: 240000 })
  await key('Escape')
  await test(() => window.audit().state === 'room')
  let a = await read()
  assert.deepEqual(a.seenEvidence, [])
  assert.deepEqual(a.heard, [])
  assert.equal(a.caseProgress, 0)
  await shot('train')
  async function takePaper() {
    if (simulate) {
      async function aim(name) {
        for (let i = 0; i < 15; i++) {
          const s = await read(),
            [x, y] = s.targets[name]
          if (s.hover === name) return
          await p.evaluate(
            ([a, b]) => document.dispatchEvent(new MouseEvent('mousemove', { movementX: a, movementY: b })),
            [x - width / 2, y - height / 2].map((d) =>
              Math.round((0.82 * Math.atan((d * 0.6494) / (height / 2))) / 0.00235),
            ),
          )
          await p
            .waitForFunction(
              ([name, x, y]) => {
                const t = window.audit().targets[name]
                return Math.hypot(t[0] - x, t[1] - y) > 1 || window.audit().hover === name
              },
              [name, x, y],
              { timeout: 4000 },
            )
            .catch(() => {})
          await wait(135)
        }
        console.log((await read()).targets[name])
        assert.equal((await read()).hover, name)
      }

      await aim('article')
      await key('e')
    } else await p.mouse.click(...(await read()).targets.article.slice(0, 2))
    await test(() => window.audit().blend > 0.99)
  }
  await takePaper()
  await key('e', 1540)
  await test(() => window.audit().open)
  await shot('paper')
  await key('e')
  const intro = (step) => test((s) => window.audit().introduction === s, step)
  await intro('dialogue')
  await wait(450)
  await shot('welcome')
  for (let i = 0; i < 3; i++) await key('e', 420)
  await intro('door')
  await shot('handle')
  if (simulate) await key('e')
  else await p.mouse.click(width / 2, height / 2)
  await intro('glasses')
  await shot('glasses')
  if (simulate) await key('e')
  else await p.mouse.click(width / 2, height / 2)
  await mode('G')
  await key('f', 620)
  await intro('link')
  await shot('engraving')
  await key('n')
  await test(() => window.audit().folio?.angle === 1)
  await shot('firstNote')
  await fol('pick')
  await fol('M')
  await shot('owner')
  await fol('confirm')
  await intro('question')
  await test(() => window.audit().folio?.page === 1 && !window.audit().folio.moving)
  await shot('ownerRecord')
  assert.equal((await read()).caseProgress, 0)
  assert.deepEqual((await read()).traced, [])
  await key('n')
  await test(() => !window.audit().folio)
  await wait(440)
  await shot('questionCue')
  await key('i', 500)
  await test(() =>
    document.querySelector('[data-vestige-interview]')?.shadowRoot.querySelector('#name')?.textContent.includes('마틴 베일'),
  )
  await key('2', 460)
  assert((await read()).heard.includes('M1'))
  await shot('question')
  await key('Escape')
  await key('Escape')
  await p.locator('[data-vestige-interview]').waitFor({ state: 'detached' })
  await intro('search')
  await wait(850)
  await shot('study')
  await metric('start')
  await key('p', 560)
  await shot('pause')
  const getTime = () => p.evaluate(() => window.engine().time)
  const pausedAt = await getTime()
  await wait(380)
  assert.equal(await getTime(), pausedAt)
  await key('p', 820)
  const check = await p.evaluate(() => window.blakeCheck())
  console.log('Door sweep', JSON.stringify(check))
  assert(check.pass)
  if (simulate && !lean) {
    assert.equal(await lock(), 'scene')
    const pose = () => p.evaluate(() => window.studyPose())
    const before = await pose()
    await p.keyboard.down('w')
    await wait(560)
    await p.keyboard.up('w')
    assert(Math.hypot(...(await pose()).slice(1, 4).map((v, i) => v - before[i + 1])) > 0.12)
    await p.evaluate(() =>
      document.dispatchEvent(new MouseEvent('mousemove', { movementX: 57, movementY: -34 })),
    )
    await wait(180)
    assert(Math.abs(before[5] - (await pose())[5]) > 0.04)
  }
  if (!simulate && !lean && !core) {
    await p.mouse.move(width * 0.8, height * 0.68)
    await p.mouse.down()
    await p.mouse.move(width * 0.8 - 585, height * 0.68 - 110, { steps: 12 })
    await p.mouse.up()
    await wait(320)
    const targets = (await read()).inquiry.targets
    await p.mouse.click(...targets.medical)
    await mode('medical')
    await test(() => document.querySelector('#verso h3')?.textContent === '검시서')
    await wait(1300)
    await shot('reportSheet')
    await key('Escape')
    await mode('')
    assert.deepEqual((await read()).seenEvidence, ['G', 'M'])
    const [x, y] = targets.K
    await p.mouse.move(x, y)
    await test(() => window.audit().inquiry.hover === 'K')
    await key('e')
    await mode('K')
    await p.mouse.click(x, y, { button: 'right' })
    await mode('')
    await key('q')
    await test(() => window.audit().inquiry.time.hover === 'K')
    await key('e')
    await test(() => window.audit().inquiry.time.id === 'K')
    await p.mouse.click(width / 2, height / 2)
    await test(() => window.audit().inquiry.time.v < 0.72)
    await key('e')
    assert.equal((await read()).inquiry.time.run, 0)
    await key('ArrowRight')
    await key('e')
    assert.equal((await read()).inquiry.time.run, 1)
    await p.mouse.click(width / 2, height / 2, { button: 'right' })
    await test(() => window.audit().inquiry.time.on && !window.audit().inquiry.time.id)
    await p.mouse.move(x, y)
    await p.mouse.click(x, y)
    await test(() => window.audit().inquiry.time.id === 'K')
    await key('Escape')
    await key('Escape')
    assert.equal((await read()).inquiry.time.on, false)
    assert(!(await read()).seenEvidence.includes('K'))
  }
  if (!core && (!lean || route % 3 === 0)) {
    await key('i', 440)
    await key('2')
    await key('2')
    assert((await read()).heard.includes('M1'))
    const interview = p.locator('[data-vestige-interview]')
    await p.mouse.click(width / 2, height / 2, { button: 'right' })
    await interview.locator('.cast').waitFor()
    await p.mouse.click(width / 2, height / 2, { button: 'right' })
    await interview.waitFor({ state: 'detached' })
    await key('Tab')
    assert.equal((await read()).inquiry.mode, '')
    await key('v')
    await key('t')
    assert.equal((await read()).inquiry.mode, '')
    assert.equal((await read()).folio, undefined)
    await key('n')
    await test(() => window.audit().folio?.angle === 1)
    for (const id of ['M', 'R', 'B']) {
      await fol(id)
      await test((id) => window.audit().folio?.view === id && !!window.folioPoint('call' + id), id)
      assert.equal(await p.locator('[data-vestige-interview]').count(), 0)
    }
    await key('n')
    await test(() => !window.audit().folio)
    await key('1')
    await mode('G')
    assert((await read()).seenEvidence.includes('G'))
    assert(!(await read()).traced.includes('G'))
    assert.equal(
      await p.evaluate(
        () => document.querySelector('#verso').textContent + document.querySelector('#recto').textContent,
      ),
      '',
    )
    await p.mouse.click(width / 2, height / 2, { button: 'right' })
    await mode('')
    await key('4')
    await mode('K')
    await wait(450)
    await shot('blade')
    await p.mouse.move(width / 2, height / 2)
    await p.mouse.down()
    await p.mouse.move(width / 2 + 100, height / 2 + 52, { steps: 5 })
    await p.mouse.up()
    await p.mouse.wheel(0, -350)
    await test(() => {
      const [x, y, zoom] = window.audit().inquiry.hand
      return x > 0.3 && y > 0.6 && zoom > 1.2
    })
    await key('f')
    await test(() => window.audit().inquiry.hand[1] > 2.9)
    await key('r', 450)
    await shot('medical')
    assert(await p.locator('#leaf').isVisible())
    await key('Escape')
    await mode('K')
    await key('Escape')
    await mode('')
  }
  async function desk() {
    await key('6')
    await mode('A')
    await wait(450)
    await shot('bank0')
    await key('e', 750)
    await test(() => !!window.audit().inquiry.hand)
    const translated = () =>
      test(() => {
        const panel = document.querySelector('#verso')
        return !!panel.querySelector('h3') && +panel.style.opacity > 0.99
      })
    await translated()
    await wait(1250)
    await shot('bank')
    await key('t')
    await test(() => !document.querySelector('#verso').textContent)
    await p.locator('#tr').click()
    await translated()
    await key('Enter')
    await mode('')
    assert((await read()).seenEvidence.includes('A'))
    await key('5', 380)
    await mode('L')
    await translated()
    await wait(1250)
    await shot('letter')
    await key('f')
    await test(() => !document.querySelector('#verso').textContent)
    await key('f')
    await translated()
    await key('r', 400)
    assert(await p.locator('#leaf').isVisible())
    await shot('translated')
    await key('Escape')
    await mode('L')
    await key('Enter')
    await mode('')
    assert((await read()).seenEvidence.includes('L'))
  }
  if (!core && route % 2 === 0) await desk()
  if (!core && simulate && !lean && route % 2 === 0) {
    assert.equal(await lock(), 'scene')
    await key('Escape', 1150)
    assert.equal((await read()).state, 'room')
    await takePaper()
    await key('e', 1400)
    await key('e')
    await test(() => !!window.audit().introduction)
    await wait(500)
    assert((await read()).seenEvidence.includes('L'))
    assert((await read()).seenEvidence.includes('A'))
    console.log('Restored prior evidence after leaving the study')
  }
  await metric('normal')
  const method = route % 4
  if (method === 0) {
    await key('q', 550)
    await shot('inkfill')
    await test(() => window.audit().inquiry.time.amount === 1)
    await shot('inkroom')
  }
  for (const [i, id] of [...order].entries()) {
    const n = 'GDFK'.indexOf(id) + 1
    if (method === 0) await key('' + n, 680)
    else {
      await key('' + n, 510)
      await mode(id)
      await shot('inspect' + id)
      await key('q', 450)
      assert.equal((await read()).inquiry.hand, undefined)
    }
    await test((id) => window.audit().inquiry.time.id === id && window.audit().inquiry.time.amount === 1, id)
    const rail = p.locator('[data-inquiry] .timeline')
    const mark = rail.locator('b[data-source="' + id + '"]')
    assert(await mark.first().isHidden())
    for (const prior of order.slice(0, i)) {
      assert(await rail.locator('b[data-source="' + prior + '"]').first().isVisible())
    }
    await shot(id + '1')
    if (i === 0) await metric('entry')
    if ((method + i) % 4 === 1) {
      await p.mouse.move(width * 0.59, height * 0.42)
      for (let j = 0; j < 10; j++) {
        await p.mouse.wheel(0, -145)
        await wait(72)
      }
    } else if ((method + i) % 4 === 2 && route > 0) {
      await p.mouse.move(width * 0.69, height * 0.52)
      await p.mouse.down()
      await p.mouse.move(width * 0.284, height * 0.4, { steps: 13 })
      await p.mouse.up()
    } else {
      await key('r')
      await test(() => window.audit().inquiry.time.v < 0.49)
      if (id === 'G') {
        assert(await mark.evaluate((el) => getComputedStyle(el, '::after').content.includes('안경이 떨어짐')))
      }
      await shot(id + '2')
    }
    await test(() => window.audit().inquiry.time.v === 0)
    await wait(lean ? 155 : 720)
    await metric(id)
    profile[id].watch = (await read()).inquiry.time.watch
    assert.equal(await mark.count(), id === 'K' ? 2 : 1)
    for (const dot of await mark.all()) assert(await dot.isVisible())
    async function hoverEvent(dot) {
      const box = await dot.boundingBox()
      const x = box.x + box.width / 2, y = box.y + box.height / 2
      if (simulate) {
        await p.evaluate(([x, y]) => {
          const cursor = new DOMMatrix(document.querySelector('#pointer').style.transform)
          document.dispatchEvent(new MouseEvent('mousemove', { movementX: x - cursor.e, movementY: y - cursor.f }))
        }, [x, y])
      } else await p.mouse.move(x, y)
      assert(await dot.evaluate((el) => el.classList.contains('hover') &&
        getComputedStyle(el, '::after').content.includes(el.getAttribute('aria-label'))))
    }
    await hoverEvent(mark.first())
    await shot(id + '0')
    if (i > 0 && i === order.length - 1) {
      const other = rail.locator('b[data-source="' + order[0] + '"]').first()
      await hoverEvent(other)
      const at = await other.evaluate((el) => parseFloat(el.style.left) / 100)
      await p.mouse.down()
      await p.mouse.up()
      await test((t) => Math.abs(window.audit().inquiry.time.v - t) < 0.0001, at)
      const time = (await read()).inquiry.time
      assert.equal(time.id, id)
      assert.equal(time.run, 0)
      await shot('sharedTime')
    }
    assert((await read()).seenEvidence.includes(id), id)
    if (method === 0) await key('Escape', 330)
    else await key('q', 570)
    if (simulate) assert.equal(await lock(), 'scene')
    const restored = (await read()).inquiry.time.visible
    if (restored) assert.deepEqual(restored, { G: true, D: true, F: true, K: true, tray: true, drop: false })
  }
  if (method === 0) await key('q', 580)
  if (!core && route % 2 !== 0 && method !== 3) await desk()
  await key('i', 820)
  await shot('cast')
  for (const w of core ? '23' : ['123', '213', '231', '312', '321', '132'][route % 6]) {
    await key(w, 440)
    if (!core) await key('1', 350)
    await key('2', 840)
    await shot('person' + w)
    if (w === '2') {
      await key('z', 620)
      await shot('thread')
    }
    await key('i', 380)
  }
  await key('Escape')
  assert.equal((await read()).heard.length, core ? 2 : 6)
  await key('n')
  await test(() => window.audit().folio?.angle === 1)
  await key('t')
  await test(() => window.audit().folio?.page === 2 && window.audit().folio.angle === 1)
  assert.equal((await read()).folio.page, 2)
  await shot('transcript')
  await key('n')
  await test(() => !window.audit().folio)
  await key('n')
  await test(() => window.audit().folio?.angle === 1)
  await wait(550)
  if ((await read()).folio.page !== 0) await fol('board')
  await wait(900)
  await shot('notes')
  for (const [i, ids] of [
    ['G', 'D', 'sweepAuto'],
    ['a', 'B', 'time0'],
    ['b', 'M', 'quote2'],
  ].entries()) {
    for (const id of ids) await fol(id)
    await shot('match' + i)
    await fol('confirm')
    await test((i) => window.audit().caseProgress === i + 1, i, 5200)
    assert.equal((await read()).caseProgress, i + 1)
  }
  await shot('contradiction')
  if (!core && method === 3) {
    await key('n')
    await test(() => !window.audit().folio)
    await desk()
    await key('n')
    await test(() => window.audit().folio?.angle === 1)
  }
  const reportReady = () => test(() => window.audit().folio?.page === 3 && !window.audit().folio.moving)
  await key('v')
  await reportReady()
  await shot('report')
  const dragCard = async (id, slot) => {
    await test(
      ([id, slot]) => !!window.folioPoint('card:' + id) && !!window.folioPoint('slot:' + slot),
      [id, slot],
    )
    const [from, to] = await p.evaluate(
      ([id, slot]) => [window.folioPoint('card:' + id), window.folioPoint('slot:' + slot)],
      [id, slot],
    )
    assert(from && to, id)
    await p.mouse.move(...from)
    await p.mouse.down()
    await p.mouse.move(...to, { steps: 8 })
    await p.mouse.up()
    await test(([id, slot]) => window.audit().folio.report[slot] === id, [id, slot])
  }
  await dragCard('R', 'suspect')
  await dragCard('c', 'inference')
  if (!core) {
    await fol('group:진술')
    await dragCard('B1', 'first')
    await fol('group:물증')
    await dragCard('G', 'second')
    await fol('group:문서')
    await dragCard('A', 'motiveA')
    await dragCard('L', 'motiveB')
  }
  await fol('review')
  await test(() => window.audit().folio?.reviewing)
  await fol('seal')
  await test(() => !!window.audit().folio?.error)
  a = await read()
  assert(!a.inquiry.solved && a.folio.error)
  await shot('retry')
  await key('n')
  await test(() => !window.audit().folio)
  await key('n')
  await test(() => window.audit().folio?.angle === 1)
  await fol('conclusion')
  await reportReady()
  assert.deepEqual((await read()).folio.report, a.folio.report)
  await fol('card:M')
  await fol('slot:suspect')
  await fol('review')
  await shot('review')
  await fol('seal')
  await mode('replay')
  assert.equal((await read()).inquiry.outcome.motive, !core)
  const times = lean ? [2.1, 7.5] : [1.35, 4.4, 6.55, 7.65, 8.76, 10.7]
  if (!core) times.push(13.6, 16.8, 19.3)
  for (const t of times) {
    await test((s) => window.audit().inquiry.sceneTime > s, t)
    if (t > 6.3) assert((await read()).inquiry.alignment < 0.0001, 'door/glasses mismatch')
    await shot('replay' + Math.floor(t))
    await key('Escape', 50)
  }
  await mode('closing')
  const ending = await p.evaluate(
    () => document.querySelector('[data-inquiry]').shadowRoot.getElementById('modal').textContent,
  )
  for (const detail of ['횡령', '한 뼘', '다시 숨', '문간', '핏방울'])
    assert.equal(ending.includes(detail), !core, detail)
  await shot('closed')
  await key('Enter', 900)
  if (simulate) assert.equal(await lock(), 'scene')
  assert.equal((await read()).state, 'room')
  await shot('return')
  await key('e', 1050)
  await key('e', 1550)
  await shot('request')
  await key('Escape')
  await test(() => !window.audit().id)
  await key('e', 600)
  await key('e', 1640)
  await test(() =>
    document
      .querySelector('[data-inquiry]')
      .shadowRoot.getElementById('objective')
      .textContent.includes('복도'),
  )
  await shot('door')
  await key('e')
  await mode('arrival')
  const phase = (s) => test((v) => window.audit().inquiry.phase === v, s)
  await phase('corridor')
  await wait(880)
  await shot('corridor')
  if (!simulate) await p.mouse.move(width / 2, height / 2)
  await p.keyboard.down('w')
  await test(() =>
    document
      .querySelector('[data-inquiry]')
      .shadowRoot.querySelector('#journey .callout')
      .textContent.includes('승강장'),
  )
  await p.keyboard.up('w')
  await key('e')
  await phase('platform')
  await test(() => window.audit().inquiry.sceneTime > 1.77)
  await shot('arrival')
  await test(() => window.audit().inquiry.sceneTime > 4.75)
  await shot('platform')
  await p.keyboard.down('w')
  await test(() =>
    document
      .querySelector('[data-inquiry]')
      .shadowRoot.querySelector('#journey .callout')
      .textContent.includes('마부'),
  )
  await wait(780)
  await p.keyboard.up('w')
  await shot('coachman')
  if (simulate) {
    await p.mouse.down()
    await p.mouse.up()
  } else await p.mouse.click(width / 2, height / 2)
  await phase('greeting')
  await wait(1850)
  await shot('greeting')
  await phase('carriage')
  await test(() => window.audit().inquiry.sceneTime > 6)
  await shot('carriage')
  await phase('manor')
  await test(() => window.audit().inquiry.sceneTime > 2)
  await shot('manor')
  a = await read()
  assert.equal(a.inquiry.finishCount, 1)
  assert.deepEqual(faults, [])
  await metric('end')
  const result = {
    order,
    route,
    width,
    height,
    method,
    simulate,
    seen: a.seenEvidence,
    heard: a.heard,
    progress: a.caseProgress,
    finishCount: a.inquiry.finishCount,
    arrived: a.inquiry.arrived,
    seconds: (Date.now() - started) / 1000,
    profile,
  }
  fs.writeFileSync(dir + '/pass.json', JSON.stringify(result, null, 2))
  console.log('PASS', a.state, order, result.seconds)
} catch (err) {
  await shot('failed').catch(() => {})
  console.error(
    await p.evaluate(() => {
      const a = window.audit?.()
      return (
        a && [
          a.state,
          a.id,
          a.seenEvidence,
          a.heard,
          a.inquiry,
          a.folio && [a.folio.count, a.folio.selected, a.folio.target, a.folio.page, a.folio.note],
        ]
      )
    }),
  )
  throw err
} finally {
  await browser.close()
}
