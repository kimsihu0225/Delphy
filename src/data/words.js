import { buildWordBank } from "./buildWordBank.js";
import { STUDY_STAGES as STUDY_STAGE_DEFINITIONS, WORD_SCHEMA_VERSION } from "./studyStages.js";
import { COURSE_UNITS as COURSE_UNIT_DEFINITIONS } from "./courseUnits.js";
import { LEVEL_PACKS } from "./wordPacks.js";
import { LEVEL_PACKS_ROUND2 } from "./wordPacksRound2.js";
import { LEVEL_PACKS_ROUND3 } from "./wordPacksRound3.js";
import { LEVEL_PACKS_ROUND4 } from "./wordPacksRound4.js";
import { LEVEL_PACKS_PRIORITY } from "./wordPacksPriority.js";

function deepFreeze(value) {
  if (Array.isArray(value)) {
    value.forEach(deepFreeze);
  } else if (value && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
  }

  return Object.freeze(value);
}

const allLevelPacks = [
  ...LEVEL_PACKS,
  ...LEVEL_PACKS_ROUND2,
  ...LEVEL_PACKS_ROUND3,
  ...LEVEL_PACKS_ROUND4,
  ...LEVEL_PACKS_PRIORITY
];
const builtWordBank = buildWordBank(allLevelPacks);

export { WORD_SCHEMA_VERSION };
export const STUDY_STAGES = deepFreeze(STUDY_STAGE_DEFINITIONS);
export const COURSE_UNITS = deepFreeze(COURSE_UNIT_DEFINITIONS);
export const WORD_BANK = deepFreeze(builtWordBank);
export const WORD_PACK_SUMMARY = deepFreeze(
  Object.values(
    allLevelPacks.reduce((summary, pack) => {
      const key = `${pack.category}|${pack.level}`;
      const seedCount = pack.entries.trim().split("\n").filter(Boolean).length;
      const previous = summary[key] ?? {
        id: key,
        category: pack.category,
        level: pack.level,
        targetCount: 0,
        seedCount: 0,
        packCount: 0
      };

      summary[key] = {
        ...previous,
        targetCount: previous.targetCount + pack.targetCount,
        seedCount: previous.seedCount + seedCount,
        packCount: previous.packCount + 1
      };

      return summary;
    }, {})
  )
);
