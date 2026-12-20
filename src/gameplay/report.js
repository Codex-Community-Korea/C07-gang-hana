import { canConclude, collectCards, judge, slotKinds, slots } from '../cases/blake/conclusion.js'

export function createReport(seen, heard, progress, traced) {
  const placement = {}
  const sheet = {
    category: '추론',
    selected: '',
    error: '',
    reviewing: false,
    sealed: null,
    get cards() {
      return collectCards(seen, heard, progress(), traced)
    },
    get ready() {
      return canConclude(seen, heard, progress())
    },
    refresh() {
      if (this.sealed) return
      const cards = this.cards
      for (const key of slots) if (cards[placement[key]]?.kind !== slotKinds[key]) delete placement[key]
      this.selected = this.error = ''
      this.reviewing = false
    },
    snapshot() {
      return { ...placement }
    },
    card(source) {
      if (source.startsWith('slot:')) return placement[source.slice(5)]
      if (source.startsWith('card:')) return source.slice(5)
    },
    move(source, destination) {
      if (this.sealed || this.reviewing) return false
      const id = this.card(source)
      const cards = this.cards
      if (!id || !Object.hasOwn(cards, id)) return false
      const from = slots.find((slot) => placement[slot] === id)
      if (destination === 'remove') {
        if (!from) return false
        delete placement[from]
      } else {
        if (!destination.startsWith('slot:')) return false
        const to = destination.slice(5)
        if (!slots.includes(to) || to === from) return false
        if (cards[id].kind !== slotKinds[to]) {
          this.error = slotKinds[to] + ' 카드만 놓을 수 있다.'
          return false
        }
        if (from && placement[to]) placement[from] = placement[to]
        else if (from) delete placement[from]
        placement[to] = id
      }
      this.selected = this.error = ''
      return true
    },
    choose(key) {
      if (this.sealed) return
      if (key === 'revise') {
        this.reviewing = false
        return
      }
      if (this.reviewing) {
        if (key !== 'seal') return
        const result = judge(placement, seen, heard, progress())
        if (result.error) {
          this.error = result.error
          this.reviewing = false
        } else this.sealed = result
        return
      }
      this.error = ''
      if (key.startsWith('group:')) {
        this.category = key.slice(6)
        this.selected = ''
      } else if (key === 'review') {
        this.selected = ''
        if (!this.ready) this.error = '추론 기록을 먼저 마쳐야 한다.'
        else if (!slots.slice(0, 4).every((slot) => placement[slot]))
          this.error = '범인과 핵심 추론, 진술과 물증을 하나씩 놓아야 한다.'
        else this.reviewing = true
      } else if (key === this.selected) this.selected = ''
      else if (key.startsWith('slot:') && this.card(this.selected)) this.move(this.selected, key)
      else if (key.startsWith('slot:') && slots.includes(key.slice(5))) {
        this.selected = key
        const kind = slotKinds[key.slice(5)]
        if (kind !== '인물') this.category = kind
      } else if (key.startsWith('card:') && this.selected.startsWith('slot:') && !this.card(this.selected)) {
        this.move(key, this.selected)
      } else if (key === 'remove') this.move(this.selected, key)
      else this.selected = this.card(key) ? key : ''
    },
  }
  return sheet
}
