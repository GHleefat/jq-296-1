export interface LexiconChange {
  generation: number;
  from: string;
  to: string;
  ruleId?: string;
}

export interface LexiconEntry {
  wordId: string;
  gloss: string;
  originalForm: string;
  currentForm: string;
  changeHistory: LexiconChange[];
}

export interface Language {
  id: string;
  name: string;
  generation: number;
  parentId: string | null;
  childrenIds: string[];
  color: string;
  lexicon: Record<string, LexiconEntry>;
  accumulatedChange: number;
  lastDivergenceGen: number;
}

export interface SoundChangeRule {
  id: string;
  name: string;
  pattern: string;
  replacement: string;
  context?: string;
  weight: number;
  enabled: boolean;
  startGeneration: number;
}

export interface SimulationConfig {
  divergenceRate: number;
  mutationRate: number;
  randomSeed: number;
  generationsPerTick: number;
  maxLanguages: number;
  divergenceThreshold: number;
}

export interface SimulationStats {
  totalSoundChanges: number;
  totalMutations: number;
  totalDivergences: number;
}

export interface TreePosition {
  x: number;
  y: number;
}

export interface TreeNode {
  language: Language;
  position: TreePosition;
  level: number;
}
