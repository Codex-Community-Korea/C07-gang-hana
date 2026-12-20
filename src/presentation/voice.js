const files = import.meta.glob('./voices/*.mp3', { eager: true, query: '?inline', import: 'default' })
export const voiceUrl = cue => files['./voices/' + String(cue).padStart(2, '0') + '.mp3']

export function narration(changed = () => {}) {
  const played = new Set()
  let current, timer, active
  function stop() {
    clearTimeout(timer)
    if (current) {
      current.pause()
      current = null
    }
    if (active) {
      active = undefined
      changed()
    }
  }
  function say(cue, delay = 0, once = false) {
    stop()
    if (!cue || (once && played.has(cue))) return
    active = cue
    changed()
    function start() {
      const clip = (current = new Audio(voiceUrl(cue)))
      clip.volume = 0.74
      clip.onplaying = () => {
        if (once && clip === current) played.add(cue)
      }
      clip.onended = clip.onerror = () => {
        if (clip === current) stop()
      }
      clip.play().catch(clip.onerror)
    }
    if (delay) timer = setTimeout(start, delay)
    else start()
  }
  return { say, stop, get active() { return active } }
}
