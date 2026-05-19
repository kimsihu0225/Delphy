# Delphy

Windows quick start: double-click `open-delphy.cmd`. It starts the local Delphy server if needed and opens `http://127.0.0.1:5173/` in your browser.

Delphy는 뿔테 안경을 쓴 똑똑한 돌고래 코치와 함께 공부하는 영어 학습 PWA입니다. 현재 버전은 단순 단어장이 아니라, 단계별 교실과 복습 흐름을 갖춘 영어 학습 플랫폼의 초기 코어입니다.

## 실행

```powershell
node scripts/dev-server.mjs
```

브라우저에서 `http://127.0.0.1:5173`으로 접속합니다.

데이터 무결성 검사는 다음 명령으로 실행합니다.

```powershell
node scripts/validate-data.mjs
```

수능, TOEIC, TOEFL 우선 핵심어 커버리지는 다음 명령으로 확인합니다.

```powershell
node scripts/audit-priority-vocab.mjs
```

## 프로젝트 구조

```text
Delphy/
  index.html
  styles.css
  manifest.webmanifest
  sw.js
  package.json
  assets/
    delphy-mascot-desktop-side.png
  scripts/
    dev-server.mjs
    validate-data.mjs
    audit-priority-vocab.mjs
  src/
    app.js
    data/
      buildWordBank.js
      courseUnits.js
      studyStages.js
      wordPacks.js
      wordPacksRound2.js
      wordPacksRound3.js
      wordPacksRound4.js
      wordPacksPriority.js
      words.js
    domain/
      VocabularyStore.js
```

## 학습 구조

각 단계는 독립적인 교실처럼 동작합니다. 전체 단어 수를 합산하지 않고, 현재 선택한 단계와 레벨 안에서만 진행률, 복습, 퀴즈를 계산합니다.

- 초등 영어: 친근한 생활 단어
- 중등 영어: 시험 핵심 단어와 문법 연결
- 고등 영어: 독해와 논리 표현
- 수능 영어: 지문 흐름과 문맥 중심
- TOEIC 영어: 점수대별 실무 표현
- TOEFL 영어: 학술 표현과 아카데믹 문장

현재 구축된 학습 카드는 총 13,207개입니다.

```text
초등 기본      1228
중등 기본      1958
고등 기본      2262
수능 기본      1953
TOEIC 전체     2446
TOEFL 기본     3360
```

단어 원천은 `wordPacks.js`, `wordPacksRound2.js`, `wordPacksRound3.js`, `wordPacksRound4.js`, `wordPacksPriority.js`의 headword seed와 핵심 표현 seed이고, `buildWordBank.js`가 품사별 표현 프레임을 적용해 실제 학습 카드로 확장합니다. 덕분에 단어, 뜻, 품사, 예문, 해설, 사용 느낌, 비슷한 표현 차이, 자주 틀리는 포인트, 자주 쓰는 표현, 관련 단어가 모든 카드에 동일하게 포함됩니다.

`wordPacksPriority.js`는 수능, TOEIC, TOEFL에서 빠지면 안 되는 우선 핵심어를 감사한 뒤 보강하는 전용 팩입니다. `audit-priority-vocab.mjs`는 해당 우선 후보군이 실제 카드 뱅크에 포함되어 있는지 확인합니다.

`courseUnits.js`는 레벨별 교재형 단원 구조를 관리합니다. 초등은 하루 장면과 생활 문장, 중등은 문법·비교·인과, 고등과 수능은 심화 독해 흐름, TOEIC은 점수대별 실무 상황, TOEFL은 생물학·환경·역사·과학·언어·천문 주제로 묶어 단어 하나씩 나열되는 느낌을 줄였습니다.

## 학습 UX

- 단어 우선 / 뜻 우선 카드 전환
- 예문 강조 표시
- 실제 사용 느낌과 관련 표현
- 비슷한 카드 비교
- 단원별 학습 허브
- 현재 단원 위치 표시
- 추천 학습 흐름
- 오늘의 학습 루트
- 단계 마무리 퀴즈와 다음 교실 안내
- 오늘 체크한 카드 수
- 연속 학습일
- 복습 추천
- 학습 완료 피드백
- Delphy 마스코트 안내 문구

## 단어 데이터 구조

`src/data/words.js`의 `WORD_BANK`는 `deepFreeze`로 고정됩니다. 현재 스키마 버전은 `3`입니다.

```js
{
  id,
  word,
  meaning,
  partOfSpeech,
  difficulty,
  topic,
  unitId,
  example,
  exampleMeaning,
  explanation,
  usageNuance,
  contrastNote,
  mistakePoint,
  commonPhrases,
  relatedWords,
  category,
  level,
  tags,
  kind,
  isKnown,
  reviewCount
}
```

단어는 단순 뜻 나열이 아니라 상황, 느낌, 자주 쓰는 표현, 관련 단어까지 함께 보도록 설계했습니다. `kind`는 `word` 또는 `expression`으로, 핵심 단어와 표현 카드를 구분합니다.

## 저장 방식

학습 상태는 브라우저 `localStorage`의 `delphy.studyState.v1` 키에 저장됩니다. 저장소 접근은 `VocabularyStore` 클래스의 private 필드와 안전한 메서드로 제한합니다.

```js
{
  schemaVersion: 3,
  updatedAt: "ISO-8601",
  lastSelection: { category, level },
  dailyStats: {
    "2026-05-08": {
      studied: 20,
      known: 15,
      needsReview: 5,
      quizAnswers: 4
    }
  },
  streak: {
    current: 3,
    longest: 7,
    lastStudyDate: "2026-05-08"
  },
  words: {
    "toeic-750-001": {
      isKnown: true,
      reviewCount: 3,
      lastReviewedAt: "ISO-8601"
    }
  }
}
```
