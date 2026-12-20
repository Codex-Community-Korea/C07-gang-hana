import { text, line } from '../folio/materials'
import { device, leaf } from './print'

const key = 'vestige.preferences'
const steps = [.5, .75, 1, 1.25, 1.5, 2]

export function preferencesPage(img, prefs, allowFull) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved) {
      prefs.muted = saved.muted === true
      prefs.fullscreen = allowFull && saved.fullscreen === true
      if (steps.includes(saved.sensitivity)) prefs.sensitivity = saved.sensitivity
    }
  } catch {}

  const base = leaf(img, false)
  text(base, 'PREFERENCES', 254, 99, 16, '#802321', 'center', 'Caslon', 3)
  text(base, '설정', 254, 163, 42, '#211c19', 'center', 'FolioKR', 6)
  device(base, 198)
  const rows = [
    ['소리', () => prefs.muted ? '꺼짐' : '켜짐', () => prefs.muted = !prefs.muted],
    ['시점 감도', () => Math.round(prefs.sensitivity*100)+'%', direction => {
      const i = steps.indexOf(prefs.sensitivity)
      prefs.sensitivity = steps[(i+direction+steps.length) % steps.length]
    }],
  ]
  if (allowFull) rows.push([
    '시작 시 화면', () => prefs.fullscreen ? '전체 화면' : '창 모드',
    () => prefs.fullscreen = !prefs.fullscreen,
  ])
  return {
    base,
    settings: rows.map(([label, value, adjust], i) => ({
      y: 322 + (i-(rows.length-1)/2)*72,
      label,
      value,
      change(direction) {
        adjust(direction)
        try { localStorage.setItem(key, JSON.stringify(prefs)) } catch {}
      },
    })),
  }
}

export function setting(c, row, hot) {
  const { y, label, value } = row
  const color = hot ? '#862018' : '#211c19'
  if (hot) {
    c.fillStyle = '#8d3c1814'
    c.fillRect(67,y-31,377,62)
  }
  line(c,70,y+35,438,y+35,'#72422477',.8)
  text(c,label,81,y+8,24,color)
  text(c,value(),351,y+8,22,color,'center')
  for (const side of [-1,1]) {
    c.save()
    c.translate(351+side*(hot ? 79 : 72),y)
    c.scale(side,1)
    c.fillStyle = '#802321'
    c.fill(new Path2D('M7 0L-5 -7L-2 0L-5 7Z'))
    c.restore()
  }
}
