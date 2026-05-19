export const WORD_SCHEMA_VERSION = 3;

export const STUDY_STAGES = [
  {
    id: "elementary",
    order: 1,
    label: "초등 영어",
    category: "초등",
    classroom: "따뜻한 첫 영어 교실",
    focus: "생활 속 쉬운 단어를 부담 없이 익히기",
    tone: "친근하고 짧은 문장 중심",
    exampleStyle: "짧은 회화와 학교 생활 문장",
    levelBand: "기초 생활 영어",
    flow: ["소리 내기", "뜻 확인", "짧은 예문", "오늘 복습"],
    levels: [
      {
        id: "elementary-basic",
        label: "초등 기본",
        targetCount: 1244,
        goal: "쉬운 생활 단어와 표현을 보고 바로 떠올리기",
        lessonMood: "편안한 기초 교실"
      }
    ]
  },
  {
    id: "middle",
    order: 2,
    label: "중등 영어",
    category: "중등",
    classroom: "개념이 잡히는 문법 교실",
    focus: "시험 핵심 단어와 문장 구조 연결",
    tone: "기초 문법과 같이 보는 단어 학습",
    exampleStyle: "학교 시험에 잘 나오는 기본 문장",
    levelBand: "내신 기본 영어",
    flow: ["뜻 예측", "문장 확인", "문법 연결", "오답 복습"],
    levels: [
      {
        id: "middle-basic",
        label: "중등 기본",
        targetCount: 1974,
        goal: "내신 문장 속 핵심 단어와 표현 익히기",
        lessonMood: "차분한 시험 준비 교실"
      }
    ]
  },
  {
    id: "high",
    order: 3,
    label: "고등 영어",
    category: "고등",
    classroom: "문장력이 올라가는 독해 교실",
    focus: "추상 단어와 논리 표현 이해",
    tone: "시험과 독해에 필요한 정확한 뉘앙스",
    exampleStyle: "설명문과 주장문에 가까운 문장",
    levelBand: "독해 확장 영어",
    flow: ["핵심 뜻", "문장 역할", "유의어 비교", "복습 체크"],
    levels: [
      {
        id: "high-basic",
        label: "고등 기본",
        targetCount: 2310,
        goal: "긴 문장에서 단어의 역할 파악하기",
        lessonMood: "집중형 독해 교실"
      }
    ]
  },
  {
    id: "csat",
    order: 4,
    label: "수능 영어",
    category: "수능",
    classroom: "독해 흐름을 잡는 수능 교실",
    focus: "지문 속 논리와 분위기 읽기",
    tone: "독해 맥락과 추론 중심",
    exampleStyle: "수능형 설명문과 논리 전개 문장",
    levelBand: "수능 독해 영어",
    flow: ["지문 키워드", "문맥 뜻", "논리 신호", "퀴즈 점검"],
    levels: [
      {
        id: "csat-basic",
        label: "수능 기본",
        targetCount: 1961,
        goal: "독해 지문에서 의미 흐름 잡기",
        lessonMood: "밝고 차분한 수능 교실"
      }
    ]
  },
  {
    id: "toeic",
    order: 5,
    label: "TOEIC 영어",
    category: "토익",
    classroom: "업무 표현이 익숙해지는 비즈니스 교실",
    focus: "점수대별 실무 어휘와 표현",
    tone: "메일, 회의, 계약, 물류 문장 중심",
    exampleStyle: "실무 상황에 가까운 토익 문장",
    levelBand: "비즈니스 시험 영어",
    flow: ["상황 파악", "표현 확인", "파트 감각", "오답 복습"],
    levels: [
      {
        id: "toeic-500",
        label: "TOEIC 500",
        targetCount: 482,
        goal: "기본 업무 단어 익히기",
        lessonMood: "입문 비즈니스 교실"
      },
      {
        id: "toeic-600",
        label: "TOEIC 600",
        targetCount: 518,
        goal: "문서와 물류 표현에 익숙해지기",
        lessonMood: "실무 기본 교실"
      },
      {
        id: "toeic-700",
        label: "TOEIC 700",
        targetCount: 490,
        goal: "계약과 전략 표현 정확히 보기",
        lessonMood: "업무 독해 교실"
      },
      {
        id: "toeic-750",
        label: "TOEIC 750",
        targetCount: 474,
        goal: "빈출 동사와 보고서 표현 강화",
        lessonMood: "점수 상승 교실"
      },
      {
        id: "toeic-850",
        label: "TOEIC 850+",
        targetCount: 482,
        goal: "고난도 비즈니스 어휘 구분하기",
        lessonMood: "고득점 실무 교실"
      }
    ]
  },
  {
    id: "toefl",
    order: 6,
    label: "TOEFL 영어",
    category: "토플",
    classroom: "아카데믹 문장을 읽는 연구 교실",
    focus: "학술 표현과 논문식 문장 구조",
    tone: "정확하고 차분한 아카데믹 영어",
    exampleStyle: "강의, 리딩, 에세이에 어울리는 문장",
    levelBand: "아카데믹 영어",
    flow: ["개념 확인", "학술 문장", "관련어 묶기", "퀴즈 점검"],
    levels: [
      {
        id: "toefl-basic",
        label: "TOEFL 기본",
        targetCount: 3470,
        goal: "학술 문장에서 핵심 개념어 읽기",
        lessonMood: "차분한 아카데믹 교실"
      }
    ]
  }
];
