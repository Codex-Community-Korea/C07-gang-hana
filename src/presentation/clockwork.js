const hours = 'XII I II III IV V VI VII VIII IX X XI'.split(' ')

function dial() {
  return `<g id="chapter-ring">
    <circle r="281" stroke="url(#rose)" stroke-width="6"/>
    <circle r="275" stroke="#ddc7aa" stroke-width="1"/>
    <circle r="269" stroke="#ddc7aa" stroke-width="10" pathLength="60" stroke-dasharray=".052 .948"/>
    <circle r="263" stroke="url(#rose)" stroke-width="1.25"/>
    ${hours.map((hour, i) => `<g transform="rotate(${30*i})">
      <path d="M0 -300V-263" stroke="#e2c8ac" stroke-width="1.3"/>
      <circle cy="-300" r="3.2" fill="url(#jewel)"/>
      <text y="-203" fill="url(#parchment)" text-anchor="middle" font-family="Times New Roman,serif" font-size="61" letter-spacing="-3">${hour}</text>
    </g>`).join('')}
  </g>`
}

function hand(name, length, width) {
  return `<svg class="${name}" viewBox="-300 -300 600 600">
    <g transform="scale(${width} ${length})" fill="url(#rose)" stroke="#ffebc9" stroke-width=".65">
      <path fill-rule="evenodd" d="M0 -272 L8 -252 L4 -240
        C5 -230 30 -218 26 -197 Q24 -185 13 -186
        Q38 -175 23 -161 Q14 -155 7 -165
        L7 -146 Q22 -128 6 -115 L3 -26 L7 -17 L7 31 L11 44 L6 51 L0 73 L-6 51 L-11 44 L-7 31 L-7 -17 L-3 -26 L-6 -115
        Q-22 -128 -7 -146 L-7 -165 Q-14 -155 -23 -161 Q-38 -175 -13 -186
        Q-24 -185 -26 -197 C-30 -218 -5 -230 -4 -240 L-8 -252Z
        M0 -226 Q-23 -206 0 -186 Q23 -206 0 -226Z
        M-8 -214 Q-29 -195 -12 -191 Q-5 -190 -8 -198Z
        M8 -214 Q29 -195 12 -191 Q5 -190 8 -198Z
        M0 -182 Q-17 -169 0 -153 Q17 -169 0 -182Z
        M0 -140 Q-15 -128 0 -119 Q15 -128 0 -140Z"/>
      <path d="M0 -114V-19 M0 -264V-232" stroke="#fff1cd" stroke-width="1.5"/>
    </g>
  </svg>`
}

function movement() {
  return `<div class="movement" aria-hidden="true">
    <svg width="0" height="0">
      <defs>
        <linearGradient id="rose" x2="1" y2=".65">
          <stop stop-color="#84594a"/><stop offset=".24" stop-color="#f6deb7"/>
          <stop offset=".43" stop-color="#b98267"/><stop offset=".65" stop-color="#ffe8c9"/>
          <stop offset=".8" stop-color="#be9279"/><stop offset="1" stop-color="#805648"/>
        </linearGradient>
        <linearGradient id="parchment" x2=".3" y2="1">
          <stop stop-color="#f2d8bb"/><stop offset="1" stop-color="#c1907c"/>
        </linearGradient>
        <radialGradient id="jewel" cx=".35" cy=".27" r=".75">
          <stop stop-color="#fffbe6"/><stop offset=".32" stop-color="#e0b991"/>
          <stop offset=".71" stop-color="#704834"/><stop offset="1" stop-color="#deb48b"/>
        </radialGradient>
        <radialGradient id="glint">
          <stop stop-color="#fffde2"/><stop offset=".14" stop-color="#ffe9ab"/>
          <stop offset="1" stop-color="#ffad44" stop-opacity="0"/>
        </radialGradient>
        ${dial()}
      </defs>
    </svg>
    ${[0, 1, 2, 3].map(i => `<svg class="depth" viewBox="-305 -305 610 610" style="animation-delay:-${i * 5 + 2}s">
      <use href="#chapter-ring" fill="none"/>
    </svg>`).join('')}
    <svg class="track" viewBox="-300 -300 600 600">
      <g transform="rotate(-90)" fill="none">
        <circle r="259" stroke="#140e0c" stroke-width="14"/>
        <circle r="259" stroke="#795d48" stroke-width="6"/>
        <circle class="elapsed" r="259" pathLength="100" stroke="#ffdf9e" stroke-width="6"/>
        <circle r="259" stroke="#201611" stroke-width="7" pathLength="120" stroke-dasharray=".095 .905"/>
        <circle r="265" stroke="url(#rose)" stroke-width="1"/>
        <circle r="253" stroke="url(#rose)" stroke-width="1"/>
      </g>
    </svg>
    <svg class="pointer" viewBox="-300 -300 600 600">
      <circle cy="-259" r="28" fill="url(#glint)"/>
      <path d="M0 -271 L5 -259 L0 -247 L-5 -259Z" fill="#fff3ca"/>
    </svg>
    ${hand('hour', .7, 1.04)}
    ${hand('minute', 1.15, .79)}
    <svg class="pivot" viewBox="-20 -20 40 40">
      <circle r="18" stroke="url(#rose)" stroke-width="2" fill="#241916"/>
      <circle r="13" stroke="#472919" fill="url(#jewel)"/>
      <circle r="6" stroke="#ffe8bd" fill="#54232a"/>
    </svg>
  </div>`
}

export const clockwork = {
  name: 'clockwork',
  transformIndexHtml(html) {
    return html.replace('<!-- escapement -->', movement())
  },
}
