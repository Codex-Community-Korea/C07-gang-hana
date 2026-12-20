export const exhibits = [
  [
    'G',
    '금테 안경',
    '열린 문 뒤 마룻바닥',
    [2.548, 0.022, -0.329],
    0.16,
    '안경다리를 흰 실로 수선했다. 안경이 떨어질 때 이미 테에 피가 묻어 있었다. 잠시 뒤 안경이 옆으로 밀렸다.',
  ],
  [
    'D',
    '서재 문',
    '문 아래 황동판',
    [2.78, 0.99, -0.27],
    0.575,
    '서재 문은 안쪽으로 열린다. 문 아래 황동판의 긁힌 자국은 안경테와 높이가 같다.',
  ],
  [
    'F',
    '마루의 핏자국',
    '러그와 문 사이',
    [3.06, 0.009, 0.463],
    0.25,
    '피가 안경테에 튄 건 안경이 바닥에 떨어지기 전이다. 핏방울이 튄 곳은 경의 가슴 높이였다.',
  ],
  [
    'K',
    '단검과 검시서',
    '러그 위의 증거 받침',
    [0.874, 0.073, 0.928],
    0.41,
    '가슴의 상처는 하나다. 칼은 서 있는 사람의 가슴 높이에서 들어갔다. 칼이 빠진 높이는 마루에서 한 뼘 남짓이다.',
  ],
  [
    'L',
    '경찰에게 쓴 편지',
    '창가 책상 오른쪽',
    [-2.178, 0.823, -0.91],
    0.214,
    '경은 로즈의 수령증을 문제 삼았다. 딸은 돈을 받은 적이 없었다. 경은 이튿날 은행 전표와 장부를 경찰에 낼 작정이었다.',
  ],
  [
    'A',
    '구호 기금 장부',
    '장부 밑으로 삐져나온 종이',
    [-2.183, 0.855, -0.498],
    0.311,
    '베이어홀트 은행 이체 전표 714호. 구호 기금 800파운드를 받은 사람은 비서 마틴이다. 근거로 붙인 수령증에는 로즈의 이름이 있다.',
  ],
]
export const questions = [
  {
    id: 'injury',
    prompt: '경이 상처를 입은 때는?',
    choices: [
      { id: 'closing', label: '로즈가 들어와 문을 닫을 때' },
      { id: 'before-entry', label: '로즈가 문을 열기 전' },
      { id: 'after-butler', label: '집사가 문턱에 선 뒤' },
    ],
    correct: 'before-entry',
    feedback: '문이 열려 안경이 밀리기 시작한 지점에 무엇이 묻었는지 확인하자.',
  },
  {
    id: 'timing-proof',
    prompt: '그 순서를 뒷받침하는 물증은?',
    choices: [
      { id: 'scratch', label: '황동판에 긁힌 자국이 있다' },
      { id: 'thread', label: '안경을 흰 실로 수선했다' },
      { id: 'blood', label: '문이 밀기 전부터 테에 피가 묻어 있었다' },
    ],
    correct: 'blood',
    feedback:
      '흠집은 지나간 길을, 수선한 실은 안경 주인을 알려 준다. 경의 상처와 직접 이어지는 흔적이 필요하다.',
  },
  {
    id: 'rose',
    prompt: '로즈는 단검으로 무슨 일을 했나?',
    choices: [
      { id: 'withdraw', label: '누워 있던 아버지의 가슴에서 뽑았다' },
      { id: 'stab', label: '서 있던 아버지를 찔렀다' },
      { id: 'second-wound', label: '넘어진 아버지를 다시 찔렀다' },
    ],
    correct: 'withdraw',
    feedback: '상처는 하나뿐이다. 칼끝이 들어갈 때와 나올 때의 높이를 비교하자.',
  },
  {
    id: 'knife-proof',
    prompt: '로즈의 말을 무엇으로 확인했나?',
    choices: [
      { id: 'engraving', label: '안경의 각인과 마틴의 진술' },
      { id: 'height', label: '칼이 들어갈 때와 빠질 때의 높이' },
      { id: 'scream', label: '비명과 열린 문' },
    ],
    correct: 'height',
    feedback: '집사는 마지막 장면만 봤다. 누가 어떤 자세로 칼을 움직였는지 보여 주는 사물을 떠올리자.',
  },
  {
    id: 'attacker',
    prompt: '블레이크 경을 찌른 사람은?',
    choices: [
      { id: 'rose', label: '로즈 블레이크' },
      { id: 'butler', label: '집사' },
      { id: 'martin', label: '마틴 베일' },
    ],
    correct: 'martin',
    feedback: '집사가 마지막으로 차를 두고 나갔을 때 살아 있던 경과 누가 남았을까?',
  },
  {
    id: 'opportunity',
    prompt: '그 사람을 지목한 이유는?',
    choices: [
      { id: 'alone', label: '경이 찔릴 때 방 안에 둘만 있었다' },
      { id: 'heard', label: '처음으로 비명을 들었다' },
      { id: 'holding', label: '집사가 칼을 든 모습을 봤다' },
    ],
    correct: 'alone',
    feedback: '칼이 보인 순간과 실제로 경이 찔린 순간에는 방 안의 사람이 달랐다.',
  },
  {
    id: 'motive',
    prompt: '범행으로 무엇을 막으려 했나?',
    choices: [
      { id: 'inheritance', label: '로즈의 상속 포기' },
      { id: 'fraud', label: '구호금 횡령에 대한 고발' },
      { id: 'sale', label: '저택의 매각' },
    ],
    correct: 'fraud',
    feedback: '경이 이튿날 누구를 찾아가려 했는지 다시 읽자.',
  },
  {
    id: 'money-proof',
    prompt: '동기를 확인한 근거는?',
    choices: [
      { id: 'year', label: '구호 기금 장부 표지의 연도' },
      { id: 'ticket', label: '여행 의뢰서와 기차표' },
      { id: 'transfer', label: '이체 전표의 수취인과 경의 편지' },
    ],
    correct: 'transfer',
    feedback: '수령증에 적힌 이름과 은행에서 실제로 돈을 받은 사람을 비교하자.',
  },
]
export const rubric = ['사건의 순서', '로즈의 행동', '범인의 기회', '범행 동기']
export function pending(seen, heard, progress) {
  const tasks = exhibits.filter(([id]) => !seen.has(id)).map(([id, name]) => [id, name])
  for (const [key, name] of [
    ['R', '로즈'],
    ['M', '마틴'],
    ['B', '집사'],
  ])
    if (!heard.has(key + 0) || !heard.has(key + 1)) tasks.push(['i' + key, name + ' 면담'])
  if (progress < 3) tasks.push(['N', '수첩의 추론 ' + progress + ' / 3'])
  return tasks
}
export const text = {
  A: [
    'Veyrholt Bank　 /　 No. 714',
    '9월 14일　·　구호 기금에서 800파운드 인출',
    '수취인　비서 마틴',
    '첨부 서류　로즈 블레이크 명의의 수령증',
  ],
  L: [
    'Blake House　 /　 14 September',
    '경찰서장 귀하',
    '제 딸 로즈가 작성했다는 수령증을 동봉합니다. 딸은 그 돈을 한 푼도 받지 못했습니다. 내일 아침 은행 전표 원본과 장부를 가지고 찾아뵙겠습니다.',
    '에드윈 블레이크 드림',
  ],
  K: [
    'Medical Examiner　 /　 E. Blake',
    '앞가슴에 날붙이로 입은 깊은 상처 한 곳. 심장을 다쳐 숨졌다. 두 번째 상처는 없다.',
    '발견 당시 경은 러그 위에 등을 대고 누워 있었다.',
    '회수한 단검은 검사를 위해 보관 중이다.',
  ],
  F: [
    'Floorboards　 /　 Trace No. 2',
    '점처럼 끊어진 핏자국. 안경테의 아랫부분에도 짙은 피가 말라붙었다.',
    '핏자국은 문 뒤까지 이어진다.',
  ],
}
