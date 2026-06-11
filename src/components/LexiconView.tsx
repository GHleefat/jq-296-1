import { BookOpen, X, GitCompare } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import type { Language } from "@/types";

export default function LexiconView() {
  const languages = useSimulationStore((s) => s.languages);
  const selectedId = useSimulationStore((s) => s.selectedLanguageId);
  const selectLanguage = useSimulationStore((s) => s.selectLanguage);
  const setCompareLanguage = useSimulationStore((s) => s.setCompareLanguage);
  const compareIds = useSimulationStore((s) => s.compareLanguageIds);

  const selected: Language | null = selectedId ? languages[selectedId] : null;

  if (!selected) {
    return (
      <div className="panel p-4 flex flex-col flex-1 min-h-0">
        <div className="panel-title flex items-center gap-2">
          <BookOpen size={16} />
          词汇表
        </div>
        <div className="flex-1 flex items-center justify-center text-parchment-300/50 text-sm text-center">
          <div>
            <BookOpen size={36} className="mx-auto mb-3 opacity-30" />
            点击语言树中的节点
            <br />
            查看该语言的词汇表
          </div>
        </div>
      </div>
    );
  }

  const entries = Object.values(selected.lexicon);

  return (
    <div className="panel p-4 flex flex-col flex-1 min-h-0">
      <div className="panel-title flex items-center justify-between">
        <span className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: selected.color }}
          />
          <BookOpen size={16} />
          {selected.name} · 词汇表
        </span>
        <div className="flex gap-1">
          <button
            className="btn btn-secondary text-xs px-2 py-1"
            title="加入对比 A"
            onClick={() => setCompareLanguage(0, selected.id)}
          >
            <GitCompare size={12} className="inline mr-1" />A
          </button>
          <button
            className="btn btn-secondary text-xs px-2 py-1"
            title="加入对比 B"
            onClick={() => setCompareLanguage(1, selected.id)}
          >
            <GitCompare size={12} className="inline mr-1" />B
          </button>
          <button
            className="btn btn-secondary text-xs px-2 py-1"
            onClick={() => selectLanguage(null)}
          >
            <X size={12} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs mb-2 px-1">
        <span className="text-parchment-300">
          词汇数:{" "}
          <span className="font-mono text-parchment-100">{entries.length}</span>
        </span>
        <span className="text-parchment-300 text-right">
          代数:{" "}
          <span className="font-mono text-parchment-100">
            G{selected.generation}
          </span>
        </span>
        <span className="text-parchment-300">
          父语:{" "}
          <span className="font-serif text-parchment-100">
            {selected.parentId ? languages[selected.parentId]?.name : "—"}
          </span>
        </span>
        <span className="text-parchment-300 text-right">
          子语:{" "}
          <span className="font-mono text-parchment-100">
            {selected.childrenIds.length}
          </span>
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-sepia-200 z-10">
            <tr className="text-parchment-300 text-xs border-b border-bronze-500/20">
              <th className="text-left py-1.5 px-2 font-medium">词义</th>
              <th className="text-left py-1.5 px-2 font-medium">原始形式</th>
              <th className="text-left py-1.5 px-2 font-medium">当前形式</th>
              <th className="text-right py-1.5 px-2 font-medium">变化</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const changed = entry.currentForm !== entry.originalForm;
              const compareA = compareIds[0]
                ? languages[compareIds[0]]?.lexicon[entry.wordId]
                : null;
              const compareB = compareIds[1]
                ? languages[compareIds[1]]?.lexicon[entry.wordId]
                : null;
              return (
                <tr
                  key={entry.wordId}
                  className="border-b border-bronze-500/10 hover:bg-sepia-100/40 transition-colors"
                >
                  <td className="py-1.5 px-2 font-serif text-parchment-100">
                    {entry.gloss}
                  </td>
                  <td className="py-1.5 px-2 font-mono text-xs text-parchment-300">
                    {entry.originalForm}
                  </td>
                  <td
                    className={`py-1.5 px-2 font-mono text-sm ${
                      changed ? "text-bronze-400" : "text-parchment-200"
                    }`}
                  >
                    {entry.currentForm}
                    {compareA && (
                      <div className="text-[10px] text-forest-400/80 mt-0.5">
                        A: {compareA.currentForm}
                      </div>
                    )}
                    {compareB && (
                      <div className="text-[10px] text-rose-400/80 mt-0.5">
                        B: {compareB.currentForm}
                      </div>
                    )}
                  </td>
                  <td className="py-1.5 px-2 text-right">
                    {changed && (
                      <span className="tag border-bronze-500/40 text-bronze-400 text-[10px]">
                        {entry.changeHistory.length}次
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
