import { COURSE_UNITS, STUDY_STAGES, WORD_BANK, WORD_PACK_SUMMARY } from "./data/words.js";
import { VocabularyStore } from "./domain/VocabularyStore.js";

const app = document.querySelector("#app");
const MASCOT_SRC = "./assets/delphy-mascot-desktop-side.png";
const QUIZ_SESSION_SIZE = 10;
const DAILY_WORD_GOAL = 10;
const DAILY_QUIZ_GOAL = 5;
const store = new VocabularyStore(WORD_BANK);

const LEARNING_AREAS = [
  {
    id: "vocabulary",
    label: "카드",
    title: "단어 카드",
    description: "뜻, 예문, 실제 사용 느낌을 한 장씩 확인합니다.",
    startLabel: "오늘 단어 카드 시작",
    mode: "all"
  },
  {
    id: "grammar",
    label: "뜻",
    title: "뜻 가리기",
    description: "정답을 가린 채 먼저 떠올리고, 바로 확인합니다.",
    startLabel: "뜻 떠올리기 시작",
    mode: "all"
  },
  {
    id: "reading",
    label: "예문",
    title: "예문 보기",
    description: "짧은 예문으로 단어가 실제로 쓰이는 감각을 확인합니다.",
    startLabel: "예문과 함께 시작",
    mode: "all"
  },
  {
    id: "test",
    label: "시험",
    title: "뜻 맞히기",
    description: "복습 카드와 미완료 카드를 섞어 짧게 점검합니다.",
    startLabel: "선택한 과정 퀴즈 시작",
    mode: "quiz"
  }
];

const HOME_MENU_ITEMS = [
  { id: "home", label: "오늘" },
  { id: "course", label: "단어장" },
  { id: "unit", label: "단원" },
  { id: "review", label: "복습" },
  { id: "quiz", label: "퀴즈" }
];

const viewState = {
  screen: "home",
  homeTab: "home",
  selection: resolveInitialSelection(),
  activeUnitId: null,
  learningArea: "vocabulary",
  mode: "all",
  promptMode: "word",
  currentIndex: 0,
  meaningVisible: false,
  exampleVisible: false,
  quiz: null,
  cardFeedback: null
};

function resolveInitialSelection() {
  const saved = store.getLastSelection();

  if (saved && getWordsBySelection(saved).length > 0) {
    return saved;
  }

  return {
    category: STUDY_STAGES[0].category,
    level: STUDY_STAGES[0].levels[0].label
  };
}

function getWordsBySelection(selection, unit = null) {
  return WORD_BANK.filter((word) => {
    const isSameLevel = word.category === selection.category && word.level === selection.level;

    if (!isSameLevel) {
      return false;
    }

    if (!unit) {
      return true;
    }

    return unit.topics.includes(word.topic);
  });
}

function getCurrentWordsBySelection(selection) {
  return getWordsBySelection(selection, getActiveUnit());
}

function getStageBySelection(selection) {
  return STUDY_STAGES.find((stage) => stage.category === selection.category) ?? STUDY_STAGES[0];
}

function getLevelMeta(selection) {
  const stage = getStageBySelection(selection);
  return stage.levels.find((level) => level.label === selection.level) ?? stage.levels[0];
}

function getLevelSummary(selection) {
  return WORD_PACK_SUMMARY.find(
    (summary) => summary.category === selection.category && summary.level === selection.level
  );
}

function getLevelUnits(selection) {
  return COURSE_UNITS.filter((unit) => unit.category === selection.category && unit.level === selection.level);
}

function getActiveUnit() {
  if (!viewState.activeUnitId) {
    return null;
  }

  return COURSE_UNITS.find((unit) => unit.id === viewState.activeUnitId) ?? null;
}

function getNextGuide(selection) {
  const nextSelection = getNextSelection(selection);

  if (nextSelection) {
    const nextStage = getStageBySelection(nextSelection);
    const nextLevel = getLevelMeta(nextSelection);

    return {
      label: `${nextStage.label} · ${nextLevel.label}`,
      message: nextLevel.goal
    };
  }

  return {
    label: "심화 복습",
    message: "현재 코스의 오답과 헷갈리는 표현을 다시 정리하세요."
  };
}

function getNextSelection(selection) {
  const stageIndex = STUDY_STAGES.findIndex((stage) => stage.category === selection.category);
  const stage = STUDY_STAGES[stageIndex] ?? STUDY_STAGES[0];
  const levelIndex = stage.levels.findIndex((level) => level.label === selection.level);
  const nextLevel = stage.levels[levelIndex + 1];

  if (nextLevel) {
    return {
      category: stage.category,
      level: nextLevel.label
    };
  }

  const nextStage = STUDY_STAGES[stageIndex + 1];

  if (nextStage) {
    return {
      category: nextStage.category,
      level: nextStage.levels[0].label
    };
  }

  return null;
}

function getReviewWords(words) {
  return words.filter((word) => {
    const wordState = store.getWordState(word.id);
    return wordState.reviewCount > 0 && !wordState.isKnown;
  });
}

function getTodayWords(words, limit = 3) {
  const reviewWords = getReviewWords(words);
  const newWords = words.filter((word) => !store.getWordState(word.id).isKnown);

  return uniqueById([...reviewWords, ...newWords, ...words]).slice(0, limit);
}

function getDailyMission(dailyStats, reviewCount, progress) {
  const studied = Math.min(dailyStats.studied, DAILY_WORD_GOAL);
  const quizAnswers = Math.min(dailyStats.quizAnswers, DAILY_QUIZ_GOAL);
  const studiedRate = Math.round((studied / DAILY_WORD_GOAL) * 100);
  const quizRate = Math.round((quizAnswers / DAILY_QUIZ_GOAL) * 100);
  const missionRate = Math.round((studiedRate * 0.7) + (quizRate * 0.3));

  if (reviewCount > 0) {
    return {
      title: "복습 먼저",
      message: `헷갈린 단어 ${reviewCount}개를 먼저 정리하면 새 단어가 더 잘 붙습니다.`,
      rate: missionRate,
      primaryLabel: "복습부터 시작",
      primaryAction: "review"
    };
  }

  if (dailyStats.studied >= DAILY_WORD_GOAL && dailyStats.quizAnswers >= DAILY_QUIZ_GOAL) {
    return {
      title: "오늘 루틴 완료",
      message: "카드와 퀴즈를 모두 채웠습니다. 가볍게 예문만 다시 봐도 좋습니다.",
      rate: 100,
      primaryLabel: "예문으로 복습",
      primaryAction: "start"
    };
  }

  if (progress.knownRate >= 80) {
    return {
      title: "마무리 점검",
      message: "현재 단어장은 거의 정리되었습니다. 짧은 퀴즈로 기억을 확인해보세요.",
      rate: missionRate,
      primaryLabel: "퀴즈로 확인",
      primaryAction: "quiz"
    };
  }

  return {
    title: `오늘 ${DAILY_WORD_GOAL}단어`,
    message: "짧게 떠올리고, 확인하고, 헷갈리면 복습함에 남깁니다.",
    rate: missionRate,
    primaryLabel: "오늘 단어 시작",
    primaryAction: "start"
  };
}

function getSimilarCards(word) {
  return WORD_BANK.filter(
    (candidate) =>
      candidate.id !== word.id &&
      candidate.category === word.category &&
      (candidate.partOfSpeech === word.partOfSpeech || candidate.tags.some((tag) => word.tags.includes(tag)))
  ).slice(0, 3);
}

function getDelphyTip(stage, progress, reviewCount, dailyStats) {
  if (reviewCount > 0) {
    return `${stage.label}에는 다시 볼 카드가 ${reviewCount}개 있습니다. 오늘은 새 카드보다 복습을 먼저 열면 부담이 줄어듭니다.`;
  }

  if (dailyStats.studied >= 20) {
    return `오늘 ${dailyStats.studied}개를 봤습니다. 지금은 더 많이 하기보다 예문을 한 번 소리 내어 읽는 쪽이 좋습니다.`;
  }

  if (progress.knownRate >= 80) {
    return `현재 레벨이 거의 정리되었습니다. 퀴즈로 확인하고 다음 교실로 넘어갈 준비를 해보세요.`;
  }

  return `${stage.classroom}에서는 하루 10개만 꾸준히 봐도 흐름이 생깁니다. 짧게 시작해도 괜찮습니다.`;
}

function getUnitProgress(unit) {
  const unitWords = WORD_BANK.filter(
    (word) => word.category === unit.category && word.level === unit.level && unit.topics.includes(word.topic)
  );
  return store.getProgress(unitWords);
}

function getLearningRoute({ stage, level, progress, reviewCount, dailyStats, activeUnit }) {
  const scopeLabel = activeUnit ? activeUnit.title : level.label;
  const hasStrongProgress = progress.knownRate >= 90;
  const hasEnoughToday = dailyStats.studied >= 20;
  const nextSelection = getNextSelection(viewState.selection);

  if (reviewCount > 0) {
    return {
      title: `${scopeLabel} 복습 우선 루트`,
      message: "다시 볼 카드가 남아 있습니다. 새 카드보다 복습을 먼저 정리하면 장기 기억에 더 안정적입니다.",
      action: "review",
      actionLabel: "복습 먼저 열기",
      steps: [
        { label: "복습", detail: `${reviewCount}개 정리`, state: "active" },
        { label: "새 카드", detail: "부담 없이 이어가기", state: "ready" },
        { label: "예문", detail: stage.exampleStyle, state: "ready" },
        { label: "퀴즈", detail: "헷갈린 카드 확인", state: "ready" }
      ]
    };
  }

  if (hasStrongProgress && nextSelection) {
    return {
      title: `${scopeLabel} 마무리 루트`,
      message: "현재 위치가 거의 정리되었습니다. 짧은 퀴즈로 확인한 뒤 다음 교실로 넘어갈 준비를 하세요.",
      action: "quiz",
      actionLabel: "마무리 퀴즈",
      steps: [
        { label: "핵심 카드", detail: `${progress.knownRate}% 완료`, state: "done" },
        { label: "퀴즈", detail: "뜻 확인", state: "active" },
        { label: "오답", detail: "복습 저장", state: "ready" },
        { label: "다음 교실", detail: "준비 완료", state: "ready" }
      ]
    };
  }

  if (hasEnoughToday) {
    return {
      title: `${scopeLabel} 유지 루트`,
      message: "오늘 학습량은 충분합니다. 새 단어를 더 늘리기보다 예문과 관련 표현을 한 번 더 확인하세요.",
      action: "study",
      actionLabel: "예문 다시 보기",
      steps: [
        { label: "오늘 학습", detail: `${dailyStats.studied}개 체크`, state: "done" },
        { label: "예문", detail: "소리 내어 읽기", state: "active" },
        { label: "표현", detail: "관련 표현 묶기", state: "ready" },
        { label: "내일", detail: "짧게 재개", state: "ready" }
      ]
    };
  }

  return {
    title: `${scopeLabel} 오늘 루트`,
    message: `${stage.classroom}에서는 복습, 새 카드, 예문, 퀴즈 순서로 가볍게 이어가면 좋습니다.`,
    action: "study",
    actionLabel: "새 카드 시작",
    steps: [
      { label: "현재 위치", detail: `${progress.knownRate}% 완료`, state: progress.knownRate > 0 ? "done" : "ready" },
      { label: "새 카드", detail: "10개 안팎", state: "active" },
      { label: "예문", detail: level.lessonMood, state: "ready" },
      { label: "퀴즈", detail: "짧게 점검", state: "ready" }
    ]
  };
}

function getCardDeck() {
  const words = getCurrentWordsBySelection(viewState.selection);

  if (viewState.mode === "review") {
    return getReviewWords(words);
  }

  if (viewState.mode === "unknown") {
    return words.filter((word) => !store.getWordState(word.id).isKnown);
  }

  return words;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function pct(value) {
  return `${Math.max(0, Math.min(100, value))}%`;
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function uniqueById(words) {
  const seen = new Set();
  return words.filter((word) => {
    if (seen.has(word.id)) {
      return false;
    }

    seen.add(word.id);
    return true;
  });
}

function render() {
  if (viewState.screen === "study") {
    renderStudy();
    return;
  }

  if (viewState.screen === "quiz") {
    renderQuiz();
    return;
  }

  renderHome();
}

function getSelectedLearningArea() {
  return LEARNING_AREAS.find((area) => area.id === viewState.learningArea) ?? LEARNING_AREAS[0];
}

function getHomeCoachTip({ stage, progress, reviewCount, dailyStats, activeUnit }) {
  if (activeUnit) {
    return `${activeUnit.title} 단원만 따로 잡아두었습니다. 지금은 이 범위 안에서 카드, 예문, 퀴즈 순서로 짧게 이어가시면 좋습니다.`;
  }

  if (reviewCount > 0) {
    return `다시 볼 카드가 ${reviewCount}개 있습니다. 새 카드로 넘어가기 전에 복습을 먼저 열면 기억이 더 안정됩니다.`;
  }

  if (dailyStats.studied >= 20) {
    return `오늘 ${dailyStats.studied}개를 확인했습니다. 이제는 단어 수를 늘리기보다 예문을 한 번 더 읽는 쪽이 좋습니다.`;
  }

  if (progress.knownRate >= 80) {
    return `${stage.label} 과정이 거의 정리되었습니다. 퀴즈로 확인하고 다음 과정으로 넘어갈 준비를 해보세요.`;
  }

  return `${stage.classroom}에서는 하루 10개만 차분히 봐도 충분합니다. 오늘은 선택한 과정 하나에만 집중하겠습니다.`;
}

function renderHome() {
  const selectedStage = getStageBySelection(viewState.selection);
  const selectedLevel = getLevelMeta(viewState.selection);
  const selectedWords = getCurrentWordsBySelection(viewState.selection);
  const selectedProgress = store.getProgress(selectedWords);
  const reviewCount = getReviewWords(selectedWords).length;
  const nextGuide = getNextGuide(viewState.selection);
  const dailyStats = store.getDailyStats();
  const streak = store.getStudyStreak();
  const dailyMission = getDailyMission(dailyStats, reviewCount, selectedProgress);
  const units = getLevelUnits(viewState.selection);
  const activeUnit = getActiveUnit();
  const selectedArea = getSelectedLearningArea();
  const coachTip = getHomeCoachTip({
    stage: selectedStage,
    progress: selectedProgress,
    reviewCount,
    dailyStats,
    activeUnit
  });
  const context = {
    selectedStage,
    selectedLevel,
    selectedWords,
    selectedProgress,
    reviewCount,
    nextGuide,
    dailyStats,
    dailyMission,
    streak,
    units,
    activeUnit,
    selectedArea,
    coachTip
  };

  app.innerHTML = `
    <section class="home-screen">
      <section class="app-home-hero">
        <div class="app-home-hero__copy">
          <p class="eyebrow">Delphy Vocabulary</p>
          <h1>오늘 외울 단어가 준비됐습니다</h1>
          <p>${escapeHtml(dailyMission.message)}</p>
          <div class="hero-mission-row" aria-label="오늘 학습 요약">
            <span><strong>${dailyStats.studied}</strong>오늘 카드</span>
            <span><strong>${streak.current}</strong>연속일</span>
            <span><strong>${reviewCount}</strong>복습</span>
          </div>
        </div>
        <img class="app-home-hero__mascot" src="${MASCOT_SRC}" alt="" />
      </section>

      <section class="home-active-card" aria-label="현재 선택한 학습">
        <div>
          <span>현재 단어장</span>
          <strong>${escapeHtml(activeUnit ? activeUnit.title : selectedLevel.label)}</strong>
          <small>총 ${selectedWords.length} 카드 · 복습 ${reviewCount}개 · ${escapeHtml(selectedArea.label)} 모드</small>
        </div>
        <div class="home-active-card__progress">
          <b>${dailyMission.rate}%</b>
          <div class="progress-line" aria-hidden="true">
            <span style="width: ${pct(dailyMission.rate)}"></span>
          </div>
        </div>
        <button class="button button--primary" type="button" data-home-action="${escapeHtml(dailyMission.primaryAction)}">${escapeHtml(dailyMission.primaryLabel)}</button>
      </section>

      <section class="home-tab-panel" aria-label="홈 메뉴 내용">
        ${renderHomePanel(context)}
      </section>

      ${renderBottomMenu()}
    </section>
  `;

  bindHomeActions();
}

function renderHomePanel(context) {
  const {
    selectedStage,
    selectedLevel,
    selectedWords,
    selectedProgress,
    reviewCount,
    nextGuide,
    dailyStats,
    dailyMission,
    streak,
    units,
    activeUnit,
    selectedArea,
    coachTip
  } = context;

  if (viewState.homeTab === "course") {
    return `
      <div class="home-panel-head">
        <div>
          <p class="eyebrow">Course Map</p>
          <h2>교실 선택</h2>
        </div>
        <small>TOEIC은 점수대 목록만 안에서 스크롤됩니다.</small>
      </div>
      <div class="home-panel-scroll">
        <div class="stage-grid stage-grid--compact">
          ${STUDY_STAGES.map((stage) => renderStageSelectorCard(stage)).join("")}
        </div>
      </div>
    `;
  }

  if (viewState.homeTab === "unit") {
    return `
      <div class="home-panel-head">
        <div>
          <p class="eyebrow">Unit Focus</p>
          <h2>${escapeHtml(selectedLevel.label)} 단원</h2>
        </div>
        <button class="button button--ghost button--small" type="button" data-unit-reset ${activeUnit ? "" : "disabled"}>해제</button>
      </div>
      <div class="home-panel-scroll">
        <div class="unit-grid unit-grid--selector">
          ${units.map((unit) => renderUnitSelectorCard(unit)).join("")}
        </div>
      </div>
    `;
  }

  if (viewState.homeTab === "review") {
    return `
      <article class="home-focus-card">
        <p class="eyebrow">Review</p>
        <h2>${reviewCount > 0 ? "오늘 복습함" : "복습함이 비어 있습니다"}</h2>
        <p>${reviewCount > 0 ? `다시 볼 카드 ${reviewCount}개가 기다리고 있습니다. 짧게 정리한 뒤 새 단어로 넘어가겠습니다.` : "헷갈린 단어를 '다시 볼래요'로 남기면 여기에서 자동으로 모아 보여드립니다."}</p>
        <div class="home-stat-row">
          <span><strong>${dailyStats.studied}</strong>오늘 카드</span>
          <span><strong>${streak.current}</strong>연속일</span>
          <span><strong>${selectedProgress.knownRate}%</strong>진도</span>
        </div>
        <div class="habit-meter">
          <div>
            <strong>오늘 루틴</strong>
            <small>카드 ${Math.min(dailyStats.studied, DAILY_WORD_GOAL)} / ${DAILY_WORD_GOAL} · 퀴즈 ${Math.min(dailyStats.quizAnswers, DAILY_QUIZ_GOAL)} / ${DAILY_QUIZ_GOAL}</small>
          </div>
          <div class="progress-line" aria-hidden="true">
            <span style="width: ${pct(dailyMission.rate)}"></span>
          </div>
        </div>
        <div class="launch-actions">
          <button class="button button--soft" type="button" data-home-action="review" ${reviewCount === 0 ? "disabled" : ""}>복습 시작</button>
          <button class="button button--danger" type="button" data-progress-reset>진도 초기화</button>
        </div>
      </article>
    `;
  }

  if (viewState.homeTab === "quiz") {
    return `
      <article class="home-focus-card">
        <p class="eyebrow">Quiz</p>
        <h2>짧은 뜻 맞히기</h2>
        <p>${escapeHtml(selectedStage.label)} · ${escapeHtml(activeUnit ? activeUnit.title : selectedLevel.label)} 범위에서 복습 카드와 미완료 카드를 우선으로 섞어 점검합니다. 틀린 단어는 자동으로 복습함에 남습니다.</p>
        <div class="home-stat-row">
          <span><strong>10</strong>문항</span>
          <span><strong>${reviewCount}</strong>복습</span>
          <span><strong>${selectedProgress.unknown}</strong>미완료</span>
        </div>
        <div class="quiz-ready-card">
          <span>추천 흐름</span>
          <strong>뜻 선택 → 예문 확인 → 오답 복습</strong>
        </div>
        <button class="button button--primary" type="button" data-home-action="quiz">퀴즈 시작</button>
      </article>
    `;
  }

  return `
    <article class="home-focus-card">
      <p class="eyebrow">Today Words</p>
      <h2>${escapeHtml(selectedArea.title)}로 오늘 루틴 시작</h2>
      <p>${escapeHtml(selectedArea.description)} ${escapeHtml(dailyMission.title)} 흐름으로 이어가겠습니다.</p>
      ${renderLearningModeTabs()}
      ${renderTodayWordPreview(getTodayWords(selectedWords))}
      <div class="guide-steps" aria-label="오늘 학습 흐름">
        <span><strong>1</strong>뜻 떠올리기</span>
        <span><strong>2</strong>예문 확인</span>
        <span><strong>3</strong>복습 저장</span>
      </div>
      <div class="home-coach-strip">
        <img src="${MASCOT_SRC}" alt="" />
        <p>${reviewCount > 0 ? `복습 카드 ${reviewCount}개를 먼저 보면 오늘 학습이 더 가벼워집니다.` : "처음에는 정답을 바로 보지 말고 3초만 떠올려보겠습니다."}</p>
      </div>
    </article>
  `;
}

function renderLearningModeTabs() {
  return `
    <div class="learning-mode-row" aria-label="학습 모드 선택">
      ${LEARNING_AREAS.map(
        (area) => `
          <button class="${viewState.learningArea === area.id ? "is-active" : ""}" type="button" data-learning-area="${escapeHtml(area.id)}">
            ${escapeHtml(area.label)}
          </button>
        `
      ).join("")}
    </div>
  `;
}

function renderTodayWordPreview(words) {
  if (words.length === 0) {
    return `
      <div class="today-word-list today-word-list--empty">
        <p>오늘 볼 단어가 없습니다. 다른 단어장을 선택하거나 복습 탭을 확인해보세요.</p>
      </div>
    `;
  }

  return `
    <div class="today-word-list" aria-label="오늘 외울 단어 미리보기">
      ${words
        .map(
          (word) => `
            <div class="today-word-card">
              <div>
                <strong>${escapeHtml(word.word)}</strong>
                <small>${escapeHtml(word.partOfSpeech)} · ${escapeHtml(word.difficulty)}</small>
              </div>
              <span>${escapeHtml(word.meaning)}</span>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function renderBottomMenu() {
  return `
    <nav class="bottom-menu" aria-label="Delphy 하단 메뉴">
      ${HOME_MENU_ITEMS.map(
        (item) => `
          <button class="bottom-menu__button ${viewState.homeTab === item.id ? "is-active" : ""}" type="button" data-home-tab="${escapeHtml(item.id)}">
            ${escapeHtml(item.label)}
          </button>
        `
      ).join("")}
    </nav>
  `;
}

function bindHomeActions() {
  app.querySelectorAll("[data-home-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.homeTab = button.dataset.homeTab;
      renderHome();
    });
  });

  app.querySelectorAll("[data-learning-area]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.learningArea = button.dataset.learningArea;
      renderHome();
    });
  });

  app.querySelectorAll("[data-select-level]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.selection = {
        category: button.dataset.category,
        level: button.dataset.level
      };
      viewState.activeUnitId = null;
      store.setLastSelection(viewState.selection);
      renderHome();
    });
  });

  app.querySelectorAll("[data-unit]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.activeUnitId = button.dataset.unit;
      renderHome();
    });
  });

  app.querySelector("[data-home-action='start']")?.addEventListener("click", () => {
    const area = getSelectedLearningArea();

    if (area.mode === "quiz") {
      startQuiz();
      return;
    }

    startStudy(viewState.selection, area.mode, {
      promptMode: area.id === "grammar" ? "meaning" : "word",
      revealExample: area.id === "reading"
    });
  });

  app.querySelector("[data-home-action='review']")?.addEventListener("click", () => {
    startStudy(viewState.selection, "review");
  });

  app.querySelector("[data-home-action='quiz']")?.addEventListener("click", () => {
    startQuiz();
  });

  app.querySelector("[data-progress-reset]")?.addEventListener("click", () => {
    if (!window.confirm("저장된 학습 진도를 초기화할까요? 단어 데이터는 삭제되지 않습니다.")) {
      return;
    }

    store.resetProgress();
    viewState.currentIndex = 0;
    viewState.meaningVisible = false;
    viewState.exampleVisible = false;
    viewState.cardFeedback = null;
    renderHome();
  });

  app.querySelector("[data-unit-reset]")?.addEventListener("click", () => {
    viewState.activeUnitId = null;
    renderHome();
  });
}

function renderHomePlatformLegacy() {
  const selectedStage = getStageBySelection(viewState.selection);
  const selectedLevel = getLevelMeta(viewState.selection);
  const selectedWords = getCurrentWordsBySelection(viewState.selection);
  const selectedProgress = store.getProgress(selectedWords);
  const reviewCount = getReviewWords(selectedWords).length;
  const selectedSummary = getLevelSummary(viewState.selection);
  const nextGuide = getNextGuide(viewState.selection);
  const dailyStats = store.getDailyStats();
  const streak = store.getStudyStreak();
  const units = getLevelUnits(viewState.selection);
  const activeUnit = getActiveUnit();
  const selectedArea = getSelectedLearningArea();
  const coachTip = getHomeCoachTip({
    stage: selectedStage,
    progress: selectedProgress,
    reviewCount,
    dailyStats,
    activeUnit
  });

  app.innerHTML = `
    <section class="home-layout home-layout--platform">
      <section class="classroom-hero classroom-hero--dashboard">
        <div class="classroom-hero__copy">
          <p class="eyebrow">Delphy Learning Platform</p>
          <h1>오늘 공부할 영어 교실을 하나만 고르겠습니다.</h1>
          <p>단어, 문장, 독해, 시험 점검을 분리해 두고 선택한 과정만 집중해서 시작합니다.</p>
          <div class="hero-quick-stats" aria-label="오늘 학습 요약">
            <span><strong>${dailyStats.studied}</strong>오늘 카드</span>
            <span><strong>${streak.current}</strong>연속일</span>
            <span><strong>${selectedProgress.knownRate}%</strong>현재 진도</span>
          </div>
        </div>
        <img class="classroom-hero__mascot" src="${MASCOT_SRC}" alt="" />
      </section>

      <section class="learning-areas" aria-label="학습 영역">
        <div class="section-heading">
          <p class="eyebrow">Study Areas</p>
          <h2>학습 영역</h2>
          <p>여러 영역을 동시에 고르지 않고, 지금 필요한 흐름 하나만 선택합니다.</p>
        </div>
        <div class="learning-area-grid">
          ${LEARNING_AREAS.map((area) => renderLearningAreaCard(area)).join("")}
        </div>
      </section>

      <section class="study-launch-panel" aria-label="선택한 학습 시작">
        <div class="study-launch-panel__main">
          <p class="eyebrow">Selected Course</p>
          <h2>${escapeHtml(selectedStage.label)} · ${escapeHtml(activeUnit ? activeUnit.title : selectedLevel.label)}</h2>
          <p>${escapeHtml(activeUnit ? activeUnit.description : selectedLevel.goal)}</p>
          <div class="selection-badges" aria-label="선택 정보">
            <span>${escapeHtml(selectedArea.label)}</span>
            <span>${escapeHtml(selectedStage.levelBand)}</span>
            <span>총 ${selectedWords.length} 카드</span>
            <span>복습 ${reviewCount}개</span>
          </div>
          <div class="progress-line" aria-hidden="true">
            <span style="width: ${pct(selectedProgress.knownRate)}"></span>
          </div>
        </div>
        <div class="study-launch-panel__side">
          <span>${escapeHtml(selectedArea.title)}</span>
          <strong>${escapeHtml(selectedArea.startLabel)}</strong>
          <p>${escapeHtml(selectedArea.description)}</p>
          <div class="launch-actions">
            <button class="button button--primary" type="button" data-home-action="start">학습 시작</button>
            <button class="button button--soft" type="button" data-home-action="review" ${reviewCount === 0 ? "disabled" : ""}>복습</button>
            <button class="button button--ghost" type="button" data-home-action="quiz">퀴즈</button>
            <button class="button button--danger" type="button" data-progress-reset>진도 초기화</button>
          </div>
        </div>
      </section>

      <section class="content-map" aria-label="학습 과정 선택">
        <div class="section-heading">
          <p class="eyebrow">Course Map</p>
          <h2>단계별 교실</h2>
          <p>각 단계는 독립 과정입니다. TOEIC은 점수대만 따로 스크롤해서 고를 수 있게 정리했습니다.</p>
        </div>
        <div class="stage-grid stage-grid--compact">
          ${STUDY_STAGES.map((stage) => renderStageSelectorCard(stage)).join("")}
        </div>
      </section>

      <section class="unit-hub" aria-label="단원별 학습">
        <div class="unit-hub__head">
          <div>
            <p class="eyebrow">Unit Focus</p>
            <h2>${escapeHtml(selectedLevel.label)} 단원 선택</h2>
            <p>단원을 고르면 바로 시작하지 않고, 위의 학습 시작 버튼으로 들어갑니다.</p>
          </div>
          <button class="button button--ghost" type="button" data-unit-reset ${activeUnit ? "" : "disabled"}>단원 선택 해제</button>
        </div>
        <div class="unit-grid unit-grid--selector">
          ${units.map((unit) => renderUnitSelectorCard(unit)).join("")}
        </div>
      </section>

      <section class="mascot-tip" aria-label="Delphy 학습 안내">
        <img src="${MASCOT_SRC}" alt="" />
        <div>
          <span>Delphy 코치</span>
          <p>${escapeHtml(coachTip)}</p>
        </div>
      </section>

      <section class="course-dashboard" aria-label="학습 흐름 안내">
        <article>
          <span>현재 위치</span>
          <strong>${escapeHtml(selectedStage.levelBand)}</strong>
          <p>${escapeHtml(selectedLevel.lessonMood)}</p>
        </article>
        <article>
          <span>추천 흐름</span>
          <strong>${escapeHtml(selectedArea.title)} → 예문 → 퀴즈</strong>
          <p>선택한 영역은 하나만 유지되며, 학습 시작 버튼을 누를 때 적용됩니다.</p>
        </article>
        <article>
          <span>다음 안내</span>
          <strong>${escapeHtml(nextGuide.label)}</strong>
          <p>${escapeHtml(nextGuide.message)}</p>
        </article>
      </section>
    </section>
  `;

  app.querySelectorAll("[data-learning-area]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.learningArea = button.dataset.learningArea;
      renderHome();
    });
  });

  app.querySelectorAll("[data-select-level]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.selection = {
        category: button.dataset.category,
        level: button.dataset.level
      };
      viewState.activeUnitId = null;
      store.setLastSelection(viewState.selection);
      renderHome();
    });
  });

  app.querySelectorAll("[data-unit]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.activeUnitId = button.dataset.unit;
      renderHome();
    });
  });

  app.querySelector("[data-home-action='start']").addEventListener("click", () => {
    const area = getSelectedLearningArea();

    if (area.mode === "quiz") {
      startQuiz();
      return;
    }

    startStudy(viewState.selection, area.mode);
  });

  app.querySelector("[data-home-action='review']").addEventListener("click", () => {
    startStudy(viewState.selection, "review");
  });

  app.querySelector("[data-home-action='quiz']").addEventListener("click", () => {
    startQuiz();
  });

  app.querySelector("[data-progress-reset]").addEventListener("click", () => {
    if (!window.confirm("저장된 학습 진도를 초기화할까요? 단어 데이터는 삭제되지 않습니다.")) {
      return;
    }

    store.resetProgress();
    viewState.currentIndex = 0;
    viewState.meaningVisible = false;
    viewState.exampleVisible = false;
    renderHome();
  });

  app.querySelector("[data-unit-reset]").addEventListener("click", () => {
    viewState.activeUnitId = null;
    renderHome();
  });
}

function renderLearningAreaCard(area) {
  const isActive = area.id === viewState.learningArea;

  return `
    <button class="learning-area-card ${isActive ? "is-active" : ""}" type="button" data-learning-area="${escapeHtml(area.id)}">
      <span>${escapeHtml(area.label)}</span>
      <strong>${escapeHtml(area.title)}</strong>
      <small>${escapeHtml(area.description)}</small>
    </button>
  `;
}

function renderUnitSelectorCard(unit) {
  const progress = getUnitProgress(unit);
  const isActive = viewState.activeUnitId === unit.id;

  return `
    <button class="unit-card ${isActive ? "is-active" : ""}" type="button" data-unit="${escapeHtml(unit.id)}">
      <span>${escapeHtml(unit.title)}</span>
      <strong>${progress.knownRate}% · ${progress.total} 카드</strong>
      <small>${escapeHtml(unit.pattern)}</small>
      <p>${escapeHtml(unit.practice)}</p>
    </button>
  `;
}

function renderStageSelectorCard(stage) {
  const isSelectedStage = stage.category === viewState.selection.category;
  const isLongLevelList = stage.levels.length > 3;
  const levelButtons = stage.levels
    .map((level) => {
      const levelWords = WORD_BANK.filter((word) => word.category === stage.category && word.level === level.label);
      const levelProgress = store.getProgress(levelWords);
      const summary = getLevelSummary({ category: stage.category, level: level.label });
      const isActive = isSelectedStage && viewState.selection.level === level.label;

      return `
        <button
          class="level-chip ${isActive ? "is-active" : ""}"
          type="button"
          data-select-level
          data-category="${escapeHtml(stage.category)}"
          data-level="${escapeHtml(level.label)}"
        >
          <span>
            <strong>${escapeHtml(level.label)}</strong>
            <small>${escapeHtml(level.lessonMood)} · 총 ${levelWords.length} 카드</small>
          </span>
          <em>${levelProgress.knownRate}%</em>
        </button>
      `;
    })
    .join("");

  return `
    <article class="stage-card ${isSelectedStage ? "is-selected" : ""}">
      <div class="stage-card__head">
        <span class="stage-number">${stage.order}</span>
        <div>
          <h2>${escapeHtml(stage.label)}</h2>
          <p>${escapeHtml(stage.classroom)}</p>
        </div>
      </div>
      <p class="stage-focus">${escapeHtml(stage.focus)}</p>
      <div class="flow-row" aria-label="${escapeHtml(stage.label)} 학습 흐름">
        ${stage.flow.map((step) => `<span>${escapeHtml(step)}</span>`).join("")}
      </div>
      <div class="level-list ${isLongLevelList ? "level-list--scroll" : ""}">
        ${levelButtons}
      </div>
    </article>
  `;
}

function renderHomeLegacy() {
  const selectedStage = getStageBySelection(viewState.selection);
  const selectedLevel = getLevelMeta(viewState.selection);
  const selectedWords = getCurrentWordsBySelection(viewState.selection);
  const selectedProgress = store.getProgress(selectedWords);
  const reviewCount = getReviewWords(selectedWords).length;
  const selectedSummary = getLevelSummary(viewState.selection);
  const nextGuide = getNextGuide(viewState.selection);
  const dailyStats = store.getDailyStats();
  const streak = store.getStudyStreak();
  const delphyTip = getDelphyTip(selectedStage, selectedProgress, reviewCount, dailyStats);
  const units = getLevelUnits(viewState.selection);
  const activeUnit = getActiveUnit();
  const learningRoute = getLearningRoute({
    stage: selectedStage,
    level: selectedLevel,
    progress: selectedProgress,
    reviewCount,
    dailyStats,
    activeUnit
  });

  app.innerHTML = `
    <section class="home-layout">
      <section class="classroom-hero">
        <div class="classroom-hero__copy">
          <p class="eyebrow">Delphy Classroom</p>
          <h1>오늘의 영어 교실을 열어볼까요?</h1>
          <p>${escapeHtml(selectedStage.classroom)}에서 ${escapeHtml(selectedLevel.goal)}.</p>
        </div>
        <img class="classroom-hero__mascot" src="${MASCOT_SRC}" alt="" />
      </section>

      <section class="today-panel" aria-label="오늘의 학습">
        <div class="today-panel__main">
          <p class="eyebrow">오늘의 학습</p>
          <h2>${escapeHtml(selectedStage.label)} · ${escapeHtml(selectedLevel.label)}</h2>
          <p>${escapeHtml(activeUnit ? activeUnit.description : selectedStage.focus)}</p>
          <div class="progress-line" aria-hidden="true">
            <span style="width: ${pct(selectedProgress.knownRate)}"></span>
          </div>
        </div>
        <div class="today-panel__stats">
          <div>
            <strong>${dailyStats.studied}</strong>
            <span>오늘 체크한 카드</span>
          </div>
          <div>
            <strong>${streak.current}</strong>
            <span>연속 학습일</span>
          </div>
          <div>
            <strong>${selectedProgress.knownRate}%</strong>
            <span>현재 범위 진행률</span>
          </div>
          <div>
            <strong>${reviewCount}</strong>
            <span>다시 볼 카드</span>
          </div>
          <div>
            <strong>${selectedWords.length}</strong>
            <span>현재 범위 카드</span>
          </div>
        </div>
        <div class="today-panel__actions">
          <button class="button button--primary" type="button" data-home-action="continue">이어 학습</button>
          <button class="button button--soft" type="button" data-home-action="review" ${reviewCount === 0 ? "disabled" : ""}>복습</button>
          <button class="button button--ghost" type="button" data-home-action="quiz">퀴즈</button>
        </div>
      </section>

      <section class="mascot-tip" aria-label="Delphy 학습 안내">
        <img src="${MASCOT_SRC}" alt="" />
        <div>
          <span>Delphy 코치</span>
          <p>${escapeHtml(delphyTip)}</p>
        </div>
      </section>

      ${renderLearningRoute(learningRoute)}

      <section class="unit-hub" aria-label="단원별 학습">
        <div class="unit-hub__head">
          <div>
            <p class="eyebrow">교재형 단원</p>
            <h2>${escapeHtml(selectedLevel.label)} 단원 허브</h2>
          </div>
          <button class="button button--ghost" type="button" data-unit-reset ${activeUnit ? "" : "disabled"}>단원 선택 해제</button>
        </div>
        <div class="unit-grid">
          ${units.map((unit) => renderUnitCard(unit)).join("")}
        </div>
      </section>

      <section class="course-dashboard" aria-label="학습 현황">
        <article>
          <span>현재 수준</span>
          <strong>${escapeHtml(selectedStage.levelBand)}</strong>
          <p>${escapeHtml(selectedLevel.lessonMood)}</p>
        </article>
        <article>
          <span>학습 범위</span>
          <strong>총 ${selectedWords.length} 카드</strong>
          <p>핵심 단어와 자주 쓰는 표현 카드를 함께 학습합니다.</p>
        </article>
        <article>
          <span>다음 안내</span>
          <strong>${escapeHtml(nextGuide.label)}</strong>
          <p>${escapeHtml(nextGuide.message)}</p>
        </article>
      </section>

      <section class="stage-grid" aria-label="학습 단계">
        ${STUDY_STAGES.map((stage) => renderStageCard(stage)).join("")}
      </section>
    </section>
  `;

  app.querySelector("[data-home-action='continue']").addEventListener("click", () => {
    startStudy(viewState.selection, "all");
  });

  app.querySelector("[data-home-action='review']").addEventListener("click", () => {
    startStudy(viewState.selection, "review");
  });

  app.querySelector("[data-home-action='quiz']").addEventListener("click", () => {
    startQuiz();
  });

  app.querySelector("[data-route-action]").addEventListener("click", (event) => {
    handleRouteAction(event.currentTarget.dataset.routeAction);
  });

  app.querySelector("[data-unit-reset]").addEventListener("click", () => {
    viewState.activeUnitId = null;
    renderHome();
  });

  app.querySelectorAll("[data-unit]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.activeUnitId = button.dataset.unit;
      startStudy(viewState.selection, "all");
    });
  });

  app.querySelectorAll("[data-start]").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.activeUnitId = null;
      startStudy({
        category: button.dataset.category,
        level: button.dataset.level
      });
    });
  });
}

function renderLearningRoute(route) {
  return `
    <section class="learning-route" aria-label="추천 학습 루트">
      <div class="learning-route__intro">
        <p class="eyebrow">추천 학습 순서</p>
        <h2>${escapeHtml(route.title)}</h2>
        <p>${escapeHtml(route.message)}</p>
      </div>
      <div class="learning-route__steps">
        ${route.steps
          .map(
            (step, index) => `
              <article class="route-step route-step--${escapeHtml(step.state)}">
                <span>${index + 1}</span>
                <strong>${escapeHtml(step.label)}</strong>
                <small>${escapeHtml(step.detail)}</small>
              </article>
            `
          )
          .join("")}
      </div>
      <button class="button button--primary" type="button" data-route-action="${escapeHtml(route.action)}">
        ${escapeHtml(route.actionLabel)}
      </button>
    </section>
  `;
}

function handleRouteAction(action) {
  if (action === "review") {
    startStudy(viewState.selection, "review");
    return;
  }

  if (action === "quiz") {
    startQuiz();
    return;
  }

  startStudy(viewState.selection, "all");
}

function renderUnitCard(unit) {
  const progress = getUnitProgress(unit);
  const isActive = viewState.activeUnitId === unit.id;

  return `
    <button class="unit-card ${isActive ? "is-active" : ""}" type="button" data-unit="${escapeHtml(unit.id)}">
      <span>${escapeHtml(unit.title)}</span>
      <strong>${progress.knownRate}% · ${progress.total} 카드</strong>
      <small>${escapeHtml(unit.pattern)}</small>
      <p>${escapeHtml(unit.practice)}</p>
    </button>
  `;
}

function renderStageCard(stage) {
  const levelButtons = stage.levels
    .map((level) => {
      const levelWords = WORD_BANK.filter((word) => word.category === stage.category && word.level === level.label);
      const levelProgress = store.getProgress(levelWords);
      const summary = getLevelSummary({ category: stage.category, level: level.label });

      return `
        <button
          class="level-chip"
          type="button"
          data-start
          data-category="${escapeHtml(stage.category)}"
          data-level="${escapeHtml(level.label)}"
        >
          <span>
            <strong>${escapeHtml(level.label)}</strong>
            <small>${escapeHtml(level.goal)} · 총 ${levelWords.length} 카드</small>
          </span>
          <em>${levelProgress.knownRate}%</em>
        </button>
      `;
    })
    .join("");

  return `
    <article class="stage-card">
      <div class="stage-card__head">
        <span class="stage-number">${stage.order}</span>
        <div>
          <h2>${escapeHtml(stage.label)}</h2>
          <p>${escapeHtml(stage.classroom)}</p>
        </div>
      </div>
      <p class="stage-focus">${escapeHtml(stage.focus)}</p>
      <div class="flow-row" aria-label="${escapeHtml(stage.label)} 학습 흐름">
        ${stage.flow.map((step) => `<span>${escapeHtml(step)}</span>`).join("")}
      </div>
      <div class="level-list">${levelButtons}</div>
    </article>
  `;
}

function startStudy(selection, mode = "all", options = {}) {
  viewState.screen = "study";
  viewState.selection = selection;
  viewState.mode = mode;
  viewState.promptMode = options.promptMode ?? viewState.promptMode;
  viewState.currentIndex = 0;
  viewState.meaningVisible = options.revealExample === true;
  viewState.exampleVisible = options.revealExample === true;
  viewState.quiz = null;
  viewState.cardFeedback = null;
  store.setLastSelection(selection);
  render();
}

function renderStudy() {
  const stage = getStageBySelection(viewState.selection);
  const level = getLevelMeta(viewState.selection);
  const allWords = getCurrentWordsBySelection(viewState.selection);
  const deck = getCardDeck();
  const progress = store.getProgress(allWords);

  if (deck.length === 0) {
    renderEmptyStudyState(stage, level, progress);
    return;
  }

  viewState.currentIndex = Math.max(0, Math.min(viewState.currentIndex, deck.length - 1));
  const word = deck[viewState.currentIndex];
  const wordState = store.getWordState(word.id);
  const cardPosition = `${viewState.currentIndex + 1} / ${deck.length}`;
  const activeUnit = getActiveUnit();
  const isMeaningFirst = viewState.promptMode === "meaning";
  const frontPrimary = isMeaningFirst ? word.meaning : word.word;
  const frontLabel = isMeaningFirst ? "뜻을 보고 영어 떠올리기" : "영어를 보고 뜻 떠올리기";
  const answerLabel = isMeaningFirst ? "영어" : "뜻";
  const answerValue = isMeaningFirst ? word.word : word.meaning;

  app.innerHTML = `
    <section class="study-layout">
      ${renderStudyHeader(stage, level, progress)}
      ${renderStudyFeedback()}

      <article class="word-card">
        <div class="word-card__top">
          <span class="mode-badge">${escapeHtml(getModeLabel())}</span>
          <button class="mode-switch" type="button" data-action="toggle-prompt">
            ${isMeaningFirst ? "영어 맞히기" : "뜻 맞히기"}
          </button>
          <span class="card-count">${cardPosition}</span>
        </div>

        ${renderCardStudySteps()}

        <div class="word-face">
          <span class="part">${escapeHtml(frontLabel)} · ${escapeHtml(word.partOfSpeech)} · ${escapeHtml(word.difficulty)}</span>
          <h1>${escapeHtml(frontPrimary)}</h1>
          ${activeUnit ? `<p class="unit-label">${escapeHtml(activeUnit.title)}</p>` : ""}
          <div class="tag-row">
            ${word.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
          </div>
        </div>

        <div class="reveal-panel ${viewState.meaningVisible ? "is-visible" : ""}">
          <span>${escapeHtml(answerLabel)}</span>
          <strong class="${viewState.meaningVisible ? "" : "is-blurred"}">${escapeHtml(answerValue)}</strong>
        </div>

        ${viewState.meaningVisible && !viewState.exampleVisible ? renderCoachPanel(word) : ""}

        ${
          viewState.exampleVisible
            ? `
              <div class="example-panel is-visible">
                <span>예문</span>
                <p>${highlightExample(word.example, word.word)}</p>
                <small>${escapeHtml(word.exampleMeaning)}</small>
              </div>
            `
            : ""
        }

        <div class="memory-state" aria-label="현재 학습 카드 상태">
          <span class="${wordState.isKnown ? "state-known" : "state-unknown"}">
            ${wordState.isKnown ? "익힌 카드" : "복습 필요"}
          </span>
          <span>복습 ${wordState.reviewCount}회</span>
        </div>

        <div class="primary-actions">
          <button class="button ${viewState.meaningVisible ? "button--soft" : "button--primary"}" type="button" data-action="toggle-meaning">
            ${viewState.meaningVisible ? "정답 숨기기" : "정답 보기"}
          </button>
          <button class="button button--soft" type="button" data-action="toggle-example">
            ${viewState.exampleVisible ? "예문 숨기기" : "예문 보기"}
          </button>
        </div>

        <div class="answer-actions">
          <button class="button button--unknown" type="button" data-action="unknown">다시 볼래요</button>
          <button class="button button--known" type="button" data-action="known">알겠어요</button>
        </div>

        <div class="nav-actions">
          <button class="icon-button" type="button" data-action="prev" aria-label="이전 카드">‹</button>
          <button class="button button--ghost" type="button" data-action="quiz">퀴즈</button>
          <button class="icon-button" type="button" data-action="next" aria-label="다음 카드">›</button>
        </div>
      </article>
    </section>
  `;

  bindCommonStudyActions();
  bindWordCardActions(deck);
}

function renderCardStudySteps() {
  const steps = [
    { label: "떠올림", active: !viewState.meaningVisible },
    { label: "확인", active: viewState.meaningVisible && !viewState.exampleVisible },
    { label: "체크", active: viewState.meaningVisible && viewState.exampleVisible }
  ];

  return `
    <div class="card-stepper" aria-label="단어 카드 학습 단계">
      ${steps
        .map(
          (step, index) => `
            <span class="${step.active ? "is-active" : ""}">
              <b>${index + 1}</b>${escapeHtml(step.label)}
            </span>
          `
        )
        .join("")}
    </div>
  `;
}

function renderStudyFeedback() {
  const feedback = viewState.cardFeedback;

  if (!feedback) {
    return "";
  }

  return `
    <div class="study-feedback study-feedback--${escapeHtml(feedback.type)}" role="status">
      <strong>${escapeHtml(feedback.title)}</strong>
      <span>${escapeHtml(feedback.message)}</span>
    </div>
  `;
}

function renderCoachPanel(word) {
  if (!viewState.meaningVisible) {
    return "";
  }

  const similarCards = getSimilarCards(word).slice(0, 2);
  const commonPhrases = word.commonPhrases.slice(0, 2);
  const relatedWords = word.relatedWords.slice(0, 4);

  return `
    <section class="coach-panel coach-panel--compact">
      <div class="coach-panel__block coach-panel__block--wide">
        <span>핵심 느낌</span>
        <p>${escapeHtml(word.usageNuance)}</p>
      </div>
      <div class="coach-mini-grid">
        <div class="coach-panel__block">
          <span>주의</span>
          <p>${escapeHtml(word.mistakePoint)}</p>
        </div>
        <div class="coach-panel__block">
          <span>비교</span>
          <p>${escapeHtml(word.contrastNote)}</p>
        </div>
      </div>
      <div class="coach-panel__block coach-panel__block--wide">
        <span>표현 묶음</span>
        <div class="coach-chip-row">
          ${commonPhrases
            .map((item) => `<small><strong>${escapeHtml(item.phrase)}</strong> ${escapeHtml(item.meaning)}</small>`)
            .join("")}
          ${relatedWords.map((related) => `<small>${escapeHtml(related)}</small>`).join("")}
          ${similarCards.map((card) => `<small><strong>${escapeHtml(card.word)}</strong> ${escapeHtml(card.meaning)}</small>`).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderStudyCompanion(stage, progress, words) {
  const dailyStats = store.getDailyStats();
  const reviewCount = getReviewWords(words).length;
  const completionText =
    progress.knownRate >= 100
      ? "이 레벨은 모두 익힌 상태입니다. 퀴즈나 복습으로 오래 기억나는지 확인해보세요."
      : getDelphyTip(stage, progress, reviewCount, dailyStats);

  return `
    <section class="study-companion">
      <img src="${MASCOT_SRC}" alt="" />
      <div>
        <span>${progress.knownRate >= 100 ? "학습 완료 피드백" : "오늘의 추천"}</span>
        <p>${escapeHtml(completionText)}</p>
      </div>
      <div class="mini-stats">
        <strong>${dailyStats.studied}</strong>
        <small>오늘 체크</small>
      </div>
    </section>
  `;
}

function highlightExample(example, word) {
  const escaped = escapeHtml(example);
  const target = escapeHtml(word);

  if (!target || target.includes(" ")) {
    return escaped;
  }

  return escaped.replace(new RegExp(`\\b${escapeRegExp(target)}\\b`, "gi"), (match) => `<mark>${match}</mark>`);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderEmptyStudyState(stage, level, progress) {
  const isReview = viewState.mode === "review";
  const title = isReview ? "지금 복습할 카드가 없습니다." : "이 레벨의 남은 카드가 없습니다.";
  const message = isReview
    ? "틀렸거나 다시 보기로 남긴 카드가 생기면 여기에서 차분히 다시 볼 수 있습니다."
    : "현재 레벨 안에서는 모두 익힌 카드로 표시되어 있습니다.";

  app.innerHTML = `
    <section class="study-layout">
      ${renderStudyHeader(stage, level, progress)}
      <article class="empty-state">
        <img src="${MASCOT_SRC}" alt="" />
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="button-row">
          <button class="button button--primary" type="button" data-action="all">현재 레벨 학습</button>
          <button class="button button--ghost" type="button" data-action="home">교실 선택</button>
        </div>
      </article>
    </section>
  `;
  bindCommonStudyActions();
}

function renderStudyHeader(stage, level, progress) {
  const activeUnit = getActiveUnit();

  return `
    <header class="study-header study-header--compact">
      <button class="button button--ghost" type="button" data-action="home">교실 선택</button>
      <div>
        <p class="eyebrow">현재 위치</p>
        <h1>${escapeHtml(activeUnit ? activeUnit.title : `${stage.label} · ${level.label}`)}</h1>
        <small>${escapeHtml(activeUnit ? activeUnit.description : level.lessonMood)} · 총 ${progress.total} 카드</small>
      </div>
      <div class="progress-line progress-line--wide" aria-hidden="true">
        <span style="width: ${pct(progress.knownRate)}"></span>
      </div>
    </header>
  `;
}

function getModeLabel() {
  if (viewState.mode === "review") {
    return "복습 교실";
  }

  if (viewState.mode === "unknown") {
    return "미완료 카드";
  }

  if (getActiveUnit()) {
    return "단원 학습";
  }

  const area = getSelectedLearningArea();

  if (area.id === "grammar") {
    return "뜻 가리기";
  }

  if (area.id === "reading") {
    return "예문 보기";
  }

  if (area.id === "test") {
    return "시험 점검";
  }

  return "단어 카드";
}

function getModeLabelLegacy() {
  if (viewState.mode === "review") {
    return "복습 교실";
  }

  if (viewState.mode === "unknown") {
    return "미완료 카드";
  }

  if (getActiveUnit()) {
    return "단원 학습";
  }

  return "현재 레벨 학습";
}

function bindCommonStudyActions() {
  app.querySelectorAll("[data-action='home']").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.screen = "home";
      render();
    });
  });

  app.querySelectorAll("[data-action='review']").forEach((button) => {
    button.addEventListener("click", () => startStudy(viewState.selection, "review"));
  });

  app.querySelectorAll("[data-action='unknown-only']").forEach((button) => {
    button.addEventListener("click", () => startStudy(viewState.selection, "unknown"));
  });

  app.querySelectorAll("[data-action='all']").forEach((button) => {
    button.addEventListener("click", () => {
      viewState.activeUnitId = null;
      startStudy(viewState.selection, "all");
    });
  });
}

function bindWordCardActions(deck) {
  app.querySelector("[data-action='toggle-prompt']").addEventListener("click", () => {
    viewState.cardFeedback = null;
    viewState.promptMode = viewState.promptMode === "word" ? "meaning" : "word";
    resetReveal();
    renderStudy();
  });

  app.querySelector("[data-action='toggle-meaning']").addEventListener("click", () => {
    viewState.meaningVisible = !viewState.meaningVisible;
    renderStudy();
  });

  app.querySelector("[data-action='toggle-example']").addEventListener("click", () => {
    viewState.exampleVisible = !viewState.exampleVisible;
    renderStudy();
  });

  app.querySelector("[data-action='known']").addEventListener("click", () => {
    store.markKnown(deck[viewState.currentIndex].id);
    viewState.cardFeedback = {
      type: "success",
      title: "좋아요",
      message: "익힌 단어로 표시했습니다. 다음 카드도 같은 리듬으로 가겠습니다."
    };
    moveNext(deck);
  });

  app.querySelector("[data-action='unknown']").addEventListener("click", () => {
    store.markUnknown(deck[viewState.currentIndex].id);
    viewState.cardFeedback = {
      type: "review",
      title: "괜찮습니다",
      message: "복습함에 남겨두었습니다. 나중에 다시 만나면 더 쉽게 떠오릅니다."
    };
    moveNext(deck);
  });

  app.querySelector("[data-action='prev']").addEventListener("click", () => {
    viewState.cardFeedback = null;
    viewState.currentIndex = viewState.currentIndex <= 0 ? deck.length - 1 : viewState.currentIndex - 1;
    resetReveal();
    renderStudy();
  });

  app.querySelector("[data-action='next']").addEventListener("click", () => {
    viewState.cardFeedback = null;
    moveNext(deck);
  });

  app.querySelector("[data-action='quiz']").addEventListener("click", () => {
    startQuiz();
  });
}

function moveNext(deck) {
  if (viewState.mode === "review" || viewState.mode === "unknown") {
    const refreshedDeck = getCardDeck();
    viewState.currentIndex = Math.min(viewState.currentIndex, Math.max(refreshedDeck.length - 1, 0));
  } else {
    viewState.currentIndex = (viewState.currentIndex + 1) % deck.length;
  }

  resetReveal();
  renderStudy();
}

function resetReveal() {
  viewState.meaningVisible = false;
  viewState.exampleVisible = false;
}

function startQuiz() {
  const sourceDeck = getCurrentWordsBySelection(viewState.selection);
  const reviewDeck = getReviewWords(sourceDeck);
  const unknownDeck = sourceDeck.filter((word) => !store.getWordState(word.id).isKnown);
  const deck = uniqueById([...shuffle(reviewDeck), ...shuffle(unknownDeck), ...shuffle(sourceDeck)]).slice(
    0,
    QUIZ_SESSION_SIZE
  );

  viewState.screen = "quiz";
  viewState.cardFeedback = null;
  viewState.quiz = {
    deck,
    currentIndex: 0,
    selectedMeaning: null,
    correctCount: 0,
    answeredCount: 0
  };
  renderQuiz();
}

function renderQuiz() {
  const quiz = viewState.quiz;
  const stage = getStageBySelection(viewState.selection);
  const level = getLevelMeta(viewState.selection);
  const quizProgress = quiz.deck.length === 0 ? 0 : Math.round((quiz.currentIndex / quiz.deck.length) * 100);

  if (!quiz || quiz.deck.length === 0) {
    viewState.screen = "home";
    renderHome();
    return;
  }

  if (quiz.currentIndex >= quiz.deck.length) {
    renderQuizResult(quiz);
    return;
  }

  const current = quiz.deck[quiz.currentIndex];
  const options = buildQuizOptions(current);
  const locked = quiz.selectedMeaning !== null;
  const isCorrect = quiz.selectedMeaning === current.meaning;

  app.innerHTML = `
    <section class="quiz-layout">
      <header class="study-header">
        <button class="button button--ghost" type="button" data-action="study">학습 카드</button>
        <div>
          <p class="eyebrow">${escapeHtml(stage.label)} · ${escapeHtml(level.label)}</p>
          <h1>뜻 맞히기</h1>
          <small>틀린 단어는 자동으로 복습함에 남겨두겠습니다.</small>
        </div>
        <div class="quiz-score">${quiz.currentIndex + 1} / ${quiz.deck.length}</div>
        <div class="progress-line progress-line--wide" aria-hidden="true">
          <span style="width: ${pct(quizProgress)}"></span>
        </div>
        <div class="learning-path" aria-label="퀴즈 흐름">
          <span>카드 보기</span>
          <span>뜻 선택</span>
          <span>해설 확인</span>
          <span>복습 저장</span>
        </div>
      </header>

      <article class="quiz-card">
        <div class="quiz-card__prompt">
          <span>가장 가까운 뜻을 고르세요</span>
          <small>${locked ? "해설을 확인한 뒤 다음 문제로 넘어갑니다." : "헷갈려도 괜찮습니다. 오답은 복습 재료가 됩니다."}</small>
        </div>
        <span class="part">${escapeHtml(current.partOfSpeech)} · ${escapeHtml(current.difficulty)}</span>
        <h1>${escapeHtml(current.word)}</h1>
        <div class="quiz-options">
          ${options
            .map((option) => {
              const selected = quiz.selectedMeaning === option;
              const correct = locked && option === current.meaning;
              const wrong = locked && selected && option !== current.meaning;
              const className = correct ? "is-correct" : wrong ? "is-wrong" : "";

              return `
                <button
                  class="quiz-option ${className}"
                  type="button"
                  data-meaning="${escapeHtml(option)}"
                  ${locked ? "disabled" : ""}
                >
                  ${escapeHtml(option)}
                </button>
              `;
            })
            .join("")}
        </div>
        ${
          locked
            ? `<div class="quiz-feedback ${isCorrect ? "is-correct" : "is-wrong"}">
                <strong>${isCorrect ? "정답이에요" : "괜찮아요, 복습에 넣었습니다"}</strong>
                <span>${escapeHtml(current.example)}</span>
                <small>${escapeHtml(current.explanation)}</small>
              </div>`
            : ""
        }
        <div class="button-row">
          <button class="button button--primary" type="button" data-action="next-question" ${locked ? "" : "disabled"}>
            다음
          </button>
        </div>
      </article>
    </section>
  `;

  app.querySelector("[data-action='study']").addEventListener("click", () => {
    viewState.screen = "study";
    viewState.quiz = null;
    renderStudy();
  });

  app.querySelectorAll(".quiz-option").forEach((button) => {
    button.addEventListener("click", () => {
      answerQuiz(button.dataset.meaning);
    });
  });

  app.querySelector("[data-action='next-question']").addEventListener("click", () => {
    quiz.currentIndex += 1;
    quiz.selectedMeaning = null;
    renderQuiz();
  });
}

function buildQuizOptions(current) {
  const selectedLevelMeanings = getCurrentWordsBySelection(viewState.selection)
    .filter((word) => word.id !== current.id)
    .map((word) => word.meaning);
  const sameStageMeanings = WORD_BANK.filter((word) => word.category === current.category && word.id !== current.id).map(
    (word) => word.meaning
  );
  const fallbackMeanings = WORD_BANK.filter((word) => word.id !== current.id).map((word) => word.meaning);
  const uniqueWrongMeanings = [...new Set([...selectedLevelMeanings, ...sameStageMeanings, ...fallbackMeanings])].filter(
    (meaning) => meaning !== current.meaning
  );

  return shuffle([current.meaning, ...shuffle(uniqueWrongMeanings).slice(0, 3)]);
}

function answerQuiz(meaning) {
  const quiz = viewState.quiz;
  const current = quiz.deck[quiz.currentIndex];
  const isCorrect = meaning === current.meaning;

  quiz.selectedMeaning = meaning;
  quiz.answeredCount += 1;

  if (isCorrect) {
    quiz.correctCount += 1;
    store.recordQuizAnswer(current.id, true);
  } else {
    store.recordQuizAnswer(current.id, false);
  }

  renderQuiz();
}

function renderQuizResult(quiz) {
  const rate = quiz.answeredCount === 0 ? 0 : Math.round((quiz.correctCount / quiz.answeredCount) * 100);
  const stage = getStageBySelection(viewState.selection);
  const level = getLevelMeta(viewState.selection);
  const nextSelection = getNextSelection(viewState.selection);
  const canMoveNext = rate >= 80 && nextSelection;
  const resultMessage =
    rate >= 80
      ? "좋습니다. 지금 흐름이면 다음 단어장으로 넘어갈 준비가 되어 있습니다."
      : "괜찮습니다. 틀린 단어만 다시 보면 다음 퀴즈가 훨씬 가벼워집니다.";

  app.innerHTML = `
    <section class="quiz-layout">
      <article class="empty-state">
        <img src="${MASCOT_SRC}" alt="" />
        <p class="eyebrow">${escapeHtml(stage.label)} · ${escapeHtml(level.label)}</p>
        <h1>${rate}% 정답</h1>
        <p>${quiz.correctCount}개는 안정적이고, ${quiz.answeredCount - quiz.correctCount}개는 복습 교실에 남겨두었습니다. ${resultMessage}</p>
        <div class="result-score-row" aria-label="퀴즈 결과 요약">
          <span><strong>${quiz.correctCount}</strong>정답</span>
          <span><strong>${quiz.answeredCount - quiz.correctCount}</strong>복습</span>
          <span><strong>${rate}%</strong>정확도</span>
        </div>
        <div class="button-row">
          <button class="button button--primary" type="button" data-action="study">학습 카드</button>
          <button class="button button--soft" type="button" data-action="review">복습</button>
          ${
            canMoveNext
              ? `<button class="button button--soft" type="button" data-action="next-course">다음 교실 준비</button>`
              : ""
          }
          <button class="button button--ghost" type="button" data-action="home">교실 선택</button>
        </div>
      </article>
    </section>
  `;

  app.querySelector("[data-action='study']").addEventListener("click", () => {
    viewState.screen = "study";
    viewState.quiz = null;
    renderStudy();
  });

  app.querySelector("[data-action='review']").addEventListener("click", () => {
    viewState.quiz = null;
    startStudy(viewState.selection, "review");
  });

  app.querySelector("[data-action='home']").addEventListener("click", () => {
    viewState.screen = "home";
    viewState.quiz = null;
    renderHome();
  });

  app.querySelector("[data-action='next-course']")?.addEventListener("click", () => {
    viewState.quiz = null;
    viewState.activeUnitId = null;
    startStudy(nextSelection, "all");
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

render();
