const tau = Math.PI * 2
const round = n => +n.toFixed(2)
const polar = (r, a) => round(r * Math.cos(a)) + ' ' + round(r * Math.sin(a))
const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('')

function metal(id, stops, angle) {
  return `<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)">
    ${stops.map((color, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="#${color}"/>`).join('')}
  </linearGradient>`
}

function wheel(teeth) {
  const r = teeth * 2.5
  const edge = repeat(teeth, i => {
    const at = (d, t) => polar(r + d, tau * (i + t) / teeth)
    return `${i ? 'L' : 'M'}${at(-2.9, -.32)} L${at(2.3, -.16)} ${at(2.3, .16)} ${at(-2.9, .32)}`
  })
  const spokes = teeth % 3 === 1 ? 4 : teeth < 34 ? 6 : 5
  const cutouts = repeat(spokes, i => {
    const a = tau * i / spokes, b = a + tau / spokes
    const hi = round(r * .77), lo = round(r * .34)
    const hole = round(r * .137)
    if (teeth % 2 || teeth === 24) return `M${polar(.57*r,a)}m-${hole} 0a${hole} ${hole} 0 1 0 ${2*hole} 0a${hole} ${hole} 0 1 0 ${-2*hole} 0Z`
    return `M${polar(hi, a + .17)} A${hi} ${hi} 0 0 1 ${polar(hi, b - .17)}
      Q${polar(hi,b-.075)} ${polar(hi*.9,b-.08)} L${polar(lo*1.2,b-.16)}
      Q${polar(lo,b-.18)} ${polar(lo,b-.34)} A${lo} ${lo} 0 0 0 ${polar(lo,a+.34)}
      Q${polar(lo,a+.18)} ${polar(lo*1.2,a+.16)} L${polar(hi*.9,a+.08)} Q${polar(hi,a+.075)} ${polar(hi,a+.17)}Z`
  })
  return `<path id="wheel${teeth}" fill-rule="evenodd" d="${edge}Z${cutouts}"/>`
}

function mechanism() {
  const sizes = new Set()
  function gear(x, y, teeth, finish, speed = 1, phase = 0) {
    sizes.add(teeth)
    const r = teeth * 2.5
    const ref = '#wheel' + teeth
    const rotor = `<g transform="translate(${round(x)} ${round(y)})">
      <g transform="rotate(${round(phase * 360 / teeth)})">
        <g class="rotor" style="animation-duration:${teeth * .55}s;animation-direction:${speed < 0 ? 'reverse' : 'normal'}">
          <use href="${ref}" y="5" fill="#130e0c" stroke="#1c110c" stroke-width="2"/>
          <use href="${ref}" y="2.5" fill="#47332a" stroke="#231814"/>
          <use href="${ref}" fill="url(#${finish})" stroke="url(#bevel)" stroke-width="1.4"/>
          <circle r="${r * .83}" fill="none" stroke="#190e09" opacity=".65"/>
          <circle r="${r * .85}" fill="none" stroke="#fff0bf" stroke-width=".7" opacity=".6"/>
          <circle r="${r * .28}" fill="#261710" stroke="url(#bevel)" stroke-width="2"/>
          <circle r="${r * .21}" fill="url(#brass)" stroke="#180f08"/>
          <circle r="${r * .117}" fill="url(#steel)" stroke="#26160c"/>
          <path d="M${-r*.093} 0h${r*.186}" stroke="#130f0c" stroke-width="1.8"/>
        </g>
      </g>
    </g>`
    return { x, y, teeth, speed, phase, rotor }
  }
  // At the pitch point a tooth on one wheel meets a gap on its neighbour.
  function mesh(parent, degrees, teeth, finish) {
    const a = degrees / 360
    const spacing = (teeth + parent.teeth) * 2.5
    const x = parent.x + Math.cos(tau * a) * spacing
    const y = parent.y + Math.sin(tau * a) * spacing
    const phase = (a * parent.teeth - parent.phase + (a + .5) * teeth - .5) % 1
    return gear(x, y, teeth, finish, -parent.speed, phase)
  }
  const left = gear(-219, 79, 48, 'steel')
  const top = mesh(left, -92, 28, 'brass')
  const right = gear(188, -86, 40, 'brass', -1)
  const lower = mesh(right, 72, 30, 'steel')
  const outer = [
    left, top, mesh(top, -29, 34, 'steel'), mesh(top, 192, 16, 'steel'), mesh(left, 148, 19, 'brass'),
    right, lower, mesh(lower, 134, 25, 'brass'), mesh(right, -16, 21, 'steel'), mesh(lower, 18, 13, 'brass'),
  ]
  const centre = gear(0, 0, 14, 'brass')
  const crown = mesh(centre, -82, 26, 'brass')
  const bottom = mesh(centre, 94, 24, 'steel')
  const inside = [
    centre, crown, bottom, mesh(crown, 157, 16, 'steel'), mesh(bottom, 204, 20, 'brass'),
    mesh(crown, 31, 18, 'steel'), mesh(bottom, -14, 18, 'brass'),
  ]
  const render = wheels => wheels.map(w => w.rotor).join('')
  return { paths: [...sizes].map(wheel).join(''), outer: render(outer), inside: render(inside) }
}

const hours = 'XII I II III IV V VI VII VIII IX X XI'.split(' ')
function movement() {
  const gears = mechanism()
  return `<svg class="movement" viewBox="-500 -350 1000 700" aria-hidden="true">
    <defs>
      ${metal('brass', ['462412','a66328','ffdf97','ad7132','5e3117','cf9958','fff2c0','905322'], 38)}
      ${metal('steel', ['211e21','655c58','c9c1ad','766f66','2d2c31','686568','b4a48e'], 51)}
      ${metal('bevel', ['ffecc9','c29461','4b2c1d','140e0c','936234'], 48)}
      ${metal('ivory', ['fffad9','edcc90','fff1ca','a87338'], 60)}
      <radialGradient id="dial"><stop stop-color="#483328"/><stop offset="1" stop-color="#100e11"/></radialGradient>
      <radialGradient id="spark"><stop stop-color="#fffce3"/><stop offset=".15" stop-color="#fff2ab" stop-opacity=".94"/><stop offset=".4" stop-color="#ffc156" stop-opacity=".32"/><stop offset="1" stop-color="#ffb252" stop-opacity="0"/></radialGradient>
      <clipPath id="aperture"><circle r="150"/></clipPath>
      ${gears.paths}
    </defs>
    <g class="outside">${gears.outer}</g>
    <g class="dial">
      <circle r="218" fill="#100908" opacity=".65"/>
      <circle r="205" fill="url(#dial)" stroke="#130b08" stroke-width="11"/>
      <circle r="207" fill="none" stroke="url(#brass)" stroke-width="11"/>
      <circle r="211" fill="none" stroke="url(#ivory)" stroke-width="1.7"/>
      <circle r="201" fill="none" stroke="#592c15" stroke-width="3"/>
      <circle r="199" fill="none" stroke="url(#ivory)" stroke-width="1.3"/>
      <g clip-path="url(#aperture)">
        ${gears.inside}
        <path d="M-159 -58 Q-52 -63 13 -99 Q87 -125 154 -40 M-151 29 Q-105 31 -7 95 Q74 129 160 42" stroke="#140c09" stroke-width="13" fill="none"/>
        <path d="M-159 -61 Q-52 -66 13 -102 Q87 -128 154 -43 M-151 26 Q-105 28 -7 92 Q74 126 160 39" stroke="url(#brass)" stroke-width="7" fill="none"/>
        <g fill="#591424" stroke="url(#ivory)" stroke-width="3">
          <circle cx="14" cy="-99" r="8"/><circle cx="-7" cy="95" r="8"/>
        </g>
      </g>
      <circle r="150" fill="none" stroke="url(#brass)" stroke-width="7"/>
      <circle r="155" fill="none" stroke="#daac69" stroke-width=".8"/>
      <circle r="186" fill="none" stroke="#daac69" stroke-width=".8"/>
      ${repeat(12, i => `<g transform="rotate(${30*i})">
        <text text-anchor="middle" y="-161" fill="url(#ivory)" font-family="Times New Roman,serif" font-size="31" style="letter-spacing:-1.7px">${hours[i]}</text>
        <path d="M-3 -151l3 -6 3 6 -3 6Z" fill="url(#ivory)"/>
      </g>`)}
      <g transform="rotate(-90)" fill="none">
        <circle r="192" stroke="#6c5235" stroke-width="8"/>
        <circle class="elapsed" r="192" pathLength="100" stroke="#ffda83" stroke-width="8"/>
        <circle r="192" pathLength="120" stroke="#20150e" stroke-width="9" stroke-dasharray=".12 .88"/>
      </g>
      <g stroke="url(#ivory)" fill="#211b1a" stroke-width="2">
        <path transform="rotate(-58)" fill-rule="evenodd" d="M0 -139 Q5 -121 15 -111 Q25 -95 7 -83 L5 -20 L9 20 L0 36 L-9 20 L-5 -20 L-7 -83 Q-25 -95 -15 -111 Q-5 -121 0 -139 M0 -109a9 9 0 1 0 0 18a9 9 0 1 0 0 -18"/>
        <g class="minute">
          <path fill-rule="evenodd" d="M0 -191 L7 -151 L5 -143 Q24 -127 5 -111 L3 -20 L7 29 L0 52 L-7 29 L-3 -20 L-5 -111 Q-24 -127 -5 -143 L-7 -151 Z M0 -135a8 8 0 1 0 0 16a8 8 0 1 0 0 -16"/>
          <path d="M0 -109V-16" stroke="#e0a655" stroke-width="1.6"/>
          <circle class="glint" cy="-192" r="38" fill="url(#spark)" stroke="none"/>
          <path d="M0 -201 L5 -192 L0 -182 L-5 -192Z" fill="#fffce4"/>
        </g>
      </g>
      <circle r="16" fill="url(#brass)" stroke="#26190e" stroke-width="2"/>
      <circle r="9" fill="url(#steel)" stroke="#4b210e"/>
      <circle r="5" fill="#801f18" stroke="#ffdf9b"/>
      <circle class="glint" r="52" fill="url(#spark)" opacity=".63"/>
    </g>
    <g class="apparitions" fill="#fff4cc" font-family="Times New Roman,serif" text-anchor="middle">
      <text transform="translate(-258 -117) rotate(-15) scale(.8 1)" font-size="89">XI</text>
      <text transform="translate(247 3) rotate(-21) scale(.74 1)" font-size="76">III</text>
      <text transform="translate(-97 260) rotate(-26) scale(.81 1)" font-size="83">VII</text>
    </g>
  </svg>`
}

export const clockwork = {
  name: 'clockwork',
  transformIndexHtml(html) {
    return html.replace('<!-- escapement -->', movement())
  },
}
