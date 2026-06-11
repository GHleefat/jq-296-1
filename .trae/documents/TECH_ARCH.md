## 1. 架构设计

```mermaid
graph TD
    A["UI 层 (React Components)"] --> B["状态管理层 (Zustand)"]
    B --> C["演化引擎 (Simulation Engine)"]
    C --> D["音变规则系统 (Sound Change Rules)"]
    C --> E["语言模型 (Language Model)"]
    C --> F["词汇演化 (Lexicon Evolver)"]
    A --> G["可视化层 (SVG/D3)"]
    B --> G
    G --> H["语言树渲染 (Tree Renderer)"]
    G --> I["对比分析视图 (Comparison View)"]
```

## 2. 技术描述
- **前端**: React@18 + TypeScript + Vite + Tailwind CSS@3 + Zustand
- **可视化**: 原生 SVG（语言树）+ 自定义布局算法
- **图标**: lucide-react
- **后端**: 无（纯前端应用，状态全部保存在浏览器内存中）
- **初始化工具**: vite-init
- **数据存储**: 无需持久化（可选：localStorage 保存模拟状态）

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| / | 主工作台（唯一页面，单页应用） |

## 4. 核心数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    LANGUAGE {
        string id PK
        string name
        number generation
        string parentId FK
        string[] childrenIds
        string color
        object lexicon
    }
    
    LEXICON_ENTRY {
        string wordId PK
        string gloss
        string originalForm
        string currentForm
        string[] changeHistory
    }
    
    SOUND_CHANGE_RULE {
        string id PK
        string name
        string pattern
        string replacement
        string context
        number weight
        boolean enabled
        number startGeneration
    }
    
    SIMULATION_STATE {
        number currentGeneration
        string rootLanguageId
        string[] allLanguageIds
        number divergenceRate
        number mutationRate
        number randomSeed
        boolean isRunning
    }
```

### 4.2 核心类型定义

```typescript
interface Language {
  id: string;
  name: string;
  generation: number;
  parentId: string | null;
  childrenIds: string[];
  color: string;
  lexicon: Record<string, LexiconEntry>;
}

interface LexiconEntry {
  wordId: string;
  gloss: string;
  originalForm: string;
  currentForm: string;
  changeHistory: Array<{
    generation: number;
    from: string;
    to: string;
    ruleId?: string;
  }>;
}

interface SoundChangeRule {
  id: string;
  name: string;
  pattern: string;
  replacement: string;
  context?: string;
  weight: number;
  enabled: boolean;
  startGeneration: number;
}

interface SimulationConfig {
  divergenceRate: number;
  mutationRate: number;
  randomSeed: number;
  generationsPerTick: number;
  maxLanguages: number;
}
```

## 5. 模块划分与文件结构

```
src/
├── types/
│   └── index.ts              # 所有类型定义
├── engine/
│   ├── simulation.ts         # 模拟引擎核心
│   ├── soundChange.ts        # 音变规则应用
│   ├── lexiconEvolver.ts     # 词汇演化
│   └── languageTree.ts       # 语言树生成逻辑
├── store/
│   └── useSimulationStore.ts # Zustand 状态管理
├── components/
│   ├── LanguageTree.tsx      # 语言树可视化
│   ├── ControlPanel.tsx      # 演化控制面板
│   ├── RuleEditor.tsx        # 音变规则编辑器
│   ├── LexiconView.tsx       # 词汇表展示
│   ├── ComparisonPanel.tsx   # 语言对比面板
│   ├── StatusBar.tsx         # 状态栏
│   └── NodeTooltip.tsx       # 节点悬停提示
├── utils/
│   ├── phonetics.ts          # 音标/音系工具函数
│   ├── colors.ts             # 语言颜色生成
│   ├── names.ts              # 语言名称生成
│   └── seed.ts               # 伪随机数生成器
├── data/
│   ├── protoLexicon.ts       # 原始语词汇表
│   └── defaultRules.ts       # 默认音变规则集
├── App.tsx
└── main.tsx
```

## 6. 算法说明

### 6.1 音变规则应用
使用正则表达式模式匹配，结合上下文条件（可选），按权重随机触发。每条规则有 `startGeneration` 控制生效时间。

### 6.2 语言分化条件
每代检查：累积变异量 × 分化速率 > 阈值，且当前语言数 < maxLanguages。满足条件时随机生成 1-2 个子语言。

### 6.3 词汇相似度计算
使用 Levenshtein 编辑距离计算同源词对相似度，所有词汇取均值得到整体语言相似度。

### 6.4 语言树布局
使用 Reingold-Tilford 树布局算法的简化实现：后序遍历确定子树宽度，前序遍历分配 x 坐标。
