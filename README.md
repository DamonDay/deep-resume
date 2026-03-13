# Deep Resume

> 🎯 **你的 AI 简历搭档** —— 沉淀一次经历，生成 N 份定制简历

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff.svg)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 💡 Why This Project?

### 痛点：一份简历海投，错过真正适合的机会

你是不是也这样：

- 📄 精心准备了一份"完美简历"
- 🎯 看到心仪的岗位，直接海投
- ❌ 石沉大海，或者面试后没下文
- 🤔 后来才发现：**岗位要的是 A 能力，你的简历在强调 B 经验**

**真相**：每个心仪的岗位，都值得准备一份**针对性简历**。

但问题是：

> 你有 5 段工作经历、3 个项目经验，难道要为每个岗位重写一遍？

---

### 解法：AI 与你共创，生成定制简历（愿景）

Deep Resume 的目标工作流：

```
1️⃣ 沉淀经历
   上传/粘贴你的原始经历（Markdown 格式）
   → AI 自动解析，结构化存储 ✅ 已完成

2️⃣ 输入 JD
   粘贴心仪岗位的 JD 和岗位要求
   → AI 提取关键词、技能要求、职责描述 🚧 计划中

3️⃣ AI 共创
   AI 分析 JD 与你的经历匹配度
   → 生成 2-3 个澄清问题（计划支持用户自定义补充）
   → 简单回答，补充细节/调整重点

4️⃣ 生成定制简历
   AI 基于 JD 优化你的经历描述
   → 突出匹配技能，调整叙述角度
   → 导出 PDF/Markdown，直接投递
```

**核心理念**：

> ✨ **经历只沉淀一次，简历为每个机会定制**

---

## ✨ 核心特性

### 🧠 AI 共创模式（愿景）
- **JD 智能分析** - 自动提取岗位关键词和能力要求
- **匹配度诊断** - 一眼看出你与岗位的差距
- **澄清式问答** - 2-3 轮对话，AI 理解你的独特价值（支持 AI 生成 + 用户自定义）
- **定制化生成** - 基于 JD 优化经历描述，不是简单改写

### 📦 Local-First 架构
- **数据私有** - 所有经历存储在浏览器 IndexedDB
- **隐私安全** - 原始经历不上传云端，只有 AI 调用时发送必要内容
- **极速响应** - 无后端，纯前端，打开即用

### 📝 Markdown 原生
- **经历沉淀** - 用 Markdown 记录你的工作/项目经历
- **版本管理** - 同一份经历可以衍生多个定制版本
- **可迁移性** - 导出标准 Markdown，随时带走

---

## 🎯 MVP 开发进度

本项目正在快速迭代中，愿景是打造你的 AI 简历搭档。

| 阶段 | 目标 | 核心功能 | 状态 |
|------|------|----------|------|
| Sprint 1 | 经历沉淀与编辑 | 上传解析、Markdown 编辑、结构化存储 | 🔴 进行中 |
| Sprint 2 | JD 分析与匹配 | JD 解析、关键词提取、匹配度诊断 | ⚪ 待开始 |
| Sprint 3 | AI 共创与生成 | 澄清问答、定制生成、PDF 导出 | ⚪ 待开始 |

> 📋 详细计划见 [todo.md](./todo.md)

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

---

## 🛠️ 技术栈

| 层级 | 技术 | 选型理由 |
|------|------|----------|
| 前端框架 | React 18 + TypeScript | 类型安全，组件化开发 |
| 构建工具 | Vite 5 | 极速冷启动，HMR 热更新 |
| 样式方案 | Tailwind CSS 3 | 原子化 CSS，快速迭代 |
| 本地数据层 | Dexie.js + IndexedDB | 浏览器原生数据库，离线可用 |
| 状态管理 | Zustand | 轻量级，支持 persist 中间件 |
| AI 驱动层 | Fetch API | 兼容 OpenAI 格式，支持多模型 |
| Markdown 渲染 | react-markdown + remark-gfm | 完整 GFM 支持 |
| PDF 渲染 | @json-render/react-pdf (计划) | 声明式 PDF 生成 |
| 图标库 | lucide-react | 简洁一致的图标系统 |

---

## 🤖 AI 配置

### 通义千问 (DashScope) - 推荐

1. 获取 API Key: https://dashscope.console.aliyun.com/
2. 配置示例:
   - **Base URL**: `http://localhost:5173/api/llm` (开发环境使用本地代理)
   - **Model**: `qwen3.5-plus`

### 支持模型

| 服务商 | 模型 | 推荐场景 |
|--------|------|----------|
| 通义千问 | qwen3.5-plus | 中文理解好，简历优化效果佳 |
| 通义千问 | qwen-coder-plus | 技术岗位简历 |
| OpenAI | gpt-4o | 外企/英文简历 |
| OpenAI | gpt-4-turbo | 性价比高 |
| DeepSeek | deepseek-chat | 成本敏感 |

---

## 📁 项目结构

```
deep-resume/
├── src/
│   ├── components/      # React 组件
│   │   ├── BufferView.tsx      # 缓冲区工作区
│   │   ├── DirectoryView.tsx   # 目录模式视图
│   │   ├── LLMStatus.tsx       # AI 状态栏
│   │   └── APIKeyModal.tsx     # JIT API Key 输入
│   ├── store/           # Zustand 状态管理
│   │   ├── useAppStore.ts      # UI 状态
│   │   ├── useBufferStore.ts   # 缓冲区状态
│   │   └── useLLMStore.ts      # LLM 配置
│   ├── utils/           # 工具函数
│   │   ├── llm-client.ts       # LLM 调用拦截器
│   │   ├── ai-preprocess.ts    # AI 前置粗剪
│   │   └── upsert.ts           # Upsert 逻辑
│   ├── db/              # Dexie 数据库
│   ├── types/           # TypeScript 类型定义
│   └── App.tsx          # 根组件
├── .github/             # GitHub 模板
├── QWEN.md              # 项目上下文文档
├── todo.md              # TODO 和技术债
└── package.json
```

---

## 🤝 贡献

欢迎以各种方式参与：

- 🐛 提交 Bug Report
- 💡 提出功能建议
- 📝 改进文档
- 🔧 提交 PR

详见 [贡献指南](.github/PULL_REQUEST_TEMPLATE.md)

---

## 📄 License

[MIT License](./LICENSE)

---

## 📧 联系

- **作者**: [@DamonDay](https://github.com/DamonDay)
- **项目**: https://github.com/DamonDay/deep-resume
- **Issue**: [功能建议](https://github.com/DamonDay/deep-resume/issues/new?template=feature_request.md) | [Bug 反馈](https://github.com/DamonDay/deep-resume/issues/new?template=bug_report.md)

---

> 💬 **经历是你的，简历是岗位的，Deep Resume 帮你搭建桥梁**

*Built with ❤️ using React + TypeScript + Vite*
