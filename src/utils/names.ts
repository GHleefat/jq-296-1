const LANGUAGE_PREFIXES = [
  "Proto",
  "Old",
  "Middle",
  "High",
  "Low",
  "New",
  "Upper",
  "Lower",
  "Eastern",
  "Western",
  "Northern",
  "Southern",
  "Classical",
  "Vulgar",
  "Standard",
];

const LANGUAGE_ROOTS = [
  "Indo",
  "German",
  "Slav",
  "Celtic",
  "Italic",
  "Hellenic",
  "Baltic",
  "Anatolian",
  "Armenian",
  "Albanian",
  "Iranian",
  "Indic",
  "Uralic",
  "Turkic",
  "Semitic",
  "Hamitic",
  "Bantu",
  "Austro",
  "Sino",
  "Tibetan",
];

const LANGUAGE_SUFFIXES = [
  "ic",
  "ish",
  "ian",
  "ese",
  "ic",
  "an",
  "ine",
  "on",
  "ic",
  "ian",
];

export function generateLanguageName(seed: number, generation: number): string {
  const s = seed + generation * 7919;
  const idx1 = Math.abs(Math.sin(s) * 10000) % LANGUAGE_PREFIXES.length;
  const idx2 = Math.abs(Math.sin(s + 1) * 10000) % LANGUAGE_ROOTS.length;
  const idx3 = Math.abs(Math.sin(s + 2) * 10000) % LANGUAGE_SUFFIXES.length;

  const prefix = LANGUAGE_PREFIXES[Math.floor(idx1)];
  const root = LANGUAGE_ROOTS[Math.floor(idx2)];
  const suffix = LANGUAGE_SUFFIXES[Math.floor(idx3)];

  if (generation === 0) {
    return `Proto-${root}${suffix}`;
  }

  const usePrefix = generation < 4 && Math.sin(s + 3) > 0.3;
  if (usePrefix) {
    return `${prefix} ${root}${suffix}`;
  }
  return `${root}${suffix}`;
}

export function generateShortName(seed: number, generation: number): string {
  const s = seed + generation * 7919;
  const idx = Math.abs(Math.sin(s) * 10000) % LANGUAGE_ROOTS.length;
  return LANGUAGE_ROOTS[Math.floor(idx)];
}
