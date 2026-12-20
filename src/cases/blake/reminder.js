export function recallClue({ phase, seen, heard, traced, progress, selected, rewinding, report }) {
  if (phase === 'door') return '열린 문 뒤가 잘 안 보이는군. 문을 닫아 보자.'
  if (phase === 'glasses') return '문 뒤에서 반짝이던 걸 살펴보자.'
  if (phase === 'link') return '안경다리에 새겨진 이름을 수첩의 인물 기록과 대조해 보자.'
  if (phase === 'question') return '안경을 언제 떨어뜨렸는지 주인에게 물어봐야겠다.'
  if (selected && !traced.has(selected)) return '조금 더 거슬러 보자. 처음엔 어디에 있었을까?'
  if (phase === 'search' && !rewinding) {
    if (!seen.has('D')) return '안경이 떨어진 자리 근처, 문 아래쪽을 살펴보자.'
    if (!heard.has('B1')) return '복도에서 누가 서재를 드나들었는지 집사에게 물어봐야겠다.'
    if (!seen.has('A') || !seen.has('L')) return '블레이크 경이 남긴 기록이 있을지도 몰라. 창가 책상을 살펴보자.'
  }
  if (!traced.has('G')) return '그 안경이 바닥에 떨어지던 순간으로 시간을 되감아 보자.'
  if (!traced.has('D')) return '문 아래 황동판에 무슨 일이 있었는지 시간을 되감아 보자.'
  if (rewinding && !progress) return '시계는 잠시 넣어 두고, 수첩에 남긴 두 궤적을 비교해 보자.'
  if (!progress) return '안경이 밀려난 방향과 문이 움직인 방향을 수첩에서 대조해 보자.'
  if (!heard.has('B1')) return '집사에게 서재 문을 연 사람이 누구였는지 물어봐야겠다.'
  if (progress === 1) return '문이 움직인 순간을 복도에서 지켜본 사람의 진술과 맞춰 보자.'
  if (progress === 2) return '로즈가 들어온 시각과 안경 주인의 진술이 서로 맞을까?'
  if (report && seen.has('A') !== seen.has('L')) return '돈의 행방이 궁금하다면 창가 책상을 한 번 더 살펴봐야겠다.'
  return report
    ? '언제 벌어진 일인지, 그때 누가 있었는지 뒷받침할 근거를 하나씩 찾자.'
    : '이제 수첩의 최종 보고서에 내 추론을 정리해 보자.'
}

export function reminderClock() {
  let previous = -1
  let idle = 0
  return {
    tick(dt, progress, exploring) {
      if (progress !== previous) {
        previous = progress
        idle = 0
      }
      if (exploring) idle += dt
      return exploring && idle >= 40
    },
    reset() {
      idle = 0
    },
  }
}
