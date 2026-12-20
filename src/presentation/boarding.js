export function progress(value) {
  const dial = document.getElementById('boarding')
  if (!dial) return
  dial.style.setProperty('--progress', value)
  dial.setAttribute('aria-valuenow', value)
}

export function afterPaint() {
  return new Promise(resolve => {
    if (document.hidden) setTimeout(resolve, 0)
    else requestAnimationFrame(() => setTimeout(resolve, 0))
  })
}

export function reveal() {
  const dial = document.getElementById('boarding')
  if (!dial) return
  progress(100)
  dial.classList.add('reveal')
  const fade = dial.getAnimations()[0]
  if (fade) fade.finished.then(() => { if (dial.classList.contains('reveal')) dial.hidden = true }, () => {})
  else dial.hidden = true
}

export function transfer(value) {
  const dial = document.getElementById('boarding')
  if (!dial) return
  dial.className = 'transfer'
  progress(value)
  dial.hidden = false
}
