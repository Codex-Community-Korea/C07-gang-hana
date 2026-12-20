import { records, links } from './case.js'
import { exhibits } from './proof.js'
import { witnesses } from './witnesses.js'

export const slots = ['suspect', 'inference', 'first', 'second', 'motiveA', 'motiveB']
const testimony = {
  R0: '로즈가 본 서재',
  R1: '칼을 뽑은 이유',
  M0: '마틴의 목격담',
  M1: '안경을 잃은 순간',
  B0: '비명 직후',
  B1: '집사가 본 출입',
}

export function collectCards(seen, heard, progress) {
  const cards = {}
  for (const w of witnesses) {
    cards[w.id] = { kind: '인물', title: w.id === 'B' ? '집사' : w.title, detail: w.role }
    w.lines.forEach((line, i) => {
      const id = w.id + i
      if (heard.has(id)) cards[id] = { kind: '진술', title: testimony[id], detail: line, who: w.id }
    })
  }
  for (const [id, title, , , , detail] of exhibits) {
    if (seen.has(id)) cards[id] = { kind: 'LA'.includes(id) ? '문서' : '물증', title, detail }
  }
  for (const { result } of links.slice(0, progress)) {
    const { name, short } = records[result]
    cards[result] = { kind: '추론', title: name, detail: short }
  }
  return cards
}

export function canConclude(seen, heard, progress) {
  return progress === links.length && seen.has('G') && seen.has('D') && heard.has('B1') && heard.has('M1')
}

export function judge(placement, seen, heard, progress) {
  if (!canConclude(seen, heard, progress)) return { error: '수첩의 추론이 아직 끝나지 않았다.' }
  const cards = collectCards(seen, heard, progress)
  const ids = slots.map((slot) => placement[slot]).filter(Boolean)
  if (ids.some((id) => !Object.hasOwn(cards, id)) || new Set(ids).size !== ids.length)
    return { error: '수첩의 기록과 일치하지 않는다.' }
  const { suspect, inference, first, second, motiveA, motiveB } = placement
  if (!suspect || !inference || !first || !second) return { error: '범인과 핵심 추론, 두 근거가 필요하다.' }
  const grounds = [first, second]
  if (
    suspect !== 'M' ||
    !['b', 'c'].includes(inference) ||
    !grounds.includes('B1') ||
    !grounds.some((id) => id === 'G' || id === 'F')
  )
    return { error: '이 근거로는 범행 시점과 그때 방에 있던 사람을 함께 입증할 수 없다.' }
  const motive = [motiveA, motiveB]
  if ((motiveA || motiveB) && !(motive.includes('A') && motive.includes('L')))
    return { error: '동기를 입증하기 어렵다. 보류하거나 근거를 바꿀 수 있다.' }
  return {
    motive: !!motiveA,
    blood: seen.has('F'),
    knife: seen.has('K'),
    rose: heard.has('R1'),
    witness: heard.has('B0'),
  }
}
