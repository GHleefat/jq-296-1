import { useMemo } from "react";
import { Scale, X, ArrowRightLeft } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { stringSimilarity } from "@/utils/phonetics";
import { countLeafLanguages } from "@/engine/languageTree";

export default function ComparisonPanel() {
  const languages = useSimulationStore((s) => s.languages);
  const compareIds = useSimulationStore((s) => s.compareLanguageIds);
  const setCompareLanguage = useSimulationStore((s) => s.setCompareLanguage);
  const clearCompare = useSimulationStore((s) => s.clearCompare);

  const langA = compareIds[0] ? languages[compareIds[0]] : null;
  const langB = compareIds[1] ? languages[compareIds[1]] : null;
  const langList = Object.values(languages);
  const leafCount = countLeafLanguages(languages);

  const similarityData = useMemo(() => {
    if (!langA || !langB) return null;
    const entriesA = Object.values(langA.lexicon);
    const entriesB = Object.values(langB.lexicon);
    const wordSims: Array<{
      wordId: string;
      gloss: string;
      formA: string;
      formB: string;
      sim: number;
    }> = [];
    let totalSim = 0;
    for (const ea of entriesA) {
      const eb = entriesB.find((e) => e.wordId === ea.wordId);
      if (eb) {
        const sim = stringSimilarity(ea.currentForm, eb.currentForm);
        wordSims.push({
          wordId: ea.wordId,
          gloss: ea.gloss,
          formA: ea.currentForm,
          formB: eb.currentForm,
          sim,
        });
        totalSim += sim;
      }
    }
    const avgSim = wordSims.length > 0 ? totalSim / wordSims.length : 0;
    const identical = wordSims.filter((w) => w.sim === 1).length;
    const completelyDifferent = wordSims.filter((w) => w.sim < 0.3).length;
    return { wordSims, avgSim, identical, completelyDifferent };
  }, [langA, langB]);

  return (
    <div className="panel p-4 flex flex-col h-full min-h-0">
      <div className="panel-title flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Scale size={16} />
          语言相似度对比
        </span>
        {(langA || langB) && (
          <button
            className="btn btn-secondary text-xs px-2 py-1"
            onClick={clearCompare}
          >
            <X size={12} className="inline mr-1" />
            清空
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="text-xs text-parchment-300 block mb-1">
            语言 A
          </label>
          <select
            className="input-field w-full text-xs"
            value={compareIds[0] ?? ""}
            onChange={(e) => setCompareLanguage(0, e.target.value || null)}
          >
            <option value="">选择...</option>
            {langList.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-parchment-300 block mb-1">
            语言 B
          </label>
          <select
            className="input-field w-full text-xs"
            value={compareIds[1] ?? ""}
            onChange={(e) => setCompareLanguage(1, e.target.value || null)}
          >
            <option value="">选择...</option>
            {langList.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!similarityData && (
        <div className="flex-1 flex items-center justify-center text-parchment-300/50 text-sm text-center">
          <div>
            <ArrowRightLeft size={36} className="mx-auto mb-3 opacity-30" />
            选择两种语言进行对比
            <br />
            （共 {langList.length} 种语言，
            {leafCount} 种现代语言）
          </div>
        </div>
      )}

      {similarityData && (
        <>
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="bg-sepia-100/50 rounded p-2 text-center border border-bronze-500/20">
              <div className="text-[10px] text-parchment-300 mb-0.5">
                整体相似度
              </div>
              <div
                className="font-display text-2xl"
                style={{
                  color:
                    similarityData.avgSim > 0.7
                      ? "#5a806b"
                      : similarityData.avgSim > 0.4
                        ? "#c9a24a"
                        : "#f87171",
                }}
              >
                {(similarityData.avgSim * 100).toFixed(1)}%
              </div>
            </div>
            <div className="bg-sepia-100/50 rounded p-2 text-center border border-bronze-500/20">
              <div className="text-[10px] text-parchment-300 mb-0.5">
                完全相同
              </div>
              <div className="font-mono text-lg text-forest-400">
                {similarityData.identical}
              </div>
            </div>
            <div className="bg-sepia-100/50 rounded p-2 text-center border border-bronze-500/20">
              <div className="text-[10px] text-parchment-300 mb-0.5">
                差异较大
              </div>
              <div className="font-mono text-lg text-rose-400">
                {similarityData.completelyDifferent}
              </div>
            </div>
          </div>

          <div className="mb-2">
            <div className="flex justify-between text-[10px] text-parchment-300 mb-1">
              <span>词汇相似度分布</span>
              <span>共 {similarityData.wordSims.length} 个同源词</span>
            </div>
            <div className="h-3 bg-sepia-100 rounded-full overflow-hidden flex">
              {similarityData.wordSims.map((w, i) => (
                <div
                  key={i}
                  className="h-full transition-all"
                  style={{
                    width: `${100 / similarityData.wordSims.length}%`,
                    backgroundColor:
                      w.sim > 0.7
                        ? "#5a806b"
                        : w.sim > 0.4
                          ? "#c9a24a"
                          : "#f87171",
                  }}
                  title={`${w.gloss}: ${(w.sim * 100).toFixed(0)}%`}
                />
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-sepia-200 z-10">
                <tr className="text-parchment-300 border-b border-bronze-500/20">
                  <th className="text-left py-1 px-2 font-medium">词义</th>
                  <th className="text-left py-1 px-2 font-medium">
                    <span className="text-forest-400">A</span> · {langA?.name}
                  </th>
                  <th className="text-left py-1 px-2 font-medium">
                    <span className="text-rose-400">B</span> · {langB?.name}
                  </th>
                  <th className="text-right py-1 px-2 font-medium">相似度</th>
                </tr>
              </thead>
              <tbody>
                {similarityData.wordSims
                  .sort((a, b) => a.sim - b.sim)
                  .map((w) => (
                    <tr
                      key={w.wordId}
                      className="border-b border-bronze-500/10 hover:bg-sepia-100/40"
                    >
                      <td className="py-1 px-2 font-serif text-parchment-100">
                        {w.gloss}
                      </td>
                      <td className="py-1 px-2 font-mono text-forest-400/90">
                        {w.formA}
                      </td>
                      <td className="py-1 px-2 font-mono text-rose-400/90">
                        {w.formB}
                      </td>
                      <td className="py-1 px-2 text-right font-mono">
                        <span
                          style={{
                            color:
                              w.sim > 0.7
                                ? "#5a806b"
                                : w.sim > 0.4
                                  ? "#c9a24a"
                                  : "#f87171",
                          }}
                        >
                          {(w.sim * 100).toFixed(0)}%
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
