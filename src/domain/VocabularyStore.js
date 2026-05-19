import { WORD_SCHEMA_VERSION } from "../data/words.js";

const DEFAULT_STORAGE_KEY = "delphy.studyState.v1";

export class VocabularyStore {
  #storage;
  #storageKey;
  #state;
  #wordIds;
  #onChange;

  constructor(words, options = {}) {
    this.#storage = options.storage ?? window.localStorage;
    this.#storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;
    this.#wordIds = new Set(words.map((word) => word.id));
    this.#onChange = typeof options.onChange === "function" ? options.onChange : null;
    this.#state = this.#load();
  }

  get storageKey() {
    return this.#storageKey;
  }

  getWordState(wordId) {
    this.#assertWordId(wordId);
    const saved = this.#state.words[wordId] ?? {};

    return {
      isKnown: saved.isKnown === true,
      reviewCount: Number.isInteger(saved.reviewCount) ? saved.reviewCount : 0,
      lastReviewedAt: typeof saved.lastReviewedAt === "string" ? saved.lastReviewedAt : null
    };
  }

  getDailyStats(dateKey = this.#getTodayKey()) {
    const saved = this.#state.dailyStats[dateKey] ?? {};

    return {
      date: dateKey,
      studied: Number.isInteger(saved.studied) ? saved.studied : 0,
      known: Number.isInteger(saved.known) ? saved.known : 0,
      needsReview: Number.isInteger(saved.needsReview) ? saved.needsReview : 0,
      quizAnswers: Number.isInteger(saved.quizAnswers) ? saved.quizAnswers : 0
    };
  }

  getStudyStreak() {
    return {
      current: Number.isInteger(this.#state.streak.current) ? this.#state.streak.current : 0,
      longest: Number.isInteger(this.#state.streak.longest) ? this.#state.streak.longest : 0,
      lastStudyDate: typeof this.#state.streak.lastStudyDate === "string" ? this.#state.streak.lastStudyDate : null
    };
  }

  getLastSelection() {
    const selection = this.#state.lastSelection;

    if (!selection) {
      return null;
    }

    return {
      category: selection.category,
      level: selection.level
    };
  }

  setLastSelection(selection) {
    if (!selection || typeof selection.category !== "string" || typeof selection.level !== "string") {
      return;
    }

    this.#state = {
      ...this.#state,
      lastSelection: {
        category: selection.category,
        level: selection.level
      },
      updatedAt: new Date().toISOString()
    };
    this.#commit();
  }

  resetProgress() {
    const lastSelection = this.getLastSelection();
    this.#state = {
      ...this.#createEmptyState(),
      lastSelection
    };
    this.#commit();
  }

  markKnown(wordId) {
    this.#updateWord(wordId, true, "card");
  }

  markUnknown(wordId) {
    this.#updateWord(wordId, false, "card");
  }

  recordQuizAnswer(wordId, isKnown) {
    this.#updateWord(wordId, isKnown, "quiz");
  }

  getProgress(words) {
    const total = words.length;
    const known = words.reduce((count, word) => count + (this.getWordState(word.id).isKnown ? 1 : 0), 0);
    const reviewed = words.reduce(
      (count, word) => count + (this.getWordState(word.id).reviewCount > 0 ? 1 : 0),
      0
    );

    return {
      total,
      known,
      unknown: Math.max(total - known, 0),
      reviewed,
      knownRate: total === 0 ? 0 : Math.round((known / total) * 100),
      reviewedRate: total === 0 ? 0 : Math.round((reviewed / total) * 100)
    };
  }

  getSnapshot() {
    return {
      schemaVersion: this.#state.schemaVersion,
      updatedAt: this.#state.updatedAt,
      lastSelection: this.getLastSelection(),
      dailyStats: {
        ...this.#state.dailyStats
      },
      streak: this.getStudyStreak(),
      words: Object.fromEntries(
        Object.entries(this.#state.words).map(([wordId, state]) => [
          wordId,
          {
            isKnown: state.isKnown === true,
            reviewCount: Number.isInteger(state.reviewCount) ? state.reviewCount : 0,
            lastReviewedAt: typeof state.lastReviewedAt === "string" ? state.lastReviewedAt : null
          }
        ])
      )
    };
  }

  #updateWord(wordId, isKnown, source) {
    this.#assertWordId(wordId);
    const previous = this.getWordState(wordId);
    const now = new Date();
    const nowIso = now.toISOString();
    const todayKey = this.#getTodayKey(now);
    const previousDailyStats = this.getDailyStats(todayKey);
    const nextDailyStats = {
      studied: previousDailyStats.studied + 1,
      known: previousDailyStats.known + (isKnown ? 1 : 0),
      needsReview: previousDailyStats.needsReview + (isKnown ? 0 : 1),
      quizAnswers: previousDailyStats.quizAnswers + (source === "quiz" ? 1 : 0)
    };
    const nextStreak = this.#getNextStreak(todayKey);

    this.#state = {
      ...this.#state,
      updatedAt: nowIso,
      dailyStats: {
        ...this.#state.dailyStats,
        [todayKey]: nextDailyStats
      },
      streak: nextStreak,
      words: {
        ...this.#state.words,
        [wordId]: {
          isKnown,
          reviewCount: previous.reviewCount + 1,
          lastReviewedAt: nowIso
        }
      }
    };

    this.#commit();
  }

  #assertWordId(wordId) {
    if (!this.#wordIds.has(wordId)) {
      throw new Error(`Unknown word id: ${wordId}`);
    }
  }

  #load() {
    try {
      const raw = this.#storage.getItem(this.#storageKey);

      if (!raw) {
        return this.#createEmptyState();
      }

      return this.#normalize(JSON.parse(raw));
    } catch {
      return this.#createEmptyState();
    }
  }

  #normalize(value) {
    const state = value && typeof value === "object" ? value : {};
    const words = state.words && typeof state.words === "object" ? state.words : {};
    const dailyStats = state.dailyStats && typeof state.dailyStats === "object" ? state.dailyStats : {};
    const normalizedWords = {};
    const normalizedDailyStats = {};

    Object.entries(words).forEach(([wordId, wordState]) => {
      if (!this.#wordIds.has(wordId) || !wordState || typeof wordState !== "object") {
        return;
      }

      normalizedWords[wordId] = {
        isKnown: wordState.isKnown === true,
        reviewCount: Number.isInteger(wordState.reviewCount) && wordState.reviewCount >= 0 ? wordState.reviewCount : 0,
        lastReviewedAt: typeof wordState.lastReviewedAt === "string" ? wordState.lastReviewedAt : null
      };
    });

    Object.entries(dailyStats).forEach(([dateKey, stats]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !stats || typeof stats !== "object") {
        return;
      }

      normalizedDailyStats[dateKey] = {
        studied: Number.isInteger(stats.studied) && stats.studied >= 0 ? stats.studied : 0,
        known: Number.isInteger(stats.known) && stats.known >= 0 ? stats.known : 0,
        needsReview: Number.isInteger(stats.needsReview) && stats.needsReview >= 0 ? stats.needsReview : 0,
        quizAnswers: Number.isInteger(stats.quizAnswers) && stats.quizAnswers >= 0 ? stats.quizAnswers : 0
      };
    });

    const lastSelection =
      state.lastSelection &&
      typeof state.lastSelection.category === "string" &&
      typeof state.lastSelection.level === "string"
        ? {
            category: state.lastSelection.category,
            level: state.lastSelection.level
          }
        : null;

    const streak = state.streak && typeof state.streak === "object" ? state.streak : {};

    return {
      schemaVersion: WORD_SCHEMA_VERSION,
      updatedAt: typeof state.updatedAt === "string" ? state.updatedAt : new Date().toISOString(),
      lastSelection,
      dailyStats: normalizedDailyStats,
      streak: {
        current: Number.isInteger(streak.current) && streak.current >= 0 ? streak.current : 0,
        longest: Number.isInteger(streak.longest) && streak.longest >= 0 ? streak.longest : 0,
        lastStudyDate: typeof streak.lastStudyDate === "string" ? streak.lastStudyDate : null
      },
      words: normalizedWords
    };
  }

  #createEmptyState() {
    return {
      schemaVersion: WORD_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      lastSelection: null,
      dailyStats: {},
      streak: {
        current: 0,
        longest: 0,
        lastStudyDate: null
      },
      words: {}
    };
  }

  #getTodayKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  #getNextStreak(todayKey) {
    const current = this.getStudyStreak();

    if (current.lastStudyDate === todayKey) {
      return current;
    }

    const yesterday = new Date(`${todayKey}T00:00:00`);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = this.#getTodayKey(yesterday);
    const nextCurrent = current.lastStudyDate === yesterdayKey ? current.current + 1 : 1;

    return {
      current: nextCurrent,
      longest: Math.max(current.longest, nextCurrent),
      lastStudyDate: todayKey
    };
  }

  #commit() {
    this.#storage.setItem(this.#storageKey, JSON.stringify(this.#state));

    if (this.#onChange) {
      this.#onChange(this.getSnapshot());
    }
  }
}
