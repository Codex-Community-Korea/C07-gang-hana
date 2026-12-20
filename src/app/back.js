export function bindBack(node, back, signal) {
  node.addEventListener(
    'mousedown',
    (e) => {
      if (e.button !== 2) return
      e.preventDefault()
      e.stopPropagation()
      back()
    },
    { signal },
  )
}
