# Campus War 2026 · VESTIGE

**사물의 시간을 되감아 증언의 모순을 밝히는 3D 추리 어드벤처**

## [▶ VESTIGE 바로 플레이](https://kh32-7.github.io/Vestige/)

제작자 강한아의 [개인 GitHub 저장소](https://github.com/KH32-7/Vestige)에서 GitHub Pages로 배포했습니다. PC에서 Chrome 또는 Edge로 열면 설치 없이 플레이할 수 있습니다.

Campus War: AI Game Build · 2026년 12월 20일 · 서울대학교 39동

| 조 | 팀 번호 | 팀명 | 제작자 |
| --- | --- | --- | --- |
| C조 | C07 | 강한아 | 강한아 |

## 게임 소개

1894년, 모로펜 저택으로 향하는 열차에서 탐정 호손은 신문 한쪽에 실린 낯익은 서재의 삽화를 발견합니다. 블레이크 경이 살해된 그날, 두 사람은 같은 현장을 두고 서로 다른 이야기를 들려주었습니다.

회중시계로 되감을 수 있는 건 사물의 시간뿐입니다. 안경이 떨어진 순간은 볼 수 있어도 누가 왜 떨어뜨렸는지는 시계가 알려 주지 않습니다. 현장에서 찾아낸 흔적과 사람들의 증언을 연결해 사건의 전말을 밝혀 보세요.

## 실행과 조작

### 먼저 체험할 구간 · 블레이크 사건

1. **게임 시작**을 선택하고 열차 객실의 탁자 위에서 신문을 펼칩니다. 사건 삽화를 조사하면 서재로 들어갑니다.
2. 서재에서 금테 안경을 집어 돌려 보고, 수첩에서 발견한 단서를 인물 기록과 연결합니다.
3. 추론을 바탕으로 면담에서 새 질문을 던집니다. 회중시계를 꺼내 사물의 움직임과 증언이 일치하는지 확인합니다.
4. 수첩의 최종 보고서에 범인과 핵심 추론을 끌어다 놓고 인장을 찍습니다. 모든 물건을 조사할 필요는 없습니다. 추가로 찾은 문서로 범행 동기까지 밝힐 수 있습니다.

### 실행 환경

- PC용 최신 Chrome 또는 Edge에서 키보드와 마우스로 플레이합니다. 별도 전용 기기는 필요하지 않습니다.
- 범용 게임 엔진 없이 TypeScript와 JavaScript로 구현했습니다. 3D 화면은 Three.js r187과 WebGL로 렌더링하며, 소리는 Web Audio API로 재생합니다.
- 배포용 `Vestige.html`을 받은 경우 파일을 브라우저에서 바로 열 수 있습니다. 게임 실행에는 환경변수나 API 키가 필요하지 않습니다.

### 소스코드로 실행하기

Node.js 22.12 이상과 npm을 설치한 뒤 저장소 루트에서 다음 명령을 실행합니다.

```bash
npm ci
npm run dev
```

브라우저에서 [로컬 게임 화면](http://127.0.0.1:5176)을 엽니다. 포트가 이미 사용 중이면 터미널에 표시된 주소로 접속합니다.

| 명령 | 용도 |
| --- | --- |
| `npm test` | 사건 진행, 추론과 보고서 판정, 음성 연결 테스트 |
| `npm run build` | 타입 검사와 웹 배포용 빌드 |
| `npm run package` | 단일 실행 파일 `release/Vestige.html` 생성 |

### 조작법

| 입력 | 동작 |
| --- | --- |
| W · A · S · D / 마우스 이동 | 이동 / 시점 조절 |
| 좌클릭 또는 E | 조사, 상호작용, 대사 진행 |
| 마우스 드래그 / F | 손에 든 물건 회전 / 뒤집기 |
| R / T | 문서 읽기 / 번역 |
| N | 수첩 열기와 닫기 |
| I | 면담 |
| Q | 회중시계 꺼내기와 넣기 |
| 마우스 휠 / E | 시간 조사 중 시점 이동 / 재생과 정지 |
| H | 다음 단서 떠올리기 |
| 우클릭 | 이전 화면으로 돌아가기 |
| P | 일시정지 |

서재 첫 조사에서는 진행 단계에 따라 면담과 시간 조사가 순서대로 열립니다.

## 제작 기록

### 행사 전 준비

게임 기획과 초기 프롬프트, 레퍼런스 이미지를 준비했습니다.

### 행사 당일 구현

강한아가 기획, 아트 디렉션, 개발과 플레이 테스트를 맡은 1인 프로젝트입니다.

| 분야 | 구현 내용 |
| --- | --- |
| 사건 설계 | 인물별 증언, 물증과 추론의 연결 조건, 사건 종결과 선택 조사 |
| 3D 공간 | 열차 객실과 복도, 서재, 승강장, 마차와 저택 응접실 |
| 조사 시스템 | 물건 회전과 세부 부위 판정, 사물별 시간 되감기, 면담과 보고서 |
| 화면과 조작 | 입체 수첩과 페이지 전환, 문서 번역, 단계별 첫 조사 안내 |
| 그래픽과 사운드 | 재질과 간접광, 그림자, 시간 조사 시 잉크 표현, 인물 음성과 공간 효과음 |
| 최적화와 배포 | 로딩 진행 표시, 렌더링과 전환 최적화, 단일 HTML 패키징 |

### Codex 활용과 검증

조사 시스템, 그래픽, 인터페이스, 음성, 최적화를 기능별 Codex 세션으로 나누어 개발했습니다. 구현 결과를 합친 뒤 직접 플레이하며 발견한 문제를 수정하고 반복해서 확인할 수 있는 테스트를 추가했습니다.

| 플레이 중 확인한 문제 | 개선 내용과 검증 결과 |
| --- | --- |
| 안경을 조사해도 수첩에 기록이 남지 않았습니다. | 일반 조사 기록과 시간 조사 기록을 분리했습니다. 각인을 발견하면 수첩에서 주인을 추론할 수 있고, 과거의 움직임은 시간을 되감은 뒤에만 기록되는지 확인했습니다. |
| 핵심 추론을 끝낸 뒤에도 사건을 종결하기 어려웠습니다. | 보고서의 필수 항목을 범인과 핵심 추론으로 정리했습니다. 동기 자료 없이도 인장을 찍을 수 있는 경우와 잘못된 결론을 구분해 테스트했습니다. |
| 조사와 면담 사이에서 진행 순서를 놓치기 쉬웠습니다. | 첫 조사부터 수첩 연결과 면담까지 단계별 안내를 추가하고, Playwright로 신문 조사부터 첫 질문까지의 흐름을 검증했습니다. |

### OpenAI 활용

| 서비스·모델 | 사용 범위 |
| --- | --- |
| [OpenAI Codex](https://openai.com/codex/) | 3D 장면과 게임 로직 구현, 코드 개선, 오류 수정, 테스트 작성 |
| [OpenAI 이미지 생성](https://openai.com/index/introducing-4o-image-generation/) | 인물 일러스트와 수첩용 시각 자료 제작 |
| [OpenAI 음성 API](https://platform.openai.com/docs/guides/audio) | 인물 대사, 편지 낭독과 탐정 독백 제작. 배역별 음성 시안에 GPT-Realtime-2.1을 사용했습니다. |

인물의 목소리는 제작 단계에서 AI로 생성했습니다. 플레이 중에는 저장된 음성을 재생하고, 수첩을 넘기는 효과음은 Web Audio API로 합성합니다.

### 알려진 문제와 우회 방법

- 브라우저에서 Esc를 누르면 마우스 잠금이 풀릴 수 있습니다. 조사 화면을 나갈 때는 우클릭을 사용하고, 잠금이 풀렸다면 게임 화면을 다시 클릭해 주세요.
- 3D 화면의 프레임은 기기와 브라우저의 그래픽 설정에 따라 달라질 수 있습니다. 화면이 끊기면 브라우저의 그래픽 가속 설정을 확인해 주세요.

## 외부 자료

### 라이브러리와 개발 도구

| 라이브러리 | 출처 URL | 라이선스 | 사용 범위 |
| --- | --- | --- | --- |
| Three.js | [mrdoob/three.js](https://github.com/mrdoob/three.js) | MIT | 3D 렌더링, 카메라, 오브젝트 선택 |
| @types/three | [DefinitelyTyped](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/three) | MIT | Three.js 타입 정의 |
| TypeScript | [Microsoft](https://github.com/microsoft/TypeScript) | Apache-2.0 | 게임 로직과 타입 검사 |
| Vite | [vitejs/vite](https://github.com/vitejs/vite) | MIT | 개발 서버, 빌드와 패키징 |
| Playwright | [Microsoft](https://github.com/microsoft/playwright) | Apache-2.0 | 브라우저 플레이 테스트 |
| pngjs | [pngjs/pngjs](https://github.com/pngjs/pngjs) | MIT | 테스트 이미지 비교 |

### 텍스처와 미술 자료

| 에셋 | 출처 URL | 라이선스 | 사용 범위 |
| --- | --- | --- | --- |
| Paper001 | [ambientCG](https://ambientcg.com/view?id=Paper001) | CC0 | 수첩과 문서의 종이 재질 |
| Brown Leather | [Poly Haven](https://polyhaven.com/a/brown_leather) | CC0 | 가죽 재질 |
| Leather White | [Poly Haven](https://polyhaven.com/a/leather_white) | CC0 | 가구와 소품 재질 |
| Walnut Veneer | [Poly Haven](https://polyhaven.com/a/walnut_veneer) | CC0 | 목재 가구 |
| Rosewood Veneer 1 | [Poly Haven](https://polyhaven.com/a/rosewood_veneer1) | CC0 | 실내 목재 장식 |
| Wood Floor Worn | [Poly Haven](https://polyhaven.com/a/wood_floor_worn) | CC0 | 목재 바닥 |
| Autumn Field | [Poly Haven](https://polyhaven.com/a/autumn_field) | CC0 | 열차 창밖 풍경 |
| Autumn Hilly Field | [Poly Haven](https://polyhaven.com/a/autumn_hilly_field) | CC0 | 열차 창밖 풍경 |
| The Emperor’s Carpet | [The Met](https://www.metmuseum.org/art/collection/search/450509) | CC0 | 서재 카펫 |
| Irises | [The Met](https://www.metmuseum.org/art/collection/search/436528) | CC0 | 실내 액자 |
| Wheat Field with Cypresses | [The Met](https://www.metmuseum.org/art/collection/search/436535) | CC0 | 실내 액자 |

### 서체

| 서체 | 출처 URL | 라이선스 | 사용 범위 |
| --- | --- | --- | --- |
| 국립박물관문화재단 클래식체 | [국립박물관문화재단](https://www.nmf.or.kr/agency/sub/20181024100034469100_contents.do) | 재단 사용 규정, 출처 표시 및 무단 변경 금지 | 한글 본문과 조작 안내 |
| KMU80 성곡 세리프 | [국민대학교](https://80.kookmin.ac.kr/vision/font) | CC BY-ND | 한글 제목 |
| Gowun Batang | [Gowun Batang](https://github.com/yangheeryu/Gowun-Batang) | SIL OFL 1.1 | 조사 기록과 메모 |
| EB Garamond | [Fontsource](https://fontsource.org/fonts/eb-garamond) | SIL OFL 1.1 | 영문 문서와 인터페이스 |
| Allura | [Fontsource](https://fontsource.org/fonts/allura) | SIL OFL 1.1 | 영문 필기체 |
| UnifrakturMaguntia | [Fontsource](https://fontsource.org/fonts/unifrakturmaguntia) | SIL OFL 1.1 | 타이틀과 장식 문자 |
| Noto Serif KR | [Fontsource](https://fontsource.org/fonts/noto-serif-kr) | SIL OFL 1.1 | 한글 글꼴 패키지와 라이선스 고지 |

국립박물관문화재단 클래식체의 저작권은 국립박물관문화재단에, KMU80 성곡해옹의 저작권은 국민대학교에 있습니다.
