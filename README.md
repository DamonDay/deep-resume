# Deep Resume

> 🚀 Local-First 简历优化器 - 基于 JD 智能生成定制化简历

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff.svg)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## ✨ 特性

- 📦 **隐私优先** - 所有数据存储在浏览器 IndexedDB，绝不上传
- 🤖 **AI 驱动** - 兼容 OpenAI 格式，支持通义千问、GPT、DeepSeek 等模型
- 📝 **Markdown 原生** - 支持 Markdown 格式的经历沉淀与编辑
- 🎯 **JD 匹配** - 基于岗位 JD 智能优化简历，突出匹配技能
- ⚡ **极速响应** - 纯前端架构，无后端依赖

## 🎯 MVP 路线图

本项目正在开发中，计划分三个阶段完成 MVP：

| 阶段 | 目标 | 状态 |
|------|------|------|
| Sprint 1 | 数据录入与编辑 | 🔴 进行中 |
| Sprint 2 | JD 分析与匹配 | ⚪ 待开始 |
| Sprint 3 | 简历生成与导出 | ⚪ 待开始 |

详细计划见 [todo.md](./todo.md)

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

## 📁 技术栈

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

## 🤖 AI 配置

### 通义千问 (DashScope)

1. 获取 API Key: https://dashscope.console.aliyun.com/
2. 配置示例:
   - Base URL: `http://localhost:5173/api/llm` (开发环境使用本地代理)
   - Model: `qwen3.5-plus`

### 支持模型

- **通义千问**: qwen3.5-plus, qwen-coder-plus, qwen-coder-turbo
- **OpenAI**: gpt-4o, gpt-4-turbo, gpt-3.5-turbo
- **DeepSeek**: deepseek-chat, deepseek-coder

## 📁 项目结构

```
deep-resume/
├── src/
│   ├── components/      # React 组件
│   ├── store/           # Zustand 状态管理
│   ├── utils/           # 工具函数
│   ├── db/              # Dexie 数据库
│   ├── types/           # TypeScript 类型定义
│   └── App.tsx          # 根组件
├── QWEN.md              # 项目上下文文档
├── todo.md              # TODO 和技术债
└── package.json
```

## 📄 License

[MIT License](./LICENSE)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系

- GitHub: [@DamonDay](https://github.com/DamonDay)
- Project: https://github.com/DamonDay/deep-resume

---

*Built with ❤️ using React + TypeScript + Vite*
