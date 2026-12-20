const marks = {
  recall: 'M16 2 Q18 13 28 16 Q18 19 16 30 Q14 19 4 16 Q14 13 16 2Z M24 4v6m-3-3h6',
  primary: 'M3 16H29M21 9L29 16 21 23 M7 12l4 4-4 4',
  turn: 'M4 15C4 7 28 6 28 16S7 25 4 19 M4 25v-6h6 M15 5l5-2v25l-5 1z',
  read: 'M21 21l8 8 M22 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M8 13h10 M13 8v10',
  tr: 'M3 8h17M11 4v4M16 8Q14 18 4 22 M7 11Q9 16 16 19M15 28l7-16 7 16M18 23h8',
  narrate: 'M4 13h5l7-6v18l-7-6H4z M20 11q5 5 0 10M24 7q9 9 0 18',
  stop: 'M10 8v16M13 8v16M19 8v16M22 8v16',
  back: 'M12 6L3 15l9 9M4 15h16q8 0 8 7v4M7 15l6-5',
  next: 'M4 16h21m-9-8 9 8-9 8M29 7v18',
  notes: 'M16 8Q9 4 3 6v19q7-2 13 2 6-4 13-2V6q-6-2-13 2v19M6 10q4-1 7 1M6 14q4-1 7 1M19 11q3-2 7-1',
  pause: 'M16 2l12 7v14l-12 7-12-7V9zM13 11v10M19 11v10',
  clock: 'M16 7a11 11 0 1 0 .1 0 M13 2h6v3h-6zM16 10v8l6 3M5 9l3-3',
  witness: 'M8 9Q2 11 3 23h9v-9H7q0-2 3-4zM23 9q-6 2-5 14h9v-9h-5q0-2 3-4z',
  mouse: 'M16 3a9 9 0 0 0-9 9v8a9 9 0 0 0 18 0v-8a9 9 0 0 0-9-9v11M7 14h18M11 11l1-3',
  wheel: 'M16 2l-4 4m4-4 4 4M16 30l4-4m-4 4-4-4M12 12a4 4 0 1 1 8 0v8a4 4 0 1 1-8 0z M12 16h8',
  rewind: 'M15 7v18L3 16z M28 7v18L16 16z',
  play: 'M9 6v20l16-10z',
}

export function glyph(id) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    marks[id] +
    '"/></svg>'
  )
}

export function command(id, key, label, mark = id) {
  return (
    '<button id="' +
    id +
    '" aria-keyshortcuts="' +
    (key === '우클릭' ? 'Backspace' : key === '→' ? 'ArrowRight' : key) +
    '">' +
    glyph(mark) +
    '<span>' +
    label +
    '</span><kbd>' +
    key +
    '</kbd></button>'
  )
}

export function legend(items) {
  return items
    .map(
      ([mark, key, label]) =>
        '<span>' + label + glyph(mark) + '<kbd>' + key + '</kbd></span>',
    )
    .join('')
}

export function pointLabel(label, name, x, y) {
  if (label.textContent !== name) {
    label.replaceChildren()
    if (name) {
      const text = document.createElement('span')
      text.textContent = name
      label.append(text)
    }
  }
  if (!name) return
  label.style.left = x + 'px'
  label.style.top = y + 'px'
  label.classList.toggle('right', x < Math.min(290, innerWidth * 0.45))
  label.classList.toggle('above', y > innerHeight * 0.69)
}
