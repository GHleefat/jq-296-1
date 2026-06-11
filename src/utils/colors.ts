const LANGUAGE_COLORS = [
  "#c9a24a",
  "#5a806b",
  "#8b5cf6",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#ef4444",
  "#84cc16",
  "#f97316",
  "#a855f7",
  "#14b8a6",
  "#eab308",
  "#6366f1",
  "#22c55e",
  "#d946ef",
  "#0ea5e9",
];

export function getLanguageColor(seed: number, index: number): string {
  const s = Math.abs(Math.sin(seed + index * 137.5) * 10000);
  return LANGUAGE_COLORS[Math.floor(s) % LANGUAGE_COLORS.length];
}

export function mixColor(color: string, amount: number): string {
  const hex = color.replace("#", "");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);

  const factor = 1 + amount;
  const nr = Math.max(0, Math.min(255, Math.round(r * factor)));
  const ng = Math.max(0, Math.min(255, Math.round(g * factor)));
  const nb = Math.max(0, Math.min(255, Math.round(b * factor)));

  return `#${nr.toString(16).padStart(2, "0")}${ng.toString(16).padStart(2, "0")}${nb.toString(16).padStart(2, "0")}`;
}
