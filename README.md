# Deep Resume

> 🎯 **你的Local AI职业成长搭档** —— 平时沉淀经历，求职定制简历

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff.svg)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 💡 Why This Project?

### 痛点 1：一份简历海投，错过真正适合的机会

你是不是也这样：

- 📄 精心准备了一份"完美简历"
- 🎯 看到心仪的岗位，直接海投
- ❌ 石沉大海，或者面试后没下文
- 🤔 后来才发现：**岗位要的是 A 能力，你的简历在强调 B 经验**
- 🙈 你也知道最佳实践是：**针对每个岗位，定制一份"量身定做"的简历**，但时间成本高，且都不一定能收到面试邀约。

**Solution**：为什么不用AI准备准备一份**针对性简历**？

---

### 痛点 2：平时忙于执行，求职时才发现走偏了

更深层的问题：

- 💻 每天写代码、做项目，很少停下来复盘
- 📈 工作 3 年，简历还是刚入职时的那几行字
- 🎯 想往管理岗发展，却发现最近经历全是执行细节
- ⚠️ **临时抱佛脚**：要跳槽了才开始优化简历

**真相**：简历不是"写"出来的，是"养"出来的。

---

### 解法：平时沉淀，战时定制

Deep Resume 想成为你的**职业成长搭档**：

#### 🌱 平时模式（每 2-3 个月）

```
1. 同步近期工作
   - 程序员：导入 GitHub commit 记录
   - 文字作者：导入创作文档/数据
   - 设计师：导入作品集
   - 销售运行：导入飞书，Google Docs等复盘文档

2. AI 帮你复盘
   - 自动整理这段时间的成长
   - 对照"梦中情司"的岗位要求
   - 发现能力差距（如：缺商业决策、缺终局思维）

3. 调整下阶段重心
   - 主动争取能体现目标能力的项目
   - **有意识地**积累"可写进简历"的经历
```

#### ⚔️ 求职模式（看到心仪 JD）

```
1. 输入 JD
   → AI 提取关键词、技能要求

2. AI 共创
   → 从你的经历库中匹配相关案例
   → 2-3 轮澄清，补充细节

3. 生成定制简历
   → 突出匹配技能，调整叙述角度
   → 现在很多HR都在用AI筛选简历，你可以提前让AI先判断一轮，降低被AI淘汰的可能性
   → 导出 PDF，直接投递
```

---

**核心理念**：

> 🌟 **简历是养出来的，不是写出来的**
>
> 🌟 **平时复盘成长，战时定制简历**

---

## ✨ 核心特性

### 🧠 AI 共创模式（愿景）
- **JD 智能分析** - 自动提取岗位关键词和能力要求
- **匹配度诊断** - 一眼看出你与岗位的差距
- **澄清式问答** - 2-3 轮对话，AI 理解你的独特价值（支持 AI 生成 + 用户自定义）
- **定制化生成** - 基于 JD 优化经历描述，不是简单改写

### 🔄 定期复盘（愿景）
- **多源导入** - Git commit、创作文档、设计作品、飞书文档、Google Docs
- **成长对比** - 对照目标岗位，发现能力差距
- **主动纠偏** - 及时调整工作重心，积累"可写进简历"的经历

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

> 💬 **经历是你的，简历是岗位的**
> 
> 💬 **平时养经历，战时养简历**
> 
> 💬 **让每一次成长，都值得被看见**

*Built with ❤️ using React + TypeScript + Vite*
