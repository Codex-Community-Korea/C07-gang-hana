import { comparison, thoughts } from './dialogue.js'

export const records = {
  G: {
    no: 'I',
    name: '금테 안경',
    observation: ['안경다리에 MARTIN이라는 각인이 있다.', '한쪽 다리를 흰 실로 감아 수선했다.'],
    en: 'Spectacles',
    label: '문 뒤 마룻바닥',
    lines: ['마루에 떨어질 때 이미 테에 피가 묻어 있었다.', '잠시 뒤, 안경이 옆으로 밀렸다.'],
    short: '피 묻은 안경이 떨어진 뒤 옆으로 밀렸다.',
  },
  R: {
    no: 'V',
    name: '로즈 블레이크',
    en: 'Rose Blake',
    label: '블레이크 경의 딸',
    short: '아버지 곁에서 단검을 쥔 채 발견됐다.',
  },
  M: {
    no: 'II',
    name: '마틴 베일',
    en: 'Martin Vale',
    label: '블레이크 경의 비서',
    lines: ['네, 제 겁니다.', '저 흰 실이 보이시죠?', '아가씨한테서 칼을 빼앗으려다 떨어뜨렸습니다.'],
    short: '로즈를 말리다가 안경을 떨어뜨렸다고 했다.',
  },
  B: {
    no: 'III',
    name: '집사',
    en: 'The Butler',
    label: '식당에서 본 서재 문',
    lines: [
      '제가 나올 때 경은 살아 계셨고',
      '베일 씨와 단둘이셨죠. 식당에선 서재 문이',
      '보입니다. 문을 연 분은 로즈 아가씨뿐이에요.',
    ],
    short: '집사가 본 방문객은 로즈 한 사람뿐이었다.',
  },
  D: {
    observation: ['문 아래 황동판에 가느다란 흠집이 있다.', '마루에서 손가락 하나 높이다.'],
    no: 'IV',
    name: '서재 문',
    en: 'The Study',
    label: '문 밑의 황동판',
    lines: ['문 아래 황동판이 긁혔다.', '문이 안쪽으로 열린다.', '흠집은 마루에서 손가락 하나 높이에 있다.'],
    short: '문이 안쪽으로 열렸다.',
  },
  a: {
    no: 'A',
    name: '안경을 민 문',
    en: 'The Sweep',
    label: '금테 안경과 서재 문',
    lines: ['황동판의 흠집과 안경테가 지나간 길이 같다.', '이미 바닥에 있던 안경을 문이 밀었다.'],
    short: '문이 열리면서 안경을 밀었다.',
  },
  b: {
    no: 'B',
    name: '로즈의 입장',
    en: 'The Visitor',
    label: '안경을 민 문과 집사의 진술',
    lines: ['문을 연 사람은 로즈뿐이었다.', '그녀가 들어오기 전에 안경은 이미', '바닥에 떨어져 있었다.'],
    short: '로즈가 들어오기 전에 안경이 떨어졌다.',
  },
  c: {
    no: 'C',
    name: '어긋난 진술',
    en: 'A Discrepancy',
    label: '로즈의 입장과 마틴의 진술',
    lines: [
      '로즈가 들어오기도 전에 떨어진 안경이다.',
      '그녀에게서 칼을 빼앗으려다 떨어뜨렸다는',
      '마틴의 말은 앞뒤가 맞지 않는다.',
    ],
    short: '마틴은 안경을 언제 떨어뜨렸는지 속였다.',
  },
}
const ownership = { ids: ['G', 'M'], result: 'owner', question: '안경의 주인은 누구인가?' }
export const links = [
  { ids: ['G', 'D'], result: 'a', label: '두 흔적의 궤적', question: '무엇이 안경을 밀었을까?' },
  { ids: ['a', 'B'], result: 'b', label: '문이 열린 순간', question: '안경이 떨어진 건 언제일까?' },
  { ids: ['b', 'M'], result: 'c', label: '비서의 진술', question: '어느 대목이 앞뒤가 맞지 않지?' },
]
export const order = ['G', 'M', 'B', 'D', 'a', 'b', 'c']
export const match = (s, t) => links.find((q) => s !== t && q.ids.includes(s) && q.ids.includes(t))
export const compare = (a, b) =>
  thoughts[comparison(a, b)] || '두 기록만으로는 새로운 사실을 알아내기 어렵다.'
export function investigation(count = 0) {
  return {
    count,
    selected: '',
    target: '',
    view: 'G',
    page: 0,
    decision: -1,
    note: '',
    sweep: 0,
    review: false,
    cancel() {
      this.selected = ''
      this.target = ''
      this.decision = -1
      this.note = ''
      this.sweep = 0
      this.review = false
    },
    needsStatement(id) {
      if (!this.heard) return false
      if (id === 'R') return !this.heard.has('R0') && !this.heard.has('R1')
      return (id === 'M' || id === 'B') && !this.heard.has(id + '1')
    },
    needsTrace(id) {
      return !!this.traced && !!records[id]?.observation && !this.traced.has(id)
    },
    get identifying() {
      return this.lesson?.inscribed && !this.lesson.owner && this.seen?.has('G')
    },
    pick(id) {
      if (this.identifying && ['G', 'M', 'B', 'R'].includes(id)) {
        if (this.selected && this.selected !== id && !this.target) {
          this.target = id
        } else {
          const clear = this.selected === id
          this.cancel()
          this.view = id
          if (!clear) this.selected = id
        }
        return
      }
      if (this.needsStatement(id)) {
        this.cancel()
        this.view = id
        return
      }
      if (this.needsTrace(id) || this.needsTrace(this.selected)) {
        const pending = this.needsTrace(id) ? id : this.selected
        this.cancel()
        this.view = pending
        return
      }
      const first = this.selected
      if (this.target || !first || id === first) {
        const cancel = id === first && !this.target
        this.cancel()
        this.view = id
        this.selected = cancel ? '' : id
      } else {
        this.target = id
        this.note = ''
        this.decision = -1
        this.sweep = 0
        const rule = match(first, id)
        if (rule && links.indexOf(rule) < this.count) this.review = true
      }
    },
    get rule() {
      if (this.identifying)
        return ownership.ids.every((id) => id === this.selected || id === this.target) ? ownership : null
      return match(this.selected, this.target)
    },
    get correction() {
      const result = this.rule?.result
      if (result === 'b' && this.decision !== 0) return 38
      if (result === 'c' && this.decision !== 2) return this.decision === 0 ? 39 : 40
    },
    get available() {
      const entries = order.slice(0, 4 + this.count)
      if (this.seen) entries.splice(1, 0, 'R')
      return this.seen ? entries.filter((id) => (id !== 'G' && id !== 'D') || this.seen.has(id)) : entries
    },
    conclude() {
      const q = this.rule
      if (q === ownership) {
        this.lesson.owner = true
        this.cancel()
        this.view = 'M'
        return true
      }
      if (!q || links.indexOf(q) !== this.count) return false
      if (q.result === 'a' && this.sweep < 0.85) {
        this.note = '문을 조금 더 열어 두 흔적을 대조해 보자.'
        return false
      }
      const cue = this.correction
      if (cue) {
        this.note = thoughts[cue]
        return false
      }
      this.count++
      this.cancel()
      this.view = q.result
      return true
    },
    undo() {
      this.cancel()
      this.count = Math.max(0, this.count - 1)
      this.view = links[this.count - 1]?.result || 'G'
    },
  }
}
