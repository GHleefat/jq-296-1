import type { SoundChangeRule } from "@/types";
import type { LexiconChange } from "@/types";
import { weightedPick, createSeededRandom } from "@/utils/seed";

export function applySoundChangeRule(
  form: string,
  rule: SoundChangeRule,
  rng: () => number,
): { result: string; applied: boolean } {
  if (!rule.enabled) return { result: form, applied: false };
  if (rng() > rule.weight) return { result: form, applied: false };

  try {
    const regex = new RegExp(rule.pattern, "g");
    const matches = form.match(regex);
    if (!matches || matches.length === 0) {
      return { result: form, applied: false };
    }
    const newForm = form.replace(regex, rule.replacement);
    return { result: newForm, applied: newForm !== form };
  } catch {
    return { result: form, applied: false };
  }
}

export function applyAllRules(
  form: string,
  rules: SoundChangeRule[],
  generation: number,
  rng: () => number,
): { result: string; appliedRules: LexiconChange[] } {
  let current = form;
  const changes: LexiconChange[] = [];

  const activeRules = rules.filter(
    (r) => r.enabled && r.startGeneration <= generation,
  );

  for (const rule of activeRules) {
    const before = current;
    const { result, applied } = applySoundChangeRule(current, rule, rng);
    if (applied && result !== before) {
      current = result;
      changes.push({
        generation,
        from: before,
        to: result,
        ruleId: rule.id,
      });
    }
  }

  return { result: current, appliedRules: changes };
}

export function testRule(
  pattern: string,
  replacement: string,
  text: string,
): {
  valid: boolean;
  result: string;
  error?: string;
} {
  try {
    const regex = new RegExp(pattern, "g");
    const result = text.replace(regex, replacement);
    return { valid: true, result };
  } catch (e) {
    return {
      valid: false,
      result: text,
      error: e instanceof Error ? e.message : "Invalid regex",
    };
  }
}

export { createSeededRandom, weightedPick };
