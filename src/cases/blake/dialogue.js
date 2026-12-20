export const greetings = { R: 3, M: 8, B: 13 }
export const answers = { R0: 5, R1: 7, M0: 10, M1: 12, B0: 15, B1: 17 }
export const questions = { R0: 4, R1: 6, M0: 9, M1: 11, B0: 14, B1: 16 }

export const thoughts = {
  19: '집사는 로즈가 칼을 쥔 걸 봤지. 찌르는 순간도 봤던가?',
  20: '베일의 안경인 건 확실해. 한데 언제 떨어뜨렸지?',
  21: '누가 드나들었는지는 알겠군. 그럼 이 흠집은?',
  22: '베일은 칼 얘기만 했지. 발밑엔 뭐가 있었을까?',
  23: '식당에서라면… 문 뒤 마룻바닥까지 보이긴 어려웠겠군.',
  24: '베일의 말을 믿기 전에… 그 문을 누가 열었지?',
  25: '안경테가 움직인 길은 충분히 살폈어. 문에 손을 댄 건 누구지?',
  26: '황동판 덕에 경위는 알았지. 사람 이름까지 새겨 뒀을 리는 없고.',
  27: '로즈가 들어왔을 땐 이미 떨어져 있었지. 누가 달리 말했더라?',
  28: '집사 말을 두 번 적었군. 증인은 한 사람인데.',
  29: '문이 열린 때는 알아. 그 순서대로라면 누구 말이 어긋나지?',
  30: '순서는 맞아. 그럼 진술과도 맞아떨어질까?',
  31: '안경으로 베일의 거짓말은 밝혔어. 경은 어떻게 다치셨지?',
  32: '베일이 어디서 거짓말했는지는 알아. 어째서인지는 아직이군.',
  33: '집사는 비명을 듣고 달려왔지. 그전에 뭘 놓쳤을까?',
  34: '문으로 안경 얘기는 풀렸어. 아직 칼이 남았군.',
  35: '또 그 흠집이군. 같은 자리를 맴돌고 있어.',
  36: '안경이 떨어진 때를 속이긴 했어. 그가 찔렀다는 것까지 입증할 수 있을까?',
  37: '튀었다고? 아니… 테가 마룻바닥에서 떨어지질 않았어.',
  38: '로즈가 들어온 뒤라고? 그럼 누가 문을 한 번 더 열었지?',
  39: '흰 실로 기운 저 자리… 베일의 안경은 맞아.',
  40: '실은 이렇게 빤히 보이잖나. 그다음에 뭐랬지?',
  41: '테가 밀려나기 전에… 이미 뭐가 묻어 있었지?',
  42: '흠집이나 실 한 가닥으로는 경이 언제 피를 흘렸는지 알 수 없어.',
  43: '상처는 하나야. 칼이 빠진 자리는 왜 그리 낮았을까?',
  44: '집사가 본 건 마지막뿐이야. 칼날 자체는 어땠지?',
  45: '집사가 나올 때 경은 살아 계셨어. 누가 남았더라?',
  46: '자꾸 집사가 본 광경만 떠오르는군. 칼이 들어간 순간엔 누가 있었지?',
  47: '경은 아침에 누구를 찾아갈 작정이셨지?',
  48: '수령증엔 이름이 있어. 은행이 실제로 돈을 건넨 건 누구지?',
  49: '여전히 잘 가는군.',
  50: '멈춘 건 내 시계뿐이군.',
  51: '벽시계 소리는 들리는데. 이건 왜 멎었지?',
  52: '아, 이 낡은 모포. 지난번 여행에도 챙겼지.',
  53: '블레이크 저택 일은 이쯤 하지. 이제 모로펜이야.',
}

const pairs = {
  BM: 19,
  GM: 20,
  BD: 21,
  DM: 22,
  BG: 23,
  Ma: 24,
  Ga: 25,
  Da: 26,
  Gb: 27,
  Bb: 28,
  Db: 29,
  ab: 30,
  Gc: 31,
  Mc: 32,
  Bc: 33,
  Dc: 34,
  ac: 35,
  bc: 36,
}
export const comparison = (a, b) => pairs[[a, b].sort().join('')]

export function comparisonVoice(a, b, progress) {
  const cue = comparison(a, b)
  if (progress >= 1 && [21, 22, 23].includes(cue)) return
  if (progress >= 2 && [20, 24, 25, 26].includes(cue)) return
  if (progress >= 3 && cue <= 30) return
  return cue
}

export function reportVoice({ suspect, inference, first, second, motiveA, motiveB }, cards) {
  const evidence = [first, second]
  if (suspect === 'R' && cards.K) return 43
  if (suspect !== 'M') return 45
  if (!['b', 'c'].includes(inference)) return 41
  if (evidence.includes('K')) return 44
  if (!evidence.includes('B1')) return 46
  if (!evidence.some(id => id === 'F' || id === 'G')) return 42
  const documents = [motiveA, motiveB]
  if (documents.includes('A') && documents.includes('L')) return
  if (motiveA || motiveB) {
    if (cards.A && cards.L) return 48
    if (cards.L) return 47
  }
}
