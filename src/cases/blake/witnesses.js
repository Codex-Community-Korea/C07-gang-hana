import { records } from './case.js'
export const witnesses = [
  {
    id: 'R',
    title: '로즈 블레이크',
    role: '블레이크 경의 딸',
    en: 'Rose Blake',
    questions: ['서재에는 왜 가셨습니까?', '칼은 왜 뽑으셨습니까?'],
    lines: [
      '아버지를 저녁 식사에 모시러 갔어요. 문을 열었을 때 아버지는 이미 양탄자에 누워 계셨어요.',
      '손잡이만 보였어요. 뽑아 드리면 아버지가 다시 숨을 쉬실 수 있을 줄 알았어요.',
    ],
  },
  {
    id: 'M',
    title: '마틴 베일',
    role: '블레이크 경의 비서',
    en: 'Martin Vale',
    questions: ['로즈가 들어왔을 때 무엇을 보셨습니까?', '이 안경은 언제 떨어뜨리셨습니까?'],
    lines: [
      '제가 봤습니다. 아가씨는 들어오자마자 곧장 경에게 가서 가슴을 찔렀습니다.',
      records.M.lines.join(' '),
    ],
  },
  {
    id: 'B',
    title: '블레이크가의 집사',
    role: '최초 목격자',
    en: 'The Butler',
    questions: ['비명을 듣고 무엇을 보셨습니까?', '서재 문을 연 사람이 또 있었습니까?'],
    lines: [
      '복도 맞은편에서 상을 차리다 비명을 듣고 달려왔습니다. 아가씨가 칼을 쥐고 계시더군요.',
      records.B.lines.join(' '),
    ],
  },
]
