import { useState } from "react";
import { Plus, Trash2, ToggleLeft, ToggleRight, FileText } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";
import { testRule } from "@/engine/soundChange";
import type { SoundChangeRule } from "@/types";

export default function RuleEditor() {
  const rules = useSimulationStore((s) => s.rules);
  const addRule = useSimulationStore((s) => s.addRule);
  const removeRule = useSimulationStore((s) => s.removeRule);
  const updateRule = useSimulationStore((s) => s.updateRule);
  const toggleRule = useSimulationStore((s) => s.toggleRule);

  const [showForm, setShowForm] = useState(false);
  const [newRule, setNewRule] = useState<Omit<SoundChangeRule, "id">>({
    name: "",
    pattern: "",
    replacement: "",
    weight: 0.2,
    enabled: true,
    startGeneration: 0,
  });
  const [testText, setTestText] = useState("woda");

  const handleAdd = () => {
    if (!newRule.name || !newRule.pattern) return;
    addRule(newRule);
    setNewRule({
      name: "",
      pattern: "",
      replacement: "",
      weight: 0.2,
      enabled: true,
      startGeneration: 0,
    });
    setShowForm(false);
  };

  const testResult = testRule(newRule.pattern, newRule.replacement, testText);

  return (
    <div className="panel p-4 flex flex-col flex-1 min-h-0">
      <div className="panel-title flex items-center justify-between">
        <span className="flex items-center gap-2">
          <FileText size={16} />
          音变规则
        </span>
        <button
          className="btn btn-primary text-xs px-2 py-1"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={12} className="inline mr-1" />
          添加
        </button>
      </div>

      {showForm && (
        <div className="mb-4 p-3 rounded-md bg-sepia-300/60 border border-bronze-500/30 animate-fade-in">
          <div className="grid grid-cols-2 gap-2 mb-2">
            <input
              className="input-field text-xs"
              placeholder="规则名称"
              value={newRule.name}
              onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
            />
            <input
              className="input-field text-xs"
              type="number"
              placeholder="起始代数"
              value={newRule.startGeneration}
              onChange={(e) =>
                setNewRule({
                  ...newRule,
                  startGeneration: parseInt(e.target.value) || 0,
                })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <input
              className="input-field text-xs font-mono"
              placeholder="匹配模式 (正则)"
              value={newRule.pattern}
              onChange={(e) =>
                setNewRule({ ...newRule, pattern: e.target.value })
              }
            />
            <input
              className="input-field text-xs font-mono"
              placeholder="替换为"
              value={newRule.replacement}
              onChange={(e) =>
                setNewRule({ ...newRule, replacement: e.target.value })
              }
            />
          </div>
          <div className="flex gap-2 items-center mb-2">
            <label className="text-xs text-parchment-300 w-16">权重</label>
            <input
              type="range"
              className="slider flex-1"
              min={0.05}
              max={1}
              step={0.05}
              value={newRule.weight}
              onChange={(e) =>
                setNewRule({ ...newRule, weight: parseFloat(e.target.value) })
              }
            />
            <span className="font-mono text-xs text-bronze-400 w-10 text-right">
              {(newRule.weight * 100).toFixed(0)}%
            </span>
          </div>
          <div className="flex gap-2 items-center mb-2">
            <label className="text-xs text-parchment-300 w-16">测试词</label>
            <input
              className="input-field text-xs font-mono flex-1"
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
            />
            <span className="font-mono text-xs text-forest-400">
              → {testResult.valid ? testResult.result : "无效"}
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button
              className="btn btn-secondary text-xs"
              onClick={() => setShowForm(false)}
            >
              取消
            </button>
            <button
              className="btn btn-primary text-xs"
              onClick={handleAdd}
              disabled={!newRule.name || !newRule.pattern || !testResult.valid}
            >
              添加规则
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {rules.length === 0 && (
          <div className="text-center text-parchment-300/50 text-sm py-8">
            暂无音变规则
          </div>
        )}
        {rules.map((rule) => (
          <div
            key={rule.id}
            className={`p-2.5 rounded-md border transition-all ${
              rule.enabled
                ? "bg-sepia-100/60 border-bronze-500/30"
                : "bg-sepia-200/30 border-bronze-500/10 opacity-50"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-serif text-sm text-parchment-100">
                {rule.name}
              </span>
              <div className="flex items-center gap-1">
                <span className="tag border-bronze-500/30 text-bronze-400 text-[10px]">
                  G{rule.startGeneration}+
                </span>
                <span className="tag border-forest-500/30 text-forest-400 text-[10px]">
                  {(rule.weight * 100).toFixed(0)}%
                </span>
                <button
                  className="p-1 hover:bg-sepia-50 rounded transition-colors"
                  onClick={() => toggleRule(rule.id)}
                  title={rule.enabled ? "禁用" : "启用"}
                >
                  {rule.enabled ? (
                    <ToggleRight size={14} className="text-forest-400" />
                  ) : (
                    <ToggleLeft size={14} className="text-parchment-300" />
                  )}
                </button>
                <button
                  className="p-1 hover:bg-red-500/20 rounded transition-colors"
                  onClick={() => removeRule(rule.id)}
                  title="删除"
                >
                  <Trash2 size={12} className="text-red-400/70" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <code className="text-parchment-200 bg-sepia-300/50 px-1.5 py-0.5 rounded">
                /{rule.pattern}/
              </code>
              <span className="text-bronze-400">→</span>
              <code className="text-forest-400 bg-sepia-300/50 px-1.5 py-0.5 rounded">
                {rule.replacement || "∅"}
              </code>
            </div>
            <div className="mt-1.5 flex gap-1">
              <input
                type="range"
                className="slider h-1"
                min={0.05}
                max={1}
                step={0.05}
                value={rule.weight}
                onChange={(e) =>
                  updateRule(rule.id, { weight: parseFloat(e.target.value) })
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
