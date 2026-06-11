import { Activity, TreeDeciduous, GitBranch, Sparkles } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { countLeafLanguages } from "@/engine/languageTree";

export default function StatusBar() {
  const currentGen = useSimulationStore((s) => s.currentGeneration);
  const languages = useSimulationStore((s) => s.languages);
  const stats = useSimulationStore((s) => s.stats);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const selectedId = useSimulationStore((s) => s.selectedLanguageId);
  const selected = selectedId ? languages[selectedId] : null;
  const leafCount = countLeafLanguages(languages);
  const totalLangs = Object.keys(languages).length;

  return (
    <div className="h-10 bg-sepia-300/90 border-t border-bronze-500/30 flex items-center px-4 gap-6 text-xs">
      <div className="flex items-center gap-2">
        <Activity
          size={12}
          className={
            isRunning ? "text-forest-400 animate-pulse" : "text-parchment-300"
          }
        />
        <span className="text-parchment-300">状态</span>
        <span
          className={`font-mono ${
            isRunning ? "text-forest-400" : "text-parchment-200"
          }`}
        >
          {isRunning ? "运行中" : "已暂停"}
        </span>
      </div>

      <div className="h-4 w-px bg-bronze-500/30" />

      <div className="flex items-center gap-2">
        <TreeDeciduous size={12} className="text-bronze-400" />
        <span className="text-parchment-300">代数</span>
        <span className="font-mono text-parchment-100">G{currentGen}</span>
      </div>

      <div className="h-4 w-px bg-bronze-500/30" />

      <div className="flex items-center gap-2">
        <GitBranch size={12} className="text-bronze-400" />
        <span className="text-parchment-300">语言</span>
        <span className="font-mono text-parchment-100">
          {totalLangs}{" "}
          <span className="text-parchment-400">({leafCount} 叶子)</span>
        </span>
      </div>

      <div className="h-4 w-px bg-bronze-500/30" />

      <div className="flex items-center gap-2">
        <Sparkles size={12} className="text-bronze-400" />
        <span className="text-parchment-300">音变</span>
        <span className="font-mono text-parchment-100">
          {stats.totalSoundChanges}
        </span>
        <span className="text-parchment-400 ml-2">分化</span>
        <span className="font-mono text-parchment-100">
          {stats.totalDivergences}
        </span>
      </div>

      <div className="flex-1" />

      {selected && (
        <div className="flex items-center gap-2 animate-fade-in">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: selected.color }}
          />
          <span className="text-parchment-300">选中</span>
          <span className="font-serif text-bronze-400">{selected.name}</span>
          <span className="text-parchment-400 font-mono">
            G{selected.generation}
          </span>
        </div>
      )}
    </div>
  );
}
