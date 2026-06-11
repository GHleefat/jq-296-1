import type {
  Language,
  LexiconEntry,
  SimulationConfig,
  SimulationStats,
  SoundChangeRule,
} from "@/types";
import { protoLexiconData } from "@/data/protoLexicon";
import { defaultSoundChangeRules } from "@/data/defaultRules";
import { evolveLexicon, cloneLexicon } from "./lexiconEvolver";
import { createSeededRandom, uid } from "@/utils/seed";
import { generateLanguageName } from "@/utils/names";
import { getLanguageColor } from "@/utils/colors";

export interface SimulationStateData {
  languages: Record<string, Language>;
  rootLanguageId: string;
  currentGeneration: number;
  config: SimulationConfig;
  rules: SoundChangeRule[];
  stats: SimulationStats;
}

export function createInitialState(
  seed: number = Date.now(),
): SimulationStateData {
  const rng = createSeededRandom(seed);

  const protoLexicon: Record<string, LexiconEntry> = {};
  for (const w of protoLexiconData) {
    protoLexicon[w.wordId] = {
      wordId: w.wordId,
      gloss: w.gloss,
      originalForm: w.form,
      currentForm: w.form,
      changeHistory: [],
    };
  }

  const rootId = uid("lang");
  const rootLanguage: Language = {
    id: rootId,
    name: generateLanguageName(seed, 0),
    generation: 0,
    parentId: null,
    childrenIds: [],
    color: getLanguageColor(seed, 0),
    lexicon: protoLexicon,
    accumulatedChange: 0,
    lastDivergenceGen: 0,
  };

  return {
    languages: { [rootId]: rootLanguage },
    rootLanguageId: rootId,
    currentGeneration: 0,
    config: {
      divergenceRate: 0.04,
      mutationRate: 0.08,
      randomSeed: seed,
      generationsPerTick: 1,
      maxLanguages: 12,
      divergenceThreshold: 0.15,
    },
    rules: defaultSoundChangeRules.map((r) => ({ ...r })),
    stats: {
      totalSoundChanges: 0,
      totalMutations: 0,
      totalDivergences: 0,
    },
  };
}

function createDaughterLanguage(
  parent: Language,
  generation: number,
  index: number,
  totalSisters: number,
  seed: number,
): Language {
  const subSeed = seed + generation * 131 + index * 977;
  return {
    id: uid("lang"),
    name: generateLanguageName(subSeed, generation),
    generation,
    parentId: parent.id,
    childrenIds: [],
    color: getLanguageColor(subSeed, index + generation),
    lexicon: cloneLexicon(parent.lexicon),
    accumulatedChange: parent.accumulatedChange * 0.3,
    lastDivergenceGen: generation,
  };
}

export function stepSimulation(
  state: SimulationStateData,
): SimulationStateData {
  const rng = createSeededRandom(
    state.config.randomSeed + state.currentGeneration * 7919,
  );
  const newLanguages: Record<string, Language> = {};
  const newStats = { ...state.stats };
  let soundChangesThisStep = 0;
  let mutationsThisStep = 0;
  let divergencesThisStep = 0;

  for (const [id, lang] of Object.entries(state.languages)) {
    const { lexicon: evolvedLexicon, totalChange } = evolveLexicon(
      lang.lexicon,
      state.rules,
      state.currentGeneration + 1,
      state.config.mutationRate,
      rng,
    );
    soundChangesThisStep += Math.floor(totalChange * 2);
    mutationsThisStep += Math.ceil(totalChange * 3);

    newLanguages[id] = {
      ...lang,
      lexicon: evolvedLexicon,
      accumulatedChange: lang.accumulatedChange + totalChange,
    };
  }

  const nextGen = state.currentGeneration + 1;
  const leafLangs = Object.values(newLanguages).filter(
    (l) => l.childrenIds.length === 0,
  );
  const currentLangCount = Object.keys(newLanguages).length;

  for (const leaf of leafLangs) {
    if (currentLangCount + divergencesThisStep >= state.config.maxLanguages)
      break;

    const gensSinceDivergence = nextGen - leaf.lastDivergenceGen;
    const divergenceScore =
      leaf.accumulatedChange * state.config.divergenceRate +
      gensSinceDivergence * 0.01;

    if (
      divergenceScore > state.config.divergenceThreshold &&
      rng() < state.config.divergenceRate * 2 &&
      gensSinceDivergence >= 3
    ) {
      const numDaughters = rng() < 0.7 ? 2 : 1;
      const daughters: Language[] = [];

      for (let i = 0; i < numDaughters; i++) {
        if (
          currentLangCount + divergencesThisStep + daughters.length >=
          state.config.maxLanguages
        )
          break;
        daughters.push(
          createDaughterLanguage(
            newLanguages[leaf.id],
            nextGen,
            i,
            numDaughters,
            state.config.randomSeed + divergencesThisStep * 17,
          ),
        );
      }

      if (daughters.length > 0) {
        newLanguages[leaf.id] = {
          ...newLanguages[leaf.id],
          childrenIds: daughters.map((d) => d.id),
          accumulatedChange: 0,
        };
        for (const d of daughters) {
          newLanguages[d.id] = d;
        }
        divergencesThisStep += daughters.length;
      }
    }
  }

  return {
    ...state,
    languages: newLanguages,
    currentGeneration: nextGen,
    stats: {
      totalSoundChanges: newStats.totalSoundChanges + soundChangesThisStep,
      totalMutations: newStats.totalMutations + mutationsThisStep,
      totalDivergences: newStats.totalDivergences + divergencesThisStep,
    },
  };
}

export function stepMultiple(
  state: SimulationStateData,
  steps: number,
): SimulationStateData {
  let s = state;
  for (let i = 0; i < steps; i++) {
    s = stepSimulation(s);
  }
  return s;
}

export function resetSimulation(seed?: number): SimulationStateData {
  return createInitialState(seed ?? Date.now());
}
