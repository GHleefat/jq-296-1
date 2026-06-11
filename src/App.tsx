import { useEffect, useState } from "react";
import { useSimulationStore } from "@/store/useSimulationStore";
import LanguageTree from "@/components/LanguageTree";
import ControlPanel from "@/components/ControlPanel";
import RuleEditor from "@/components/RuleEditor";
import LexiconView from "@/components/LexiconView";
import ComparisonPanel from "@/components/ComparisonPanel";
import StatusBar from "@/components/StatusBar";
import { BookOpenText, GitCompare } from "lucide-react";

export default function App() {
  const isRunning = useSimulationStore((s) => s.isRunning);
  const step = useSimulationStore((s) => s.step);
  const config = useSimulationStore((s) => s.config);
  const [rightTab, setRightTab] = useState<"lexicon" | "compare">("lexicon");

  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = Math.max(50, 600 - config.generationsPerTick * 40);
    const timer = setInterval(() => {
      step(config.generationsPerTick);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isRunning, step, config.generationsPerTick]);

  return (
    <div className="w-full h-full flex flex-col bg-sepia-300 bg-noise bg-parchment-texture">
      <header className="h-16 flex items-center justify-between px-6 border-b border-bronze-500/20 bg-sepia-200/70 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-bronze-400 to-bronze-600 flex items-center justify-center shadow-node">
            <span className="font-display text-sepia-300 text-xl font-bold">
              L
            </span>
          </div>
          <div>
            <h1 className="font-display text-xl text-parchment-50 tracking-wide text-glow">
              同源语言演化模拟器
            </h1>
            <p className="text-[11px] text-parchment-300/70 font-serif italic">
              Glottochronological Simulation Lab
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3 text-xs text-parchment-300/60">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-forest-400" />
              现代语言
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-bronze-400" />
              原始语
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full border border-parchment-300/40" />
              中间语
            </span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        <aside className="w-72 flex flex-col gap-3 p-3 border-r border-bronze-500/20 min-h-0">
          <ControlPanel />
          <RuleEditor />
        </aside>

        <main className="flex-1 flex flex-col p-3 gap-3 min-h-0">
          <div className="flex-1 min-h-0">
            <LanguageTree />
          </div>
        </main>

        <aside className="w-80 flex flex-col gap-3 p-3 border-l border-bronze-500/20 min-h-0">
          <div className="flex gap-1 p-1 bg-sepia-200/80 rounded-lg border border-bronze-500/20">
            <button
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-serif transition-all ${
                rightTab === "lexicon"
                  ? "bg-bronze-500/20 text-bronze-400 shadow-inner"
                  : "text-parchment-300 hover:text-parchment-100"
              }`}
              onClick={() => setRightTab("lexicon")}
            >
              <BookOpenText size={13} />
              词汇表
            </button>
            <button
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-serif transition-all ${
                rightTab === "compare"
                  ? "bg-bronze-500/20 text-bronze-400 shadow-inner"
                  : "text-parchment-300 hover:text-parchment-100"
              }`}
              onClick={() => setRightTab("compare")}
            >
              <GitCompare size={13} />
              相似度对比
            </button>
          </div>
          <div className="flex-1 min-h-0">
            {rightTab === "lexicon" ? <LexiconView /> : <ComparisonPanel />}
          </div>
        </aside>
      </div>

      <StatusBar />
    </div>
  );
}
