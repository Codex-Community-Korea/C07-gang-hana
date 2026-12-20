import { MathUtils, Vector3 } from 'three'
import { painted } from './folio/materials'
import { voiceUrl } from './voice'
import './chapter.css'

const exchange = [
  ['B', '블레이크가의 집사', '호손 탐정님, 와 주셔서 감사합니다. 블레이크 경께서 이 서재에서 살해되셨습니다.', 72, 6],
  ['M', '마틴 베일', '제가 봤습니다. 로즈 아가씨가 칼을 들고 있었어요.', 73, 4],
  ['R', '로즈 블레이크', '전 아버지를 도우려던 거예요. 제발 믿어 주세요.', 74, 4],
]
const thoughts = {
  75: '문 뒤에 뭔가 반짝이는군.',
  76: '안경다리에 이름이 새겨져 있군. 수첩을 보자.',
  77: '언제 떨어뜨렸는지 본인에게 물어봐야겠군.',
  78: '말만 들어서는 알 수 없겠어. 이제 그걸 써 볼까.',
}

export function chapter(panel, study, narrator, snd, heard, traced) {
  const { lens, props, walk } = study
  const origin = lens.clone()
  const point = new Vector3()
  const visited = new Set()
  panel.innerHTML = '<div><img alt=""><section><strong></strong><p></p></section><kbd>E　›</kbd></div><aside></aside>'
  const [speaker, hint] = panel.children
  const [portrait, words] = speaker.children
  let index = -1, age = 0, waiting = false, look = 0, asked = false, elapsed = 0
  let listening = false
  function think(cue) {
    narrator.say(cue, 0, true, { subtitle: thoughts[cue], muted: snd.muted || !voiceUrl(cue) })
  }
  function advance() {
    narrator.stop()
    index++
    age = 0
    if (index === exchange.length) {
      speaker.hidden = true
      origin.copy(lens)
      think(75)
      return
    }
    const [person, name, line, cue] = exchange[index]
    portrait.src = painted[person]
    words.firstChild.textContent = name
    words.lastChild.textContent = line
    speaker.hidden = false
    speaker.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 240 })
    listening = !snd.muted && !!voiceUrl(cue)
    if (listening) narrator.say(cue)
  }
  function guide(text) {
    if (hint.textContent !== text) hint.textContent = text
    hint.hidden = !text
    panel.hidden = speaker.hidden && hint.hidden
  }
  const lesson = {
    revealed: false,
    owner: false,
    inscribed: false,
    get guided() { return !this.owner || !heard.has('M1') },
    get allowTime() { return !this.guided },
    get introducedTime() { return waiting || traced.size > 0 },
    get opening() { return index >= 0 && index < exchange.length },
    get turning() { return index === exchange.length && look < 1 },
    get seeking() { return this.revealed && !this.inscribed && !this.turning },
    get phase() {
      if (this.opening) return 'dialogue'
      if (this.turning) return 'pan'
      if (!this.revealed) return 'door'
      if (!this.inscribed) return 'glasses'
      if (!this.owner) return 'link'
      if (this.guided) return 'question'
      if (traced.size) return 'done'
      return waiting ? 'watch' : 'search'
    },
    enter() {
      if (index < 0) advance()
    },
    reveal() {
      this.revealed = true
      origin.copy(lens)
      look = 0
    },
    aim(out) {
      return this.revealed ? props.glasses.getWorldPosition(out) : props.door.localToWorld(out.set(0.067, 1.085, 1.05))
    },
    ask() {
      if (!asked) {
        think(77)
        asked = true
      }
    },
    next() {
      if (this.opening && age > 0.17) advance()
    },
    inspect(id) {
      if (['G','D','K','F','L','A','medical'].includes(id)) visited.add(id === 'medical' ? 'K' : id)
    },
    tick(dt, visible, mode, hand, time) {
      if (!visible) {
        panel.hidden = true
        return
      }
      if (this.opening) {
        age += dt
        const line = exchange[index]
        if ((age >= line[4] && !narrator.active) || (listening && age > 1.65 && !narrator.active) || age > 12)
          advance()
        return guide('')
      }
      if (this.turning) {
        look = Math.min(1, look + dt * 0.83)
        const u = MathUtils.smoothstep(look, 0, 1)
        lens.position.copy(origin.position)
        lens.lookAt(this.aim(point))
        lens.quaternion.slerp(origin.quaternion, 1 - u)
        lens.aspect = innerWidth / innerHeight
        lens.updateProjectionMatrix()
        lens.updateMatrixWorld()
        if (look === 1) walk.align()
        return guide('')
      }
      if (mode === 'G' && !this.inscribed) {
        if (hand && Math.cos(hand.pose[1]) < -0.86) {
          this.inscribed = true
          think(76)
        } else return guide('안경 뒤집기　 F')
      }
      if (mode) return guide(mode === 'G' && !this.owner ? '수첩　 N' : '')
      if (!this.revealed) return guide('문 닫기　 클릭 또는 E')
      if (this.seeking) return guide('금테 안경　 클릭 또는 E')
      if (!this.owner) return guide('수첩　 N')
      if (this.guided) {
        this.ask()
        return guide('마틴 베일 심문　 I')
      }
      if (time.active) {
        waiting = true
        if (traced.size) return guide('')
        return guide(time.selected ? '휠 위로　 되감기' : '시간을 되감을 물건 선택　 E')
      }
      if (traced.size) return guide('')
      elapsed += dt
      if (!waiting && (visited.size >= 4 || (visited.size >= 2 && elapsed > 32) || elapsed > 65)) {
        waiting = true
        think(78)
      }
      guide(waiting ? '시간 조사　 Q' : '')
    },
  }
  return lesson
}
