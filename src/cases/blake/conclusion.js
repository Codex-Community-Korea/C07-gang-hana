import { records, links } from './case.js'
import { exhibits } from './proof.js'
import { witnesses } from './witnesses.js'

export const slots = ['suspect', 'inference', 'first', 'second', 'motiveA', 'motiveB']
export const slotKinds = {
  suspect: '인물',
  inference: '추론',
  first: '진술',
  second: '물증',
  motiveA: '문서',
  motiveB: '문서',
}
const testimony = {
  R0: '로즈가 본 서재',
  R1: '칼을 뽑은 이유',
  M0: '마틴의 목격담',
  M1: '안경을 잃은 순간',
  B0: '비명 직후',
  B1: '집사가 본 출입',
}

export function collectCards(seen, heard, progress, traced) {
  const cards = {}
  for (const w of witnesses) {
    cards[w.id] = { kind: '인물', title: w.id === 'B' ? '집사' : w.title, detail: w.role }
    w.lines.forEach((line, i) => {
      const id = w.id + i
      if (heard.has(id)) cards[id] = { kind: '진술', title: testimony[id], detail: line, who: w.id }
    })
  }
  for (const [id, title, , , , detail] of exhibits) {
    if (!seen.has(id)) continue
    const note = records[id]?.observation
    cards[id] = {
      kind: 'LA'.includes(id) ? '문서' : '물증',
      title,
      detail: note && traced && !traced.has(id) ? note.join(' ') : detail,
    }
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

export function findings({ motive, blood, knife, rose, witness }) {
  const before = [
    '로즈가 문을 열었을 때, 문에 밀린 안경에는 이미 피가 묻어 있었다. 그 전에 경과 단둘이 있던 사람은 마틴 베일뿐이었다.',
  ]
  if (blood) before.push('안경테로 튄 핏방울을 거슬러 올라가면, 서 있던 경의 가슴에 닿는다.')
  if (knife) before.push('칼이 들어간 곳은 가슴 높이였다. 빠진 곳은 마루에서 겨우 한 뼘 위였다.')
  const after = []
  if (rose) after.push('로즈는 칼을 빼면 아버지가 다시 숨을 쉴 수 있으리라 믿었다.')
  if (witness) after.push('집사가 문간에 다다랐을 때는 이미 로즈의 손에 칼이 들려 있었다.')
  after.push(
    motive
      ? '로즈 명의의 수령증과 달리 구호금 800파운드는 마틴에게 갔다. 경은 이튿날 아침 그 횡령을 고발할 참이었다.'
      : '마틴이 경을 살해한 동기는 끝내 밝혀지지 않았다.',
  )
  return { before, after }
}
