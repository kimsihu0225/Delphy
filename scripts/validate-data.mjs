import { COURSE_UNITS, STUDY_STAGES, WORD_BANK, WORD_PACK_SUMMARY, WORD_SCHEMA_VERSION } from "../src/data/words.js";

const REQUIRED_FIELDS = [
  "id",
  "word",
  "meaning",
  "partOfSpeech",
  "difficulty",
  "topic",
  "unitId",
  "example",
  "exampleMeaning",
  "explanation",
  "usageNuance",
  "contrastNote",
  "mistakePoint",
  "commonPhrases",
  "relatedWords",
  "category",
  "level",
  "tags",
  "isKnown",
  "reviewCount"
];

const MINIMUM_COUNTS = {
  "초등": 1150,
  "중등": 1800,
  "고등": 2100,
  "수능": 1900,
  "토익": 2400,
  "토플": 3300
};

const UNIT_REQUIRED_FIELDS = ["id", "category", "level", "title", "description", "topics", "pattern", "practice"];
const MINIMUM_UNIT_CARD_COUNT = 50;

const ids = new Set();
const wordsByCategory = new Map();
const countsByCategory = new Map();

for (const word of WORD_BANK) {
  for (const field of REQUIRED_FIELDS) {
    if (!(field in word)) {
      throw new Error(`${word.id ?? "unknown"} missing ${field}`);
    }
  }

  if (ids.has(word.id)) {
    throw new Error(`Duplicate id: ${word.id}`);
  }

  ids.add(word.id);

  if (!Array.isArray(word.commonPhrases) || word.commonPhrases.length < 2) {
    throw new Error(`${word.id} needs common phrases`);
  }

  if (!Array.isArray(word.relatedWords) || word.relatedWords.length === 0) {
    throw new Error(`${word.id} needs related words`);
  }

  if (!Array.isArray(word.tags) || word.tags.length === 0) {
    throw new Error(`${word.id} needs tags`);
  }

  const stage = STUDY_STAGES.find((item) => item.category === word.category);

  if (!stage) {
    throw new Error(`${word.id} has unknown category: ${word.category}`);
  }

  if (!stage.levels.some((level) => level.label === word.level)) {
    throw new Error(`${word.id} has unknown level: ${word.level}`);
  }

  const categoryWords = wordsByCategory.get(word.category) ?? new Set();

  if (categoryWords.has(word.word)) {
    throw new Error(`Duplicate word/expression in ${word.category}: ${word.word}`);
  }

  categoryWords.add(word.word);
  wordsByCategory.set(word.category, categoryWords);
  countsByCategory.set(word.category, (countsByCategory.get(word.category) ?? 0) + 1);
}

for (const [category, minimum] of Object.entries(MINIMUM_COUNTS)) {
  const count = countsByCategory.get(category) ?? 0;

  if (count < minimum) {
    throw new Error(`${category} count ${count} is below minimum ${minimum}`);
  }
}

const unitIds = new Set();
const unitSummaries = COURSE_UNITS.map((unit) => {
  for (const field of UNIT_REQUIRED_FIELDS) {
    if (!(field in unit)) {
      throw new Error(`${unit.id ?? "unknown"} missing unit field ${field}`);
    }
  }

  if (unitIds.has(unit.id)) {
    throw new Error(`Duplicate course unit id: ${unit.id}`);
  }

  unitIds.add(unit.id);

  if (!Array.isArray(unit.topics) || unit.topics.length === 0) {
    throw new Error(`${unit.id} needs topics`);
  }

  const stage = STUDY_STAGES.find((item) => item.category === unit.category);

  if (!stage) {
    throw new Error(`${unit.id} has unknown category: ${unit.category}`);
  }

  if (!stage.levels.some((level) => level.label === unit.level)) {
    throw new Error(`${unit.id} has unknown level: ${unit.level}`);
  }

  const cardCount = WORD_BANK.filter(
    (word) => word.category === unit.category && word.level === unit.level && unit.topics.includes(word.topic)
  ).length;

  if (cardCount < MINIMUM_UNIT_CARD_COUNT) {
    throw new Error(`${unit.id} has only ${cardCount} linked cards`);
  }

  return {
    id: unit.id,
    category: unit.category,
    level: unit.level,
    cardCount
  };
});

console.log(
  JSON.stringify(
    {
      schemaVersion: WORD_SCHEMA_VERSION,
      totalCards: WORD_BANK.length,
      countsByCategory: Object.fromEntries(countsByCategory),
      units: unitSummaries,
      packs: WORD_PACK_SUMMARY
    },
    null,
    2
  )
);
