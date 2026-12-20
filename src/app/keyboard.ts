export interface KeyboardContext {
  blocked(): boolean
  stage(): string
  full: HTMLElement
  skipWake(): void
  begin(): void
  inquiry(k: string): boolean
  pause(): void
  canBack(): boolean
  back(): void
  studyReady(): boolean
  walking(): boolean
  leaveLook(): boolean
  transcript(): void
  interview(): void
  journal(): void
  enterStudy(): void
  pressed: Set<string>
  reading(): boolean
  dismiss(clearParent: boolean): void
  audio(): void
  book(id: string): void
  toggleHud(): void
  item(): string
  use(): void
  returning(): boolean
  flip(): void
  canRead(): boolean
  translate(): void
  more(): void
  blur(): void
}

export function bindKeyboard(c: KeyboardContext) {
  const events = new AbortController()
  const options = { signal: events.signal }
  window.addEventListener(
    'keydown',
    (e) => {
      if (c.blocked()) return
      const k = e.code,
        stage = c.stage()
      if (k === 'Escape') e.preventDefault()
      if (stage === 'title' && (k === 'Enter' || k === 'Space')) {
        if (e.target !== c.full && !document.querySelector('[role=alert]')) {
          e.preventDefault()
          c.begin()
        }
        return
      }
      if (stage === 'wake' && k === 'Escape') return c.skipWake()
      if (['photo', 'title', 'wake'].includes(stage) || e.repeat) return
      if (c.inquiry(k)) {
        e.preventDefault()
        return
      }
      if (k === 'KeyP') {
        e.preventDefault()
        return c.pause()
      }
      if (k === 'Escape') {
        if (c.canBack()) c.back()
        return
      }
      if (stage === 'memory' && c.studyReady()) {
        if (c.walking()) {
          if (k === 'KeyT') return c.transcript()
          if (k === 'KeyL' && c.leaveLook()) return
          if (k === 'KeyI') return c.interview()
          if (k === 'KeyN') return c.journal()
        }
        if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyC', 'Enter'].includes(k)) {
          c.enterStudy()
          c.pressed.add(k)
        }
        return
      }
      if (stage !== 'room') return
      if (k === 'KeyL' && c.leaveLook()) return
      if (k === 'Space') e.preventDefault()
      if (c.reading()) {
        if (k === 'KeyN' || k === 'KeyR') c.dismiss(k === 'KeyN')
        return
      }
      c.pressed.add(k)
      switch (k) {
        case 'KeyM':
          return c.audio()
        case 'KeyN':
          return c.book('notes')
        case 'F1':
          e.preventDefault()
          return c.book('help')
        case 'KeyH':
          return c.toggleHud()
        case 'Space':
          if (!c.item()) c.back()
          return
        case 'KeyE':
          return c.use()
      }
      if (!c.item() || c.returning()) return
      if (k === 'KeyF') return c.flip()
      if (!c.canRead()) return
      if (k === 'KeyR') c.book(c.item())
      if (k === 'KeyT') c.translate()
      if (k === 'ArrowRight' || k === 'ArrowLeft') c.more()
    },
    options,
  )
  window.addEventListener('keyup', (e) => c.pressed.delete(e.code), options)
  window.addEventListener(
    'blur',
    () => {
      c.pressed.clear()
      c.blur()
    },
    options,
  )
  return () => events.abort()
}
