import { interiors } from '../engine/render/interiors'
import { Clock } from './clock'
import { frameLoop } from './frame'
import { firstFrames } from './firstFrames'
import { fitCushion } from '../scenes/train/cushion'
import { localVisibility } from '../engine/render/cavity'
import { grading, defaults } from '../engine/render/grade'
import { reflections } from '../engine/render/specular'
import { play } from './play'
import { dressJournal } from '../presentation/folio/carried'
import { interfaceShell } from '../presentation/ui'
import { afterPaint, progress, reveal } from '../presentation/boarding'
import { loadPrint } from '../presentation/stock'
import { stock } from '../presentation/folio/materials'
import { titleScreen } from '../presentation/title/title'
import { papers } from '../scenes/train/papers'
import { memory } from '../scenes/study/memory'
import { baggage } from '../scenes/train/baggage'
import { fountain } from '../scenes/train/stationery'
import { desk, pocket } from '../scenes/train/desk'
import { lightTrain, setLandscape, captureEnvironment } from '../scenes/train/lighting'
import { route } from '../scenes/train/route'
import { film } from '../engine/render/film'
import { V, scene, room, globals, lightField, texturesReady } from '../engine/geometry/kit'
import { cabin, door } from '../scenes/train/cabin'
import { cameras, configureLens, registerShots } from './views'
import { unavailable, openDisplay } from './display'
interfaceShell()
const { renderer, cnv, camera } = openDisplay()
async function begin() {
  const params = new URLSearchParams(location.search)
  const showTitle = !['cam', 'lab', 'timeline'].some((key) => params.has(key)) && params.get('hud') !== '0'
  if (!showTitle) document.getElementById('boarding')?.remove()
  async function checkpoint(value: number) {
    if (!showTitle) return
    progress(value)
    await afterPaint()
  }
  progress(14)
  const lightingData = interiors().catch(() => null)
  const [paperStock] = await Promise.all([showTitle ? stock().catch(() => null) : null, loadPrint()])
  await checkpoint(19)
  let title = paperStock && titleScreen(renderer, paperStock)
  await checkpoint(32)
  const opening = title?.prepare()
  const { atlas, plaid, bench, carpet } = cabin()
  await checkpoint(45)
  const props = { ...baggage(), ...desk(), ...pocket(), ...fountain() }
  setLandscape(scene)
  async function lightCabin() {
    await Promise.all([lightField(), localVisibility(props), carpet])
    props.lamp.userData.bake = true
    if (params.has('bake')) await texturesReady()
    await atlas.apply(room)
  }
  async function prepareJourney() {
    await checkpoint(53)
    const recall = memory()
    await opening
    if (title) {
      title.draw(performance.now())
      document.getElementById('boarding')?.classList.add('lit')
    }
    await checkpoint(65)
    const travel = route()
    travel(0, 0)
    const sun = lightTrain(scene)
    await texturesReady()
    await checkpoint(74)
    const returnMap = await recall.mount()
    return { recall, returnMap, travel, sun }
  }
  const [lighting, , { recall, returnMap, travel, sun }] = await Promise.all([
    lightingData, lightCabin(), prepareJourney(),
  ])
  await checkpoint(83)
  const setView = configureLens(camera)
  setView(cameras.hero)
  globals.bounce.value = 1.56
  if (lighting) {
    scene.environment = lighting.train
    scene.environmentIntensity = .85
    recall.study.environment = lighting.study
    recall.study.environmentIntensity = 1.03
  } else captureEnvironment(scene, renderer)
  const paper = papers(recall.print(renderer, lighting?.luminance))
  await checkpoint(89)
  await dressJournal(paper.journal).catch((error) => console.warn('Journal detail unavailable', error))
  if (new URLSearchParams(location.search).has('cam')) travel(0, 0, 5.67)
  const cushion = fitCushion(bench, props.bag)
  const world = { walk: recall.walk, study: recall, cushion, ...props, ...paper, plaid, door }

  await checkpoint(95)
  const game = play(camera, world)
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyG' || e.repeat) return
    if (game.inStudy) {
      recall.reflected.value = recall.reflected.value ? 0 : 11.8
      return
    }
    globals.bounce.value = globals.bounce.value ? 0 : defaults.bounce
  })
  const clock = new Clock(performance.now())
  registerShots(
    setView,
    () => game.photo(),
    (s) => (clock.rate = s),
  )
  const grade = grading(renderer, sun)
  const reflectors = reflections(camera)
  const render = film(renderer, camera, sun)
  if (title) {
    title.ready(game.preferences)
    title.draw(performance.now())
  }
  reveal()
  const first = showTitle ? firstFrames(renderer, render, recall, returnMap, failed) : null
  const step = frameLoop(renderer, camera, world, game, travel, first?.present ?? render)
  clock.last = performance.now()
  if (new URLSearchParams(location.search).has('audit')) {
    ;(window as any).studyPose = () => [
      recall.walk.active,
      ...recall.lens.position.toArray(),
      recall.lens.fov,
      recall.lens.rotation.y,
    ]
    ;(window as any).lightStudy = (
      power = 25.8,
      sky = 1.83,
      returnGain = 11.8,
      mist = 1,
      ambient = 0.283,
      panes = 4.21,
    ) => {
      recall.key.intensity = power
      recall.daylight.value = sky
      recall.reflected.value = returnGain
      globals.haze.value = mist
      recall.ambient.intensity = ambient
      recall.lights.forEach((l) => (l.intensity = panes))
    }
    ;(window as any).blakeCheck = recall.props.check
    ;(window as any).studyFrame = (position?: number[], target?: number[], fov = 60) => {
      if (position && target) {
        recall.lens.position.set(...(position as [number, number, number]))
        recall.lens.lookAt(new V(...(target as [number, number, number])))
        recall.lens.fov = fov
        recall.lens.aspect = camera.aspect
        recall.lens.updateProjectionMatrix()
      } else recall.update(camera.aspect, 0)
      render(0, recall, 0)
      render(0, recall, 0)
      return cnv.toDataURL('image/png').split(',')[1]
    }
    ;(window as any).sunset = (x: number, y: number) => recall.key.position.set(x * 5, y * 5, -5)
    ;(window as any).engine = () => ({
      cushion: cushion.sample(),
      baked: !!(
        globals.diffuseGI.value?.image?.width === 4096 &&
        globals.skyMask.value?.image?.width === 4096 &&
        props.fixed.children.some((m: any) => m.geometry?.attributes?.color)
      ),
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
      programs: renderer.info.programs?.length,
      position: globals.phase.value,
      time: clock.time,
      surfaceTilt: Math.hypot(props.liquid.rotation.x, props.liquid.rotation.z),
    })
  }
  const measure = new URLSearchParams(location.search).has('audit')
  const frames: number[] = []
  let previous = 0
  if (measure) {
    renderer.info.autoReset = false
    ;(window as any).metrics = () => {
      const samples = frames.splice(0).sort((a, b) => a - b)
      const n = samples.length
      const gl = renderer.getContext(),
        ext = gl.getExtension('WEBGL_debug_renderer_info')
      return {
        n,
        median: samples[Math.floor(n * 0.5)],
        p95: samples[Math.floor(n * 0.95)],
        ms: samples.reduce((a, b) => a + b, 0) / Math.max(1, n),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        ...renderer.info.memory,
        width: renderer.domElement.width,
        height: renderer.domElement.height,
        gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
      }
    }
  }
  function draw(now: number) {
    if (first?.waiting) {
      clock.last = now
      return
    }
    if (title) {
      clock.last = now
      if (game.onTitle || title.departing) return title.draw(now)
      title.dispose()
      title = null
    }
    const dt = clock.tick(now, game.paused || game.folioCovered)
    if (dt === null) return
    if (measure) {
      renderer.info.reset()
      if (previous && now > previous) {
        frames.push(now - previous)
        if (frames.length > 1200) frames.shift()
      }
      previous = now
    }
    step(dt, clock.time)
  }
  if (new URLSearchParams(location.search).has('lab')) {
    clock.rate = 0
    ;(window as any).relight = (values = {}, distance = 5.67, view = 'hero') => {
      grade(values)
      setView(typeof view === 'string' ? cameras[view] : view)
      travel(0, 0, distance)
      draw(performance.now())
    }
    ;(window as any).defaults = defaults
    draw(clock.last)
  } else if (new URLSearchParams(location.search).has('timeline')) {
    let frame = 0
    draw(clock.last)
    ;(window as any).advanceFrame = (capture: boolean) => {
      if ((window as any).takeSound) (window as any).takeSound.frameTime = frame / 60
      draw(clock.last + 1000 / 60)
      frame++
      return capture ? cnv.toDataURL('image/jpeg', 0.988).split(',')[1] : ''
    }
  } else renderer.setAnimationLoop(draw)
}
function failed(error: unknown) {
  renderer.setAnimationLoop(null)
  console.error(error)
  unavailable('객실을 불러오지 못했습니다. 게임 파일이 온전히 저장됐는지 확인해 주세요.')
}
begin().catch(failed)
