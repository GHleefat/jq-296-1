import type { Language, TreePosition, TreeNode } from "@/types";

interface LayoutNode {
  id: string;
  children: LayoutNode[];
  x: number;
  y: number;
  width: number;
  height: number;
  level: number;
}

function buildLayoutTree(
  languages: Record<string, Language>,
  rootId: string,
): LayoutNode {
  const build = (id: string, level: number): LayoutNode => {
    const lang = languages[id];
    if (!lang) {
      return {
        id,
        children: [],
        x: 0,
        y: 0,
        width: 1,
        height: 1,
        level,
      };
    }
    const children = lang.childrenIds.map((cid) => build(cid, level + 1));
    return {
      id,
      children,
      x: 0,
      y: 0,
      width: Math.max(
        1,
        children.reduce((s, c) => s + c.width, 0),
      ),
      height: 1,
      level,
    };
  };
  return build(rootId, 0);
}

function assignPositions(
  node: LayoutNode,
  startX: number,
  levelGap: number,
  nodeGap: number,
): void {
  node.y = node.level * levelGap;

  if (node.children.length === 0) {
    node.x = startX;
    return;
  }

  let cursor = startX;
  for (const child of node.children) {
    assignPositions(child, cursor, levelGap, nodeGap);
    cursor += child.width * nodeGap;
  }

  const firstChild = node.children[0];
  const lastChild = node.children[node.children.length - 1];
  node.x = (firstChild.x + lastChild.x) / 2;
}

export function layoutLanguageTree(
  languages: Record<string, Language>,
  rootId: string,
  options: {
    levelGap?: number;
    nodeGap?: number;
    paddingX?: number;
    paddingY?: number;
  } = {},
): {
  nodes: Record<string, TreePosition>;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  levels: number;
} {
  const {
    levelGap = 120,
    nodeGap = 160,
    paddingX = 80,
    paddingY = 60,
  } = options;

  const root = buildLayoutTree(languages, rootId);
  assignPositions(root, 0, levelGap, nodeGap);

  const positions: Record<string, TreePosition> = {};
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  let maxLevel = 0;

  const collect = (node: LayoutNode) => {
    const x = node.x + paddingX;
    const y = node.y + paddingY;
    positions[node.id] = { x, y };
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    maxLevel = Math.max(maxLevel, node.level);
    for (const child of node.children) collect(child);
  };
  collect(root);

  return {
    nodes: positions,
    bounds: { minX, maxX, minY, maxY },
    levels: maxLevel + 1,
  };
}

export function getTreeNodes(
  languages: Record<string, Language>,
  positions: Record<string, TreePosition>,
): TreeNode[] {
  return Object.entries(languages).map(([id, lang]) => {
    let level = 0;
    let cur: Language | null = lang;
    while (cur?.parentId) {
      cur = languages[cur.parentId] ?? null;
      level++;
    }
    return {
      language: lang,
      position: positions[id] ?? { x: 0, y: 0 },
      level,
    };
  });
}

export function countLeafLanguages(
  languages: Record<string, Language>,
): number {
  return Object.values(languages).filter((l) => l.childrenIds.length === 0)
    .length;
}

export function getLanguageDepth(
  languages: Record<string, Language>,
  langId: string,
): number {
  let depth = 0;
  let cur = languages[langId];
  while (cur?.parentId) {
    cur = languages[cur.parentId];
    depth++;
  }
  return depth;
}
