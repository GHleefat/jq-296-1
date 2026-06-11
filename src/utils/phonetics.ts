import { createSeededRandom, randomChoice } from "./seed";

const VOWELS = ["a", "e", "i", "o", "u", "ā", "ē", "ī", "ō", "ū"];
const CONSONANTS = [
  "p",
  "b",
  "t",
  "d",
  "k",
  "g",
  "m",
  "n",
  "s",
  "h",
  "l",
  "r",
  "w",
  "j",
  "f",
  "v",
  "θ",
  "ð",
  "ʃ",
  "ʒ",
  "tʃ",
  "dʒ",
  "ɣ",
  "x",
];
const DIPHTHONGS = ["ai", "ei", "oi", "au", "eu", "ou"];

export function isVowel(ch: string): boolean {
  return VOWELS.includes(ch.toLowerCase());
}

export function isConsonant(ch: string): boolean {
  return CONSONANTS.includes(ch.toLowerCase());
}

export function randomVowel(rng: () => number): string {
  return randomChoice(rng, VOWELS);
}

export function randomConsonant(rng: () => number): string {
  return randomChoice(rng, CONSONANTS);
}

export function randomPhoneme(rng: () => number): string {
  return rng() < 0.45 ? randomVowel(rng) : randomConsonant(rng);
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0),
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[m][n];
}

export function stringSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const dist = levenshteinDistance(a, b);
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - dist / maxLen;
}

export function mutatePhoneme(
  form: string,
  rng: () => number,
  mutationRate: number,
): { form: string; changed: boolean } {
  if (rng() > mutationRate || form.length === 0) {
    return { form, changed: false };
  }
  const chars = [...form];
  const pos = Math.floor(rng() * chars.length);
  const roll = rng();

  if (roll < 0.35 && chars.length > 1) {
    chars.splice(pos, 1);
  } else if (roll < 0.7) {
    chars[pos] = randomPhoneme(rng);
  } else {
    chars.splice(pos, 0, randomPhoneme(rng));
  }

  const newForm = chars.join("");
  return { form: newForm || form, changed: newForm !== form };
}

export { createSeededRandom, DIPHTHONGS };
