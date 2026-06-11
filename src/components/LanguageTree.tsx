import { useEffect, useMemo, useRef, useState } from "react";
import type { Language, TreePosition } from "@/types";
import { layoutLanguageTree, getLanguageDepth } from "@/engine/languageTree";
import { useSimulationStore } from "@/store/useSimulationStore";

interface Props {
  onNodeClick?: (langId: string) => void;
}

export default function LanguageTree({ onNodeClick }: Props) {
  const languages = useSimulationStore((s) => s.languages);
  const rootId = useSimulationStore((s) => s.rootLanguageId);
  const selectedId = useSimulationStore((s) => s.selectedLanguageId);
  const compareIds = useSimulationStore((s) => s.compareLanguageIds);
  const selectLanguage = useSimulationStore((s) => s.selectLanguage);

  const containerRef = useRef<HTMLDivElement>(null);
  const [viewSize, setViewSize] = useState({ w: 800, h: 600 });
  const [view, setView] = useState({ zoom: 1, tx: 0, ty: 0 });
  const [dragging, setDragging] = useState<{ sx: number; sy: number } | null>(
    null,
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      setViewSize({ w: el.clientWidth, h: el.clientHeight });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(() => {
    if (!rootId)
      return {
        nodes: {} as Record<string, TreePosition>,
        bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0 },
        levels: 0,
      };
    return layoutLanguageTree(languages, rootId, {
      levelGap: 130,
      nodeGap: 170,
      paddingX: 120,
      paddingY: 80,
    });
  }, [languages, rootId]);

  const { nodes, bounds } = layout;

  const contentW = bounds.maxX - bounds.minX + 200;
  const contentH = bounds.maxY - bounds.minY + 160;
  const vbW = Math.max(contentW, viewSize.w);
  const vbH = Math.max(contentH, viewSize.h);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = -e.deltaY * 0.0015;
    setView((v) => ({
      ...v,
      zoom: Math.max(0.3, Math.min(3, v.zoom + delta)),
    }));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".lang-node")) return;
    setDragging({ sx: e.clientX - view.tx, sy: e.clientY - view.ty });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    setView((v) => ({
      ...v,
      tx: e.clientX - dragging.sx,
      ty: e.clientY - dragging.sy,
    }));
  };

  const handleMouseUp = () => setDragging(null);

  const edges = useMemo(() => {
    const list: Array<{
      from: TreePosition;
      to: TreePosition;
      id: string;
      color: string;
    }> = [];
    for (const lang of Object.values(languages)) {
      if (lang.parentId && nodes[lang.parentId] && nodes[lang.id]) {
        list.push({
          from: nodes[lang.parentId],
          to: nodes[lang.id],
          id: `${lang.parentId}-${lang.id}`,
          color: lang.color,
        });
      }
    }
    return list;
  }, [languages, nodes]);

  const isInCompare = (id: string) =>
    compareIds[0] === id || compareIds[1] === id;

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative overflow-hidden rounded-lg border border-bronze-500/20 bg-sepia-300/40"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ cursor: dragging ? "grabbing" : "grab" }}
    >
      <div className="absolute top-3 right-3 flex gap-2 z-10">
        <button
          className="btn btn-secondary text-xs"
          onClick={() =>
            setView((v) => ({ ...v, zoom: Math.min(3, v.zoom + 0.2) }))
          }
        >
          +
        </button>
        <button
          className="btn btn-secondary text-xs"
          onClick={() =>
            setView((v) => ({ ...v, zoom: Math.max(0.3, v.zoom - 0.2) }))
          }
        >
          −
        </button>
        <button
          className="btn btn-secondary text-xs"
          onClick={() => setView({ zoom: 1, tx: 0, ty: 0 })}
        >
          重置
        </button>
      </div>

      <div className="absolute top-3 left-3 text-xs text-parchment-200/60 z-10">
        缩放: {(view.zoom * 100).toFixed(0)}%
      </div>

      <svg width={viewSize.w} height={viewSize.h} style={{ display: "block" }}>
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(201,162,74,0.06)"
              strokeWidth="1"
            />
          </pattern>
          <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(201,162,74,0.4)" />
            <stop offset="100%" stopColor="rgba(201,162,74,0)" />
          </radialGradient>
        </defs>

        <g
          transform={`translate(${view.tx + vbW / 2 - (bounds.maxX + bounds.minX) / 2}, ${view.ty + 20}) scale(${view.zoom})`}
          style={{ transformOrigin: "center" }}
        >
          <rect
            x={bounds.minX - 100}
            y={bounds.minY - 100}
            width={contentW}
            height={contentH}
            fill="url(#grid)"
          />

          {edges.map((edge) => {
            const midY = (edge.from.y + edge.to.y) / 2;
            const path = `M ${edge.from.x} ${edge.from.y + 24} C ${edge.from.x} ${midY}, ${edge.to.x} ${midY}, ${edge.to.x} ${edge.to.y - 24}`;
            return (
              <path
                key={edge.id}
                d={path}
                fill="none"
                stroke={edge.color}
                strokeWidth={1.5}
                strokeDasharray="4 3"
                opacity={0.6}
              />
            );
          })}

          {Object.values(languages).map((lang) => {
            const pos = nodes[lang.id];
            if (!pos) return null;
            const isRoot = !lang.parentId;
            const isLeaf = lang.childrenIds.length === 0;
            const isSelected = selectedId === lang.id;
            const isHovered = hoveredId === lang.id;
            const inCompare = isInCompare(lang.id);
            const depth = getLanguageDepth(languages, lang.id);
            const r = isRoot ? 28 : isLeaf ? 20 : 22;

            return (
              <g
                key={lang.id}
                className="lang-node cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  selectLanguage(lang.id);
                  onNodeClick?.(lang.id);
                }}
                onMouseEnter={() => setHoveredId(lang.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{ animation: "fadeIn 0.5s ease-out" }}
              >
                {(isSelected || isHovered) && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r + 16}
                    fill="url(#nodeGlow)"
                    className="animate-pulse-slow"
                  />
                )}

                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={r}
                  fill={lang.color}
                  stroke={
                    isSelected
                      ? "#f5ecd7"
                      : inCompare
                        ? "#5a806b"
                        : "rgba(245,236,215,0.4)"
                  }
                  strokeWidth={isSelected ? 3 : inCompare ? 2.5 : 1.5}
                  style={{
                    filter: isSelected
                      ? "drop-shadow(0 0 8px rgba(201,162,74,0.6))"
                      : undefined,
                  }}
                />

                <text
                  x={pos.x}
                  y={pos.y - r - 10}
                  textAnchor="middle"
                  className="fill-parchment-50 font-serif"
                  style={{
                    fontSize: isRoot ? 14 : 12,
                    fontWeight: isRoot ? 600 : 500,
                  }}
                >
                  {lang.name}
                </text>

                <text
                  x={pos.x}
                  y={pos.y + r + 18}
                  textAnchor="middle"
                  className="fill-parchment-300 font-mono"
                  style={{ fontSize: 10 }}
                >
                  第{depth}代 · G{lang.generation}
                </text>

                {!isLeaf && (
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-sepia-300 font-display"
                    style={{ fontSize: isRoot ? 14 : 11, fontWeight: 700 }}
                  >
                    {lang.childrenIds.length}
                  </text>
                )}
                {isLeaf && (
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-parchment-100 font-serif"
                    style={{ fontSize: 9 }}
                  >
                    ◆
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
