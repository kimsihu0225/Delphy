const POS_LABELS = {
  noun: "noun",
  verb: "verb",
  adjective: "adjective",
  adverb: "adverb",
  phrase: "phrase"
};

const CATEGORY_PROFILES = {
  elementary: {
    difficulty: "입문",
    setting: "학교와 일상 대화",
    explanation: "생활 속에서 바로 만나는 기초 표현입니다. 짧은 문장으로 익히면 말하기와 읽기에 함께 도움이 됩니다.",
    nuance: "부담 없이 자주 쓰는 표현이라 그림이나 상황을 떠올리며 익히기 좋습니다.",
    examples: {
      noun: ["The {word} is easy to see.", "그 {meaning}은 쉽게 볼 수 있다."],
      verb: ["I try to {word} every day.", "나는 매일 '{meaning}'라는 행동을 연습한다."],
      adjective: ["The story is {word}.", "그 이야기는 '{meaning}' 느낌이다."],
      adverb: ["She speaks {word}.", "그녀는 '{meaning}' 느낌으로 말한다."],
      phrase: ["I can use '{word}' in a short sentence.", "나는 짧은 문장에서 '{meaning}' 표현을 쓸 수 있다."]
    },
    frames: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["my {word}", "내 {meaning}", "소유 표현"],
      ["daily {word}", "일상적인 {meaning}", "생활 표현"],
      ["simple {word}", "쉬운 {meaning}", "기초 표현"]
    ]
  },
  middle: {
    difficulty: "중등 기본",
    setting: "내신 문장과 기본 문법",
    explanation: "중등 문장에서 자주 보이는 핵심 표현입니다. 뜻만 외우기보다 문장에서 어떤 역할을 하는지 같이 봅니다.",
    nuance: "학교 시험에서는 품사와 전치사 연결이 중요하므로 짧은 예문 속 위치를 확인하는 것이 좋습니다.",
    examples: {
      noun: ["This {word} appears in the passage.", "이 {meaning}은 지문에 등장한다."],
      verb: ["Students need to {word} the idea.", "학생들은 그 생각을 '{meaning}'할 필요가 있다."],
      adjective: ["The sentence is {word}.", "그 문장은 '{meaning}'한 느낌이다."],
      adverb: ["The answer changes {word}.", "답은 '{meaning}'하게 바뀐다."],
      phrase: ["The phrase '{word}' helps the sentence.", "'{meaning}' 표현은 문장을 이해하는 데 도움이 된다."]
    },
    frames: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["{word} in context", "문맥 속 {meaning}", "문맥 표현"],
      ["basic {word}", "기본 {meaning}", "기본 표현"],
      ["{word} pattern", "{meaning} 패턴", "문법 연결"],
      ["clear {word}", "명확한 {meaning}", "시험 표현"]
    ]
  },
  high: {
    difficulty: "고등 기본",
    setting: "고등 독해와 논리 문장",
    explanation: "고등 독해에서 글의 주장, 원인, 결과를 이해하는 데 필요한 표현입니다.",
    nuance: "단어의 한국어 뜻보다 문장에서 어떤 논리 기능을 하는지 함께 보는 것이 중요합니다.",
    examples: {
      noun: ["The author discusses the {word}.", "글쓴이는 그 {meaning}을 논의한다."],
      verb: ["The passage tries to {word} the issue.", "그 지문은 그 문제를 '{meaning}'하려 한다."],
      adjective: ["The evidence is {word}.", "그 증거는 '{meaning}'한 성격을 가진다."],
      adverb: ["The idea is explained {word}.", "그 생각은 '{meaning}'하게 설명된다."],
      phrase: ["The phrase '{word}' guides the argument.", "'{meaning}' 표현은 논지를 이끈다."]
    },
    frames: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["key {word}", "핵심 {meaning}", "논리 표현"],
      ["{word} in the passage", "지문 속 {meaning}", "독해 표현"],
      ["strong {word}", "강한 {meaning}", "강조 표현"],
      ["clear {word}", "명확한 {meaning}", "정리 표현"],
      ["{word} of the issue", "문제의 {meaning}", "분석 표현"]
    ]
  },
  csat: {
    difficulty: "수능 기본",
    setting: "수능형 지문과 추론",
    explanation: "수능 지문에서 문맥, 추론, 주제 파악에 자주 연결되는 표현입니다.",
    nuance: "정답을 직접 알려주기보다 글의 방향을 바꾸거나 근거를 쌓는 신호로 쓰일 수 있습니다.",
    examples: {
      noun: ["The paragraph focuses on the {word}.", "그 문단은 {meaning}에 초점을 둔다."],
      verb: ["The result may {word} a new idea.", "그 결과는 새 생각을 '{meaning}'할 수 있다."],
      adjective: ["The claim is {word}.", "그 주장은 '{meaning}'한 성격이다."],
      adverb: ["The writer explains it {word}.", "글쓴이는 그것을 '{meaning}'하게 설명한다."],
      phrase: ["The expression '{word}' signals the main idea.", "'{meaning}' 표현은 중심 생각의 신호가 된다."]
    },
    frames: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["main {word}", "주요 {meaning}", "주제 표현"],
      ["{word} in context", "문맥 속 {meaning}", "문맥 표현"],
      ["{word} of the passage", "지문의 {meaning}", "지문 표현"],
      ["important {word}", "중요한 {meaning}", "빈출 표현"]
    ]
  },
  toeic: {
    difficulty: "TOEIC",
    setting: "메일, 회의, 계약, 물류",
    explanation: "토익 업무 상황에서 자주 만나는 실무형 표현입니다. 파트 5, 6, 7에서 문서 맥락과 함께 익히는 것이 좋습니다.",
    nuance: "회사 문서에서는 같은 뜻이라도 더 공식적인 표현이 자주 나오므로 함께 쓰이는 명사를 확인해야 합니다.",
    examples: {
      noun: ["The manager checked the {word}.", "관리자는 그 {meaning}을 확인했다."],
      verb: ["Please {word} the request by Friday.", "금요일까지 그 요청을 '{meaning}'해 주세요."],
      adjective: ["The report is {word}.", "그 보고서는 '{meaning}'한 상태이다."],
      adverb: ["The team responded {word}.", "팀은 '{meaning}'하게 응답했다."],
      phrase: ["The phrase '{word}' is common in business emails.", "'{meaning}' 표현은 업무 이메일에서 흔하다."]
    },
    frames: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["business {word}", "업무상 {meaning}", "비즈니스 표현"],
      ["{word} request", "{meaning} 요청", "메일 표현"],
      ["monthly {word}", "월간 {meaning}", "문서 표현"]
    ]
  },
  toefl: {
    difficulty: "TOEFL 기본",
    setting: "학술 리딩, 강의, 에세이",
    explanation: "학술 지문에서 개념을 정의하거나 근거를 설명할 때 자주 쓰이는 표현입니다.",
    nuance: "TOEFL에서는 단어 하나보다 주변 개념어와 함께 이해해야 강의와 리딩 흐름이 안정됩니다.",
    examples: {
      noun: ["The lecture introduces the {word}.", "그 강의는 {meaning}을 소개한다."],
      verb: ["Researchers try to {word} the data.", "연구자들은 그 자료를 '{meaning}'하려 한다."],
      adjective: ["The evidence is {word}.", "그 증거는 '{meaning}'한 성격을 가진다."],
      adverb: ["The theory is discussed {word}.", "그 이론은 '{meaning}'하게 논의된다."],
      phrase: ["The term '{word}' appears in academic writing.", "'{meaning}' 표현은 학술 글쓰기에서 등장한다."]
    },
    frames: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["academic {word}", "학술적 {meaning}", "학술 표현"],
      ["{word} evidence", "{meaning} 증거", "근거 표현"],
      ["research {word}", "연구 {meaning}", "연구 표현"],
      ["theoretical {word}", "이론적 {meaning}", "개념 표현"],
      ["{word} in context", "문맥 속 {meaning}", "문맥 표현"],
      ["core {word}", "핵심 {meaning}", "개념 표현"],
      ["clear {word}", "명확한 {meaning}", "설명 표현"],
      ["complex {word}", "복합적인 {meaning}", "심화 표현"],
      ["{word} framework", "{meaning}의 틀", "구조 표현"]
    ]
  }
};

export function buildWordBank(levelPacks) {
  const usedIds = new Set();
  const usedWordsByCategory = new Map();

  return levelPacks.flatMap((pack) => {
    const profile = CATEGORY_PROFILES[pack.profile];
    const rows = parseRows(pack.entries);
    const cards = [];

    for (const [rowIndex, row] of rows.entries()) {
      const frames = buildFrames(row, pack.profile).slice(0, pack.cardsPerSeed);

      for (const [frameIndex, frame] of frames.entries()) {
        if (cards.length >= pack.targetCount) {
          break;
        }

        cards.push(
          createWordCard({
            pack,
            profile,
            row,
            rowIndex,
            frame,
            frameIndex,
            usedIds,
            usedWordsByCategory
          })
        );
      }

      if (cards.length >= pack.targetCount) {
        break;
      }
    }

    return cards;
  });
}

function buildFrames(row, profileId) {
  const profilePrefix = {
    elementary: ["simple", "daily", "friendly", "clear", "easy"],
    middle: ["basic", "clear", "test", "grammar", "context"],
    high: ["key", "main", "strong", "clear", "critical", "context"],
    csat: ["main", "important", "context", "passage", "logical"],
    toeic: ["business", "monthly", "formal", "client", "office"],
    toefl: ["academic", "research", "empirical", "theoretical", "core", "complex", "contextual", "analytical", "scholarly"]
  }[profileId] ?? ["key", "clear", "context"];

  const byPart = {
    noun: [
      ["{word}", "{meaning}", "핵심 단어"],
      [`${profilePrefix[0]} {word}`, `${translatePrefix(profilePrefix[0])} {meaning}`, "핵심 표현"],
      [`${profilePrefix[1]} {word}`, `${translatePrefix(profilePrefix[1])} {meaning}`, "상황 표현"],
      [`${profilePrefix[2]} {word}`, `${translatePrefix(profilePrefix[2])} {meaning}`, "확장 표현"],
      [`{word} in context`, `문맥 속 {meaning}`, "문맥 표현"],
      [`{word} of the issue`, `문제의 {meaning}`, "분석 표현"],
      [`${profilePrefix[3]} {word}`, `${translatePrefix(profilePrefix[3])} {meaning}`, "정리 표현"],
      [`{word} framework`, `{meaning}의 틀`, "구조 표현"],
      [`related {word}`, `관련 {meaning}`, "관련 표현"],
      [`{word} evidence`, `{meaning} 증거`, "근거 표현"]
    ],
    verb: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["try to {word}", "{meaning}하려고 노력하다", "실행 표현"],
      ["need to {word}", "{meaning}할 필요가 있다", "필수 표현"],
      ["be able to {word}", "{meaning}할 수 있다", "가능 표현"],
      ["learn to {word}", "{meaning}하는 법을 배우다", "학습 표현"],
      ["{word} carefully", "신중하게 {meaning}", "태도 표현"],
      ["{word} in context", "문맥 속에서 {meaning}", "문맥 표현"],
      ["plan to {word}", "{meaning}할 계획이다", "계획 표현"],
      ["continue to {word}", "계속 {meaning}", "흐름 표현"],
      ["help to {word}", "{meaning}하도록 돕다", "기능 표현"]
    ],
    adjective: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["very {word}", "매우 {meaning}", "강조 표현"],
      ["more {word}", "더 {meaning}", "비교 표현"],
      ["become {word}", "{meaning}해지다", "변화 표현"],
      ["seem {word}", "{meaning}해 보이다", "판단 표현"],
      ["remain {word}", "{meaning}한 상태로 남다", "상태 표현"],
      ["{word} in context", "문맥 속 {meaning}", "문맥 표현"],
      [`${profilePrefix[0]} and {word}`, `${translatePrefix(profilePrefix[0])} 동시에 {meaning}`, "연결 표현"],
      [`{word} evidence`, `{meaning} 증거`, "근거 표현"],
      [`{word} framework`, `{meaning}한 틀`, "구조 표현"]
    ],
    adverb: [
      ["{word}", "{meaning}", "핵심 단어"],
      ["speak {word}", "{meaning} 말하다", "말하기 표현"],
      ["change {word}", "{meaning} 바뀌다", "변화 표현"],
      ["respond {word}", "{meaning} 반응하다", "반응 표현"],
      ["explain {word}", "{meaning} 설명하다", "설명 표현"],
      ["move {word}", "{meaning} 움직이다", "동작 표현"],
      ["{word} in context", "문맥 속 {meaning}", "문맥 표현"],
      ["work {word}", "{meaning} 작동하다", "기능 표현"],
      ["read {word}", "{meaning} 읽다", "독해 표현"],
      ["think {word}", "{meaning} 생각하다", "사고 표현"]
    ],
    phrase: [
      ["{word}", "{meaning}", "핵심 표현"],
      ["how to use {word}", "{meaning} 쓰는 법", "사용 표현"],
      ["notice the phrase {word}", "{meaning} 표현을 알아차리다", "독해 표현"],
      ["learn to use {word}", "{meaning} 표현을 익히다", "학습 표현"],
      ["{word} in context", "문맥 속 {meaning}", "문맥 표현"],
      ["practice using {word}", "{meaning} 표현을 연습하다", "연습 표현"],
      ["check the pattern {word}", "{meaning} 패턴을 확인하다", "점검 표현"],
      ["remember {word}", "{meaning} 표현을 기억하다", "복습 표현"],
      ["apply {word}", "{meaning} 표현을 적용하다", "적용 표현"],
      ["compare {word}", "{meaning} 표현을 비교하다", "비교 표현"]
    ]
  };

  return byPart[row.partOfSpeech] ?? byPart.noun;
}

function translatePrefix(prefix) {
  return (
    {
      academic: "학술적",
      analytical: "분석적",
      basic: "기본",
      business: "업무상",
      clear: "명확한",
      client: "고객 관련",
      complex: "복합적인",
      contextual: "문맥적",
      core: "핵심",
      critical: "중요한",
      daily: "일상적인",
      easy: "쉬운",
      empirical: "실증적",
      formal: "공식적인",
      friendly: "친근한",
      grammar: "문법적",
      important: "중요한",
      key: "핵심",
      logical: "논리적",
      main: "주요",
      monthly: "월간",
      office: "사무실의",
      passage: "지문 속",
      research: "연구",
      scholarly: "학술적인",
      simple: "쉬운",
      strong: "강한",
      test: "시험용",
      theoretical: "이론적"
    }[prefix] ?? "핵심"
  );
}

function parseRows(source) {
  return source
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [word, meaning, partOfSpeech, topic, related = ""] = line.split("|").map((value) => value.trim());
      return {
        word,
        meaning,
        partOfSpeech: POS_LABELS[partOfSpeech] ?? "noun",
        topic,
        relatedWords: related ? related.split(",").map((value) => value.trim()).filter(Boolean) : []
      };
    });
}

function createWordCard({ pack, profile, row, rowIndex, frame, frameIndex, usedIds, usedWordsByCategory }) {
  const [wordFrame, meaningFrame, tag] = frame;
  const isBaseCard = frameIndex === 0;
  const word = applyFrame(wordFrame, row.word);
  const meaning = applyFrame(meaningFrame, row.meaning);
  const partOfSpeech = isBaseCard ? row.partOfSpeech : "phrase";
  const id = createStableId(`${pack.id}-${rowIndex + 1}-${frameIndex + 1}`, usedIds);
  const categoryWords = usedWordsByCategory.get(pack.category) ?? new Set();

  if (categoryWords.has(word)) {
    throw new Error(`Duplicate word in ${pack.category}: ${word}`);
  }

  categoryWords.add(word);
  usedWordsByCategory.set(pack.category, categoryWords);

    return {
      id,
      word,
      meaning,
      partOfSpeech,
      difficulty: pack.difficulty ?? profile.difficulty,
      topic: row.topic,
      unitId: createUnitId(pack.category, pack.level, row.topic),
      example: buildExample(profile, partOfSpeech, word, meaning)[0],
      exampleMeaning: buildExample(profile, partOfSpeech, word, meaning)[1],
      explanation: `${profile.explanation} ${row.topic} 영역에서 쓰임을 확인하세요.`,
      usageNuance: `${profile.nuance} 실제 사용에서는 '${word}'를 ${profile.setting} 맥락과 함께 익히면 좋습니다.`,
      contrastNote: buildContrastNote(row, profile.setting),
      mistakePoint: buildMistakePoint(row, partOfSpeech),
      commonPhrases: buildCommonPhrases(row, word, meaning),
    relatedWords: buildRelatedWords(row, word),
    category: pack.category,
    level: pack.level,
    tags: [tag, row.topic, pack.level],
    kind: isBaseCard ? "word" : "expression",
    isKnown: false,
    reviewCount: 0
  };
}

function buildContrastNote(row, setting) {
  const related = row.relatedWords[0] ?? "비슷한 표현";
  return `${row.word}는 ${setting}에서 '${row.meaning}'의 핵심 느낌을 잡는 표현입니다. ${related}와 함께 볼 때는 문장의 목적과 상황을 먼저 확인하세요.`;
}

function buildMistakePoint(row, partOfSpeech) {
  if (partOfSpeech === "verb") {
    return `동사로 쓸 때는 목적어가 필요한지, 뒤에 전치사가 붙는지 확인해야 합니다. '${row.word}'만 외우지 말고 짧은 문장으로 익히세요.`;
  }

  if (partOfSpeech === "adjective") {
    return `형용사는 명사를 꾸미는 자리와 be동사 뒤 자리에서 자주 나옵니다. 한국어 뜻이 비슷해도 함께 쓰는 명사가 다를 수 있습니다.`;
  }

  if (partOfSpeech === "adverb") {
    return `부사는 문장 전체의 느낌을 바꾸기도 합니다. 위치가 바뀌면 강조점도 달라질 수 있습니다.`;
  }

  return `명사로 보이면 앞뒤의 형용사와 동사를 함께 확인하세요. 단어 하나보다 묶음 표현으로 외우면 오래 갑니다.`;
}

function createUnitId(category, level, topic) {
  return [category, level, topic]
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9가-힣+]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildExample(profile, partOfSpeech, word, meaning) {
  const [example, exampleMeaning] = profile.examples[partOfSpeech] ?? profile.examples.phrase;
  return [example.replaceAll("{word}", word), exampleMeaning.replaceAll("{meaning}", meaning)];
}

function buildCommonPhrases(row, word, meaning) {
  return [
    {
      phrase: word,
      meaning
    },
    {
      phrase: `${row.word} in context`,
      meaning: `문맥 속 ${row.meaning}`
    }
  ];
}

function buildRelatedWords(row, word) {
  return [...new Set([row.word, ...row.relatedWords, ...word.split(" ").filter((part) => part.length > 3)])].slice(0, 5);
}

function applyFrame(frame, value) {
  return frame.replaceAll("{word}", value).replaceAll("{meaning}", value);
}

function createStableId(source, usedIds) {
  const id = source
    .toLowerCase()
    .replace(/[^a-z0-9가-힣+]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (usedIds.has(id)) {
    throw new Error(`Duplicate word id: ${id}`);
  }

  usedIds.add(id);
  return id;
}
