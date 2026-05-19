import { WORD_BANK } from "../src/data/words.js";

const PRIORITY_VOCAB = {
  "수능": [
    "abundant",
    "adjacent",
    "alleviate",
    "analogy",
    "assert",
    "attain",
    "bias",
    "cease",
    "coherent",
    "compile",
    "comply",
    "comprise",
    "confer",
    "contemplate",
    "converge",
    "depict",
    "derive",
    "diminish",
    "distort",
    "empirical",
    "encompass",
    "enhance",
    "exploit",
    "feasible",
    "hinder",
    "implement",
    "impose",
    "infer",
    "intervention",
    "legitimate",
    "manipulate",
    "metaphor",
    "obsolete",
    "paradigm",
    "plausible",
    "premise",
    "relevant",
    "replicate",
    "resolve",
    "retain",
    "subtle",
    "undergo"
  ],
  "토익": [
    "acknowledge",
    "appliance",
    "appointment",
    "assignment",
    "attachment",
    "audit",
    "bid",
    "brochure",
    "bulk",
    "complimentary",
    "consensus",
    "contingency",
    "contractor",
    "credentials",
    "defective",
    "dispatch",
    "endorse",
    "enroll",
    "expedite",
    "extension",
    "inventory",
    "lease",
    "mandatory",
    "malfunction",
    "payroll",
    "procurement",
    "reimbursement",
    "shipment",
    "supplier",
    "tenant",
    "waiver",
    "withdraw"
  ],
  "토플": [
    "abiotic",
    "abundance",
    "acculturation",
    "allele",
    "alluvial",
    "aquifer",
    "assimilation",
    "bacterium",
    "biomass",
    "carbohydrate",
    "cartography",
    "celestial",
    "cognition",
    "convection",
    "crustacean",
    "deciduous",
    "equilibrium",
    "evaporation",
    "excretion",
    "fauna",
    "fermentation",
    "foraging",
    "genome",
    "glacier",
    "herbivore",
    "isotope",
    "mammal",
    "metamorphosis",
    "mineral",
    "paleolithic",
    "sediment",
    "terrestrial",
    "vegetation"
  ]
};

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9+ ]+/g, " ").replace(/\s+/g, " ").trim();
}

function isCovered(categoryWords, target) {
  const normalizedTarget = normalize(target);
  return categoryWords.some((word) => {
    const normalizedWord = normalize(word);
    return normalizedWord === normalizedTarget || normalizedWord.split(" ").includes(normalizedTarget);
  });
}

const wordsByCategory = new Map();

for (const card of WORD_BANK) {
  const words = wordsByCategory.get(card.category) ?? [];
  words.push(card.word);
  wordsByCategory.set(card.category, words);
}

const report = Object.entries(PRIORITY_VOCAB).map(([category, targets]) => {
  const categoryWords = wordsByCategory.get(category) ?? [];
  const missing = targets.filter((target) => !isCovered(categoryWords, target));

  return {
    category,
    checked: targets.length,
    covered: targets.length - missing.length,
    missing
  };
});

console.log(JSON.stringify(report, null, 2));
