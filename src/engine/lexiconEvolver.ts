import type { LexiconEntry, SoundChangeRule } from "@/types";
import { applyAllRules } from "./soundChange";
import { mutatePhoneme, stringSimilarity } from "@/utils/phonetics";

export function evolveLexiconEntry(
  entry: LexiconEntry,
  rules: SoundChangeRule[],
  generation: number,
  mutationRate: number,
  rng: () => number,
): { entry: LexiconEntry; changeAmount: number } {
  let currentForm = entry.currentForm;
  const newHistory = [...entry.changeHistory];
  let totalChange = 0;

  const beforeRules = currentForm;
  const { result: afterRules, appliedRules } = applyAllRules(
    currentForm,
    rules,
    generation,
    rng,
  );
  if (appliedRules.length > 0) {
    currentForm = afterRules;
    newHistory.push(...appliedRules);
    totalChange += appliedRules.reduce(
      (sum, c) => sum + (1 - stringSimilarity(c.from, c.to)),
      0,
    );
  }

  const beforeMutation = currentForm;
  const { form: afterMutation, changed } = mutatePhoneme(
    currentForm,
    rng,
    mutationRate,
  );
  if (changed && afterMutation !== beforeMutation) {
    currentForm = afterMutation;
    newHistory.push({
      generation,
      from: beforeMutation,
      to: afterMutation,
    });
    totalChange += 1 - stringSimilarity(beforeMutation, afterMutation);
  }

  return {
    entry: {
      ...entry,
      currentForm,
      changeHistory: newHistory,
    },
    changeAmount: totalChange,
  };
}

export function evolveLexicon(
  lexicon: Record<string, LexiconEntry>,
  rules: SoundChangeRule[],
  generation: number,
  mutationRate: number,
  rng: () => number,
): { lexicon: Record<string, LexiconEntry>; totalChange: number } {
  const newLexicon: Record<string, LexiconEntry> = {};
  let totalChange = 0;

  for (const [wordId, entry] of Object.entries(lexicon)) {
    const { entry: newEntry, changeAmount } = evolveLexiconEntry(
      entry,
      rules,
      generation,
      mutationRate,
      rng,
    );
    newLexicon[wordId] = newEntry;
    totalChange += changeAmount;
  }

  return { lexicon: newLexicon, totalChange };
}

export function cloneLexicon(
  lexicon: Record<string, LexiconEntry>,
): Record<string, LexiconEntry> {
  const result: Record<string, LexiconEntry> = {};
  for (const [id, entry] of Object.entries(lexicon)) {
    result[id] = {
      ...entry,
      changeHistory: entry.changeHistory.map((h) => ({ ...h })),
    };
  }
  return result;
}
