export const COURSE_UNITS = [
  {
    id: "elementary-life",
    category: "초등",
    level: "초등 기본",
    title: "생활 첫 문장",
    description: "집, 학교, 몸, 색깔처럼 매일 보는 단어를 짧은 문장으로 익힙니다.",
    topics: ["생활", "학교", "가족", "몸", "색깔", "모양"],
    pattern: "This is / I have / I can",
    practice: "그림을 떠올리고 영어를 한 번 소리 내어 읽기"
  },
  {
    id: "elementary-place-action",
    category: "초등",
    level: "초등 기본",
    title: "장소와 행동",
    description: "장소, 자연, 쉬운 동작을 연결해 실제 생활 문장으로 확장합니다.",
    topics: ["장소", "자연", "동작", "활동", "직업", "생각"],
    pattern: "go to / try to / look at",
    practice: "장소 하나와 행동 하나를 묶어 짧은 문장 만들기"
  },
  {
    id: "elementary-daily-scene",
    category: "초등",
    level: "초등 기본",
    title: "하루 장면 말하기",
    description: "음식, 날씨, 시간, 감정, 동물, 교통을 하루 일과처럼 연결해 봅니다.",
    topics: ["음식", "날씨", "시간", "감정", "동물", "교통"],
    pattern: "I feel / It is / I go by",
    practice: "오늘 본 것 하나를 골라 짧은 영어 문장으로 말하기"
  },
  {
    id: "middle-reading-grammar",
    category: "중등",
    level: "중등 기본",
    title: "기초 독해와 문법 연결",
    description: "내신 문장에서 자주 보이는 동사, 형용사, 논리 연결 표현을 정리합니다.",
    topics: ["시험 핵심", "문법 연결", "논리", "학습", "의사소통", "설명"],
    pattern: "need to / be able to / in context",
    practice: "품사와 전치사 연결을 같이 확인하기"
  },
  {
    id: "middle-world-text",
    category: "중등",
    level: "중등 기본",
    title: "사회·문화 지문",
    description: "사회, 문화, 환경, 건강처럼 중등 독해에 자주 나오는 주제를 묶어 봅니다.",
    topics: ["사회", "사회 독해", "문화", "환경", "건강", "생활 독해", "관계"],
    pattern: "cause and effect / compare A with B",
    practice: "주제어를 보고 문단 내용을 예측하기"
  },
  {
    id: "middle-logic-patterns",
    category: "중등",
    level: "중등 기본",
    title: "비교·인과 패턴",
    description: "비교, 인과, 수량, 흐름 표현을 묶어 독해 문장의 뼈대를 잡습니다.",
    topics: ["비교", "인과", "흐름", "수량", "시간", "독해", "문제 해결"],
    pattern: "as a result / be similar to / increase rapidly",
    practice: "연결어를 보고 앞뒤 문장의 관계를 한 줄로 정리하기"
  },
  {
    id: "high-logic-reading",
    category: "고등",
    level: "고등 기본",
    title: "논리 독해 핵심",
    description: "주장, 근거, 인과, 비교를 읽는 데 필요한 고등 핵심 표현입니다.",
    topics: ["논리", "논리 연결", "인과", "비교", "평가", "주장문", "근거"],
    pattern: "thereby / conversely / constitute",
    practice: "단어가 문장에서 어떤 논리 역할을 하는지 표시하기"
  },
  {
    id: "high-concept-analysis",
    category: "고등",
    level: "고등 기본",
    title: "개념과 분석",
    description: "추상 개념, 자료 해석, 구조 설명에 필요한 단어를 묶어 학습합니다.",
    topics: ["개념", "추상어", "자료 해석", "구조", "분석", "정확성", "과학 독해"],
    pattern: "framework / evidence / in context",
    practice: "한국어 뜻보다 함께 쓰이는 명사를 먼저 확인하기"
  },
  {
    id: "high-advanced-sentence",
    category: "고등",
    level: "고등 기본",
    title: "심화 문장 구조",
    description: "추론, 판단, 변화, 시간, 심리, 윤리 표현을 긴 문장 안에서 연결합니다.",
    topics: ["추론", "판단", "변화", "시간", "심리", "윤리", "태도", "사회"],
    pattern: "implicit meaning / long-term consequence",
    practice: "수식어가 꾸미는 명사를 먼저 찾고 문장 역할을 표시하기"
  },
  {
    id: "csat-context",
    category: "수능",
    level: "수능 기본",
    title: "수능 문맥 추론",
    description: "수능 지문에서 정답 단서가 되는 문맥, 추론, 태도 표현을 정리합니다.",
    topics: ["문맥 추론", "추론", "태도", "평가", "논리", "논리 연결"],
    pattern: "plausible / imply / warrant",
    practice: "보기 전에 글쓴이의 태도와 방향을 먼저 잡기"
  },
  {
    id: "csat-advanced-reading",
    category: "수능",
    level: "수능 기본",
    title: "고난도 지문 표현",
    description: "철학, 사회, 경제, 과학형 지문에서 나오는 고난도 표현을 주제별로 봅니다.",
    topics: ["개념어", "사회", "경제", "자료 해석", "비교", "구조", "문제 해결"],
    pattern: "constraint / qualitative / quantitative",
    practice: "비슷한 단어 차이를 한 줄로 정리하기"
  },
  {
    id: "csat-blank-logic",
    category: "수능",
    level: "수능 기본",
    title: "빈칸과 논리 전환",
    description: "빈칸 추론, 주장, 인과, 구조, 철학 표현으로 정답 근거를 좁힙니다.",
    topics: ["빈칸 추론", "주장", "인과", "구조", "철학", "시간", "태도", "변화"],
    pattern: "account for / entail / undermine",
    practice: "빈칸 앞뒤에서 같은 방향인지 반대 방향인지 먼저 표시하기"
  },
  {
    id: "toeic-office",
    category: "토익",
    level: "TOEIC 500",
    title: "사무실과 매장",
    description: "기본 사무실, 매장, 안내 상황에서 바로 나오는 표현입니다.",
    topics: ["사무", "매장", "서비스", "안내", "제품", "홍보", "고객 응대"],
    pattern: "at the counter / on the shelf",
    practice: "장소와 물건을 같이 묶어 기억하기"
  },
  {
    id: "toeic-schedule-logistics",
    category: "토익",
    level: "TOEIC 600",
    title: "일정·물류·예약",
    description: "배송, 예약, 출장, 시설 관리 문맥에서 자주 나오는 토익 표현입니다.",
    topics: ["물류", "예약", "일정", "출장", "시설", "교통", "부동산"],
    pattern: "reschedule / shipment / reservation",
    practice: "누가 요청하고 무엇이 변경되는지 확인하기"
  },
  {
    id: "toeic-business-docs",
    category: "토익",
    level: "TOEIC 700",
    title: "계약·문서·인사",
    description: "문서, 채용, 회계, 구매 상황을 비즈니스 문장으로 연결합니다.",
    topics: ["계약", "문서", "인사", "회계", "구매", "품질", "고객 응대"],
    pattern: "authorize / specify / reimburse",
    practice: "동사와 목적어 조합을 같이 외우기"
  },
  {
    id: "toeic-management",
    category: "토익",
    level: "TOEIC 750",
    title: "보고서와 운영",
    description: "운영, 회의, 프로젝트, 전략 문맥의 점수 상승 표현입니다.",
    topics: ["회의", "프로젝트", "전략", "관리", "운영", "규정", "문서"],
    pattern: "resource allocation / feasibility review",
    practice: "보고서에서 숫자와 평가 표현을 함께 읽기"
  },
  {
    id: "toeic-advanced-business",
    category: "토익",
    level: "TOEIC 850+",
    title: "법무·금융·고급 비즈니스",
    description: "고득점 문서에서 등장하는 법무, 금융, 경영 표현을 다룹니다.",
    topics: ["법무", "금융", "회계", "경영", "구매", "전략"],
    pattern: "statutory requirement / working capital",
    practice: "공식 문서에서 명사구 단위로 끊어 읽기"
  },
  {
    id: "toefl-biology-environment",
    category: "토플",
    level: "TOEFL 기본",
    title: "생물학과 환경",
    description: "생물, 생태, 환경 지문에서 강의처럼 자주 연결되는 개념어입니다.",
    topics: ["생물학", "생물", "환경", "생태학", "생태", "기후", "농업"],
    pattern: "species diversity / ecological niche",
    practice: "개념어와 관련 과정을 함께 묶어 기억하기"
  },
  {
    id: "toefl-science-history",
    category: "토플",
    level: "TOEFL 기본",
    title: "과학·역사·사회",
    description: "지질, 물리, 역사, 인류학, 사회과학 지문에서 쓰이는 학술 표현입니다.",
    topics: ["지질", "물리", "과학", "역사", "고고학", "인류학", "사회과학", "기술"],
    pattern: "plate tectonics / manuscript / urbanization",
    practice: "용어를 정의하고 예시 문장으로 다시 확인하기"
  },
  {
    id: "toefl-chemistry-space-language",
    category: "토플",
    level: "TOEFL 기본",
    title: "화학·천문·언어",
    description: "화학, 천문학, 물리, 언어학, 심리학 주제를 대학 강의식 흐름으로 정리합니다.",
    topics: ["화학", "천문학", "물리", "언어학", "심리학", "지리", "경제학", "인류학"],
    pattern: "oxidation reaction / planetary orbit / syntax",
    practice: "개념어를 정의한 뒤 원인, 과정, 결과 순서로 다시 말하기"
  }
];
