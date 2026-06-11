import { Play, Pause, SkipForward, RotateCcw, Settings } from "lucide-react";
import { useSimulationStore } from "@/store/useSimulationStore";

export default function ControlPanel() {
  const isRunning = useSimulationStore((s) => s.isRunning);
  const currentGen = useSimulationStore((s) => s.currentGeneration);
  const config = useSimulationStore((s) => s.config);
  const toggleRunning = useSimulationStore((s) => s.toggleRunning);
  const step = useSimulationStore((s) => s.step);
  const reset = useSimulationStore((s) => s.reset);
  const updateConfig = useSimulationStore((s) => s.updateConfig);

  return (
    <div className="panel p-4">
      <div className="panel-title flex items-center gap-2">
        <Settings size={16} />
        演化控制
      </div>

      <div className="flex gap-2 mb-5">
        <button
          className={`btn flex-1 flex items-center justify-center gap-1.5 ${
            isRunning
              ? "bg-bronze-500/20 border-bronze-400 text-bronze-400"
              : "btn-primary"
          }`}
          onClick={toggleRunning}
        >
          {isRunning ? <Pause size={14} /> : <Play size={14} />}
          {isRunning ? "暂停" : "开始"}
        </button>
        <button
          className="btn btn-secondary flex items-center gap-1.5"
          onClick={() => step(1)}
          disabled={isRunning}
        >
          <SkipForward size={14} />
          单步
        </button>
        <button
          className="btn btn-secondary flex items-center gap-1.5"
          onClick={() => step(10)}
          disabled={isRunning}
        >
          +10
        </button>
        <button
          className="btn btn-secondary flex items-center gap-1.5"
          onClick={() => reset()}
          title="重置模拟"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-parchment-200">变化速率</span>
            <span className="font-mono text-bronze-400">
              {(config.mutationRate * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            className="slider"
            min={0.01}
            max={0.3}
            step={0.01}
            value={config.mutationRate}
            onChange={(e) =>
              updateConfig({ mutationRate: parseFloat(e.target.value) })
            }
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-parchment-200">分化频率</span>
            <span className="font-mono text-bronze-400">
              {(config.divergenceRate * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            className="slider"
            min={0.01}
            max={0.15}
            step={0.005}
            value={config.divergenceRate}
            onChange={(e) =>
              updateConfig({ divergenceRate: parseFloat(e.target.value) })
            }
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-parchment-200">分化阈值</span>
            <span className="font-mono text-bronze-400">
              {config.divergenceThreshold.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            className="slider"
            min={0.05}
            max={0.4}
            step={0.01}
            value={config.divergenceThreshold}
            onChange={(e) =>
              updateConfig({
                divergenceThreshold: parseFloat(e.target.value),
              })
            }
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-parchment-200">最大语言数</span>
            <span className="font-mono text-bronze-400">
              {config.maxLanguages}
            </span>
          </div>
          <input
            type="range"
            className="slider"
            min={3}
            max={20}
            step={1}
            value={config.maxLanguages}
            onChange={(e) =>
              updateConfig({ maxLanguages: parseInt(e.target.value) })
            }
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-parchment-200">随机种子</span>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              className="input-field flex-1 text-xs"
              value={config.randomSeed}
              onChange={(e) =>
                updateConfig({ randomSeed: parseInt(e.target.value) || 0 })
              }
            />
            <button
              className="btn btn-secondary text-xs"
              onClick={() =>
                updateConfig({
                  randomSeed: Math.floor(Math.random() * 1000000),
                })
              }
            >
              随机
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-bronze-500/20">
        <div className="text-xs text-parchment-300 flex justify-between">
          <span>当前代数</span>
          <span className="font-display text-bronze-400 text-base">
            G{currentGen}
          </span>
        </div>
      </div>
    </div>
  );
}
