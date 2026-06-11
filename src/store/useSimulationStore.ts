import { create } from "zustand";
import type {
  Language,
  SimulationConfig,
  SimulationStats,
  SoundChangeRule,
} from "@/types";
import {
  createInitialState,
  stepMultiple,
  stepSimulation,
  resetSimulation,
} from "@/engine/simulation";
import { uid } from "@/utils/seed";

interface SimulationStore {
  languages: Record<string, Language>;
  rootLanguageId: string;
  currentGeneration: number;
  config: SimulationConfig;
  rules: SoundChangeRule[];
  stats: SimulationStats;
  isRunning: boolean;
  selectedLanguageId: string | null;
  compareLanguageIds: [string | null, string | null];

  start: () => void;
  pause: () => void;
  toggleRunning: () => void;
  step: (steps?: number) => void;
  reset: (newSeed?: number) => void;

  updateConfig: (partial: Partial<SimulationConfig>) => void;

  addRule: (rule: Omit<SoundChangeRule, "id">) => void;
  removeRule: (id: string) => void;
  updateRule: (id: string, partial: Partial<SoundChangeRule>) => void;
  toggleRule: (id: string) => void;

  selectLanguage: (id: string | null) => void;
  setCompareLanguage: (index: 0 | 1, id: string | null) => void;
  clearCompare: () => void;
}

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  ...createInitialState(),
  isRunning: false,
  selectedLanguageId: null,
  compareLanguageIds: [null, null],

  start: () => set({ isRunning: true }),
  pause: () => set({ isRunning: false }),
  toggleRunning: () => set({ isRunning: !get().isRunning }),

  step: (steps = 1) => {
    const state = get();
    const nextState = stepMultiple(
      {
        languages: state.languages,
        rootLanguageId: state.rootLanguageId,
        currentGeneration: state.currentGeneration,
        config: state.config,
        rules: state.rules,
        stats: state.stats,
      },
      steps,
    );
    set({
      languages: nextState.languages,
      currentGeneration: nextState.currentGeneration,
      stats: nextState.stats,
    });
  },

  reset: (newSeed) => {
    const initial = resetSimulation(newSeed);
    set({
      ...initial,
      isRunning: false,
      selectedLanguageId: null,
      compareLanguageIds: [null, null],
    });
  },

  updateConfig: (partial) =>
    set((s) => ({
      config: { ...s.config, ...partial },
    })),

  addRule: (rule) =>
    set((s) => ({
      rules: [...s.rules, { ...rule, id: uid("rule") }],
    })),

  removeRule: (id) =>
    set((s) => ({
      rules: s.rules.filter((r) => r.id !== id),
    })),

  updateRule: (id, partial) =>
    set((s) => ({
      rules: s.rules.map((r) => (r.id === id ? { ...r, ...partial } : r)),
    })),

  toggleRule: (id) =>
    set((s) => ({
      rules: s.rules.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r,
      ),
    })),

  selectLanguage: (id) => set({ selectedLanguageId: id }),

  setCompareLanguage: (index, id) =>
    set((s) => {
      const next: [string | null, string | null] = [...s.compareLanguageIds];
      next[index] = id;
      return { compareLanguageIds: next };
    }),

  clearCompare: () => set({ compareLanguageIds: [null, null] }),
}));

export { stepSimulation };
