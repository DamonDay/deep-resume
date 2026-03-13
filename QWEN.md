# Deep Resume - 项目上下文

## 项目概述

**Deep Resume** 是一个 Local-First 简历优化器 Web 应用。当用户输入特定岗位的 JD（Job Description）时，应用调用大语言模型（LLM），基于本地存储的经历生成高度匹配的定制化简历。

### 核心理念

- **隐私优先**: 所有数据存储在浏览器 IndexedDB 中，绝不上传
- **无后端**: 纯前端架构，极速响应
- **AI 驱动**: 兼容 OpenAI 格式的大模型 API
- **Markdown 原生**: 支持 Markdown 格式的经历沉淀与编辑
- **缓冲区模式**: 暂存 → 转换 → 确认 → 入库，保证数据质量

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite 5 |
| 样式方案 | Tailwind CSS 3 |
| 本地数据层 | Dexie.js + IndexedDB |
| 状态管理 | Zustand (persist 中间件) |
| AI 驱动层 | Fetch API (兼容 OpenAI 格式) |
| Markdown 渲染 | react-markdown + remark-gfm |
| PDF 渲染 | @json-render/react-pdf (计划) |
| 图标库 | lucide-react |

## 项目目录结构

```
deep-resume/
├── index.html                 # HTML 入口
├── package.json               # 依赖配置
├── tsconfig.json              # TypeScript 配置
├── tsconfig.node.json         # Node 环境 TS 配置
├── vite.config.ts             # Vite 配置 (含开发代理)
├── tailwind.config.js         # Tailwind 配置
├── postcss.config.js          # PostCSS 配置
└── src/
    ├── main.tsx               # React 入口
    ├── App.tsx                # 根组件
    ├── index.css              # 全局样式 (Tailwind)
    ├── types/
    │   ├── index.ts           # 核心类型 (Company, Experience, Settings)
    │   ├── buffer.ts          # 缓冲区类型 (BufferItem, Proposal)
    │   └── store.ts           # Store 类型定义
    ├── db/
    │   └── index.ts           # Dexie 数据库配置
    ├── store/
    │   ├── useAppStore.ts     # UI 状态 (Modal/Popover 开关)
    │   ├── useBufferStore.ts  # 缓冲区状态管理
    │   └── useLLMStore.ts     # LLM 配置 (persist 持久化)
    ├── components/
    │   ├── APIKeyModal.tsx    # JIT API Key 输入框
    │   ├── BufferView.tsx     # 缓冲区工作区视图
    │   ├── DirectoryToolbar.tsx # 目录树工具栏 (新建/导入/备份)
    │   ├── DirectoryView.tsx  # 目录模式视图 (三栏布局)
    │   └── LLMStatus.tsx      # 顶部状态栏 + 设置 Popover
    ├── utils/
    │   ├── ai-preprocess.ts   # AI 前置粗剪 (本地规则引擎)
    │   ├── llm-client.ts      # LLM 调用拦截器 (含日志)
    │   └── upsert.ts          # Upsert 逻辑 (合并入库)
    ├── hooks/                 # 自定义 Hooks (待扩展)
    └── pages/                 # 页面组件 (待扩展)
```

## 数据库设计

使用 Dexie.js 操作 IndexedDB，定义三个核心表：

### Companies 表
```typescript
interface Company {
  id: number;          // 自增主键
  name: string;        // 公司/组织名称
  description?: string; // 可选描述
  createdAt: Date;
  updatedAt: Date;
}
```

### Experiences 表
```typescript
interface Experience {
  id: number;          // 自增主键
  companyId: number;   // 外键，关联公司
  title: string;       // 经历标题
  content: string;     // Markdown 内容
  createdAt: Date;
  updatedAt: Date;
}
```

### Settings 表
```typescript
interface Settings {
  id: number;          // 自增主键
  apiKey: string;      // LLM API Key
  apiBaseUrl: string;  // API 基础 URL
  model: string;       // 模型名称
}
```

## 核心架构设计

### 1. 缓冲区数据流
```
上传/粘贴 → 暂存区 → AI 前置粗剪 → LLM 分析 → 确认编辑 → Upsert 入库
   ↓          ↓           ↓            ↓           ↓           ↓
 Markdown  原始内容   识别公司/时间  生成提案   用户确认   IndexedDB
```

### 2. 状态管理分离
| Store | 职责 | 持久化 |
|-------|------|--------|
| `useAppStore` | UI 状态 (Modal/Popover 开关) | ❌ |
| `useLLMStore` | LLM 配置 (Key, URL, Model) | ✅ localStorage |
| `useBufferStore` | 缓冲区状态 | ❌ |

### 3. API 拦截器模式
```typescript
// llm-client.ts
callLLM()           // 统一调用，自动检查 API Key
analyzeResume()     // 简历分析专用
LLMKeyRequiredError // 触发 JIT 输入框
```

### 4. JIT 拦截流程
```
用户点击"智能优化" 
    ↓
检查 API Key 
    ↓
空 → 弹出 APIKeyModal → 输入 → 保存 → 自动重试
    ↓
有 → 继续执行
```

### 5. Upsert 策略
- **公司**: 按名称匹配，存在则更新，不存在则插入
- **经历**: 按 title 匹配，存在则覆盖，不存在则追加

## 构建和运行

```bash
# 安装依赖
npm install

# 开发模式 (启动本地服务器 http://localhost:5173)
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 代码检查
npm run lint
```

## Vite 开发代理配置

```typescript
// vite.config.ts
server: {
  proxy: {
    '/api/llm': {
      target: 'https://coding.dashscope.aliyuncs.com',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/llm/, '/v1'),
    },
  },
}
```

解决 CORS 问题，开发环境默认使用 `http://localhost:5173/api/llm`

## 开发约定

### TypeScript
- 严格模式启用 (`strict: true`)
- 禁止未使用的局部变量和参数 (`noUnusedLocals`, `noUnusedParameters`)
- 使用 `react-jsx` 作为 JSX 运行时

### 代码风格
- 使用 TypeScript 接口定义数据结构
- 组件采用函数式写法
- 使用 Tailwind CSS 进行样式编写

### 日志规范
```typescript
// llm-client.ts
logger.info()   // 关键流程节点
logger.debug()  // 详细请求/响应数据
logger.error()  // 错误详情
```

### 数据访问
- 所有数据操作通过 `src/db/index.ts` 导出的 `db` 实例
- 使用 Dexie React Hooks 进行数据查询

## 核心文件说明

| 文件 | 说明 |
|------|------|
| `src/db/index.ts` | Dexie 数据库实例，定义表结构和索引 |
| `src/types/index.ts` | TypeScript 类型定义 (Company, Experience, Settings) |
| `src/types/buffer.ts` | 缓冲区相关类型定义 |
| `src/store/useLLMStore.ts` | LLM 配置 Store (persist 持久化) |
| `src/store/useAppStore.ts` | UI 状态 Store |
| `src/store/useBufferStore.ts` | 缓冲区状态 Store |
| `src/utils/llm-client.ts` | LLM 调用拦截器 (含日志系统) |
| `src/utils/ai-preprocess.ts` | AI 前置粗剪 (本地规则引擎) |
| `src/utils/upsert.ts` | Upsert 逻辑 (合并入库) |
| `src/components/BufferView.tsx` | 缓冲区工作区 (含日志显示) |
| `src/components/LLMStatus.tsx` | 顶部状态栏 + 设置 Popover |
| `src/components/APIKeyModal.tsx` | JIT API Key 输入对话框 |

## 已完成功能

### ✅ 模块一：虚拟目录与数据管理
- [x] 项目初始化 (Vite + React + TypeScript + Tailwind CSS)
- [x] Dexie.js 数据库设计 (Companies, Experiences, Settings 三表)
- [x] Zustand Store 分离架构
  - [x] `useAppStore` - UI 状态管理
  - [x] `useLLMStore` - LLM 配置 (persist 持久化到 localStorage)
  - [x] `useBufferStore` - 缓冲区状态管理
- [x] AI 前置粗剪 (本地规则引擎)
  - [x] 公司关键词识别
  - [x] 时间范围识别
  - [x] 内容块切分与分类
- [x] Upsert 逻辑 (按公司名合并，经历去重)
- [x] 数据导入/导出 (JSON 格式)

### ✅ 模块二：双区 UI 布局
- [x] 顶部导航栏 + 视图切换 Tab (目录模式/缓冲区)
- [x] 目录模式 (三栏布局)
  - [x] 公司列表 (左侧)
  - [x] 经历列表 (中间)
  - [x] 详情/编辑区 (右侧)
- [x] 缓冲区模式 (双栏布局)
  - [x] 缓冲区列表 + 上传工具
  - [x] 原始内容编辑器
  - [x] 解析结果预览
- [x] 目录树工具栏 (新建/导入/备份)
- [x] LLM 状态栏 (连接状态指示 + 设置 Popover)
- [x] JIT API Key 输入对话框

### ✅ 模块三：AI 优化工作流
- [x] API 拦截器模式 (`llm-client.ts`)
  - [x] `callLLM()` - 统一调用函数
  - [x] `analyzeResume()` - 简历分析专用
  - [x] `LLMKeyRequiredError` - 触发 JIT 输入框
- [x] LLM 调用封装
  - [x] System Prompt 设计
  - [x] User Prompt 设计
  - [x] JSON 解析增强 (处理 Markdown 代码块)
- [x] 日志系统
  - [x] 控制台日志 (`[LLM INFO/DEBUG/ERROR]`)
  - [x] UI 日志显示 (缓冲区调试日志区域)
- [x] 错误处理与用户提示

---

## 🎯 MVP 路线图

**MVP 目标**：用户输入心仪岗位的 JD 和岗位要求，基于已有的工作经历和项目经验，智能生成定制化简历。

### Sprint 1: 数据录入与编辑（基础）🔴 进行中
**目标**：用户可以录入和编辑经历，跑通「上传 → 解析 → 入库 → 编辑」流程

**核心任务**（按优先级排序）：
1. 公司/经历 CRUD 操作
2. Markdown 编辑器（编辑区 + 实时预览）
3. Toast 通知系统
4. 空状态引导

### Sprint 2: JD 分析与匹配（核心）⚪ 待开始
**目标**：用户可以输入 JD，AI 分析岗位要求并展示匹配度

**核心任务**：
1. JD 输入区域（文本框 + 文件上传）
2. JD 分析 Prompt（提取关键词、技能要求）
3. 匹配度分析 UI
4. JD 管理（保存多个 JD）

### Sprint 3: 简历生成与导出（闭环）⚪ 待开始
**目标**：基于 JD 生成定制化简历并导出 PDF

**核心任务**：
1. 简历生成 Prompt（基于 JD 优化经历描述）
2. 简历预览（A4 比例，打印样式）
3. PDF 导出（`@json-render/react-pdf`）
4. Markdown 导出

## 配置说明

### 通义千问 (DashScope)
| 配置项 | 值 |
|--------|-----|
| API Key | `sk-xxx` (用户自备) |
| Base URL | `http://localhost:5173/api/llm` (开发环境) |
| Model | `qwen3.5-plus` |

### 支持模型
- 通义千问：qwen3.5-plus, qwen-coder-plus, qwen-coder-turbo
- OpenAI: gpt-4o, gpt-4-turbo, gpt-3.5-turbo
- DeepSeek: deepseek-chat, deepseek-coder

---

*此文件由 Qwen Code 生成并维护，用于提供项目上下文信息。*
