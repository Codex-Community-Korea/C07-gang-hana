import * as T from 'three'
export function unavailable(message: string) {
  document.getElementById('boarding')?.remove()
  const splash = document.querySelector<HTMLElement>('#splash')!
  splash.hidden = false
  splash.classList.remove('desk')
  splash.style.zIndex = '1000'
  splash.style.backgroundColor = '#150e08'
  const info = document.createElement('p')
  info.setAttribute('role', 'alert')
  info.style.cssText = 'max-width:31em;margin:1em 1.5em 1em 0;font-size:clamp(15px,1.3vw,24px);line-height:1.8'
  info.textContent = message
  const retry = document.querySelector<HTMLButtonElement>('#start')!
  retry.removeAttribute('style')
  retry.hidden = false
  retry.before(info)
  retry.textContent = '다시 시작'
  retry.disabled = false
  retry.onclick = () => location.reload()
}

export function openDisplay() {
  const cnv = document.querySelector('canvas')!
  cnv.style.cssText = 'display:block;width:100vw;height:100vh'
  function openRenderer() {
    try {
      return new T.WebGLRenderer({ canvas: cnv, antialias: true, powerPreference: 'high-performance' })
    } catch (error) {
      unavailable('이 객실을 보려면 WebGL 2가 필요합니다. 브라우저의 그래픽 가속을 켠 뒤 다시 열어 주세요.')
      throw error
    }
  }
  const renderer = openRenderer()
  cnv.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    renderer.setAnimationLoop(null)
    unavailable('그래픽 연결이 끊겼습니다. 다시 시작하면 열차 객실에서 눈을 뜹니다.')
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.024
  const camera = new T.PerspectiveCamera(57, innerWidth / innerHeight, 0.012, 185)
  function resize() {
    renderer.setPixelRatio(
      Math.min(devicePixelRatio || 1, 1.5, Math.max(1, Math.sqrt(4200000 / (innerWidth * innerHeight)))),
    )
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  return { renderer, cnv, camera }
}
