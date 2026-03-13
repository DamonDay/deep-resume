# Deep Resume - Local-First 简历优化器

## 项目概述

**Deep Resume** 是一个纯前端、无后端的 Local-First Web 应用。当用户输入特定岗位的 JD（Job Description）时，应用调用大语言模型（LLM），基于本地存储的经历生成高度匹配的定制化简历。

### 核心特性

- **隐私优先**: 所有数据存储在浏览器 IndexedDB 中，绝不上传
- **极速响应**: 无后端请求，纯前端处理
- **AI 驱动**: 兼容 OpenAI 格式的大模型 API
- **Markdown 原生**: 支持 Markdown 格式的经历沉淀与编辑

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite 5 |
| 样式方案 | Tailwind CSS 3 |
| 本地数据层 | Dexie.js + IndexedDB |
| AI 驱动层 | Fetch API (兼容 OpenAI 格式) |
| Markdown 渲染 | react-markdown + remark-gfm |
| 图标库 | lucide-react |

## 项目目录结构

```
deep-resume/
├── index.html                 # HTML 入口
├── package.json               # 依赖配置
├── tsconfig.json              # TypeScript 配置
├── tsconfig.node.json         # Node 环境 TS 配置
├── vite.config.ts             # Vite 配置
├── tailwind.config.js         # Tailwind 配置
├── postcss.config.js          # PostCSS 配置
└── src/
    ├── main.tsx               # React 入口
    ├── App.tsx                # 根组件
    ├── index.css              # 全局样式 (Tailwind)
    ├── types/
    │   └── index.ts           # TypeScript 类型定义
    ├── db/
    │   └── index.ts           # Dexie 数据库配置
    ├── components/            # 可复用组件
    ├── pages/                 # 页面组件
    ├── hooks/                 # 自定义 Hooks
    ├── utils/                 # 工具函数
    └── assets/                # 静态资源
        └── icons.tsx          # 图标导出
```

## 数据库设计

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

## 开发命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 代码检查
npm run lint
```

## MVP 开发进度

- [x] **阶段 1**: 项目初始化与基础配置
  - [x] Vite + React + TypeScript 脚手架
  - [x] Tailwind CSS 配置
  - [x] Dexie.js 数据库设计
  - [x] 类型定义
  - [ ] 基础 UI 框架

- [ ] **模块一**: 虚拟目录与数据管理
  - [ ] 公司管理组件
  - [ ] 经历管理组件
  - [ ] CRUD 操作实现

- [ ] **模块二**: 双区 UI 布局
  - [ ] 侧边栏树状目录
  - [ ] 主内容区 Markdown 编辑器
  - [ ] JD 输入区域

- [ ] **模块三**: AI 优化工作流
  - [ ] Prompt 组装逻辑
  - [ ] LLM API 调用
  - [ ] 优化结果展示

- [ ] **整体测试与优化**

## 核心 Prompt 设计 (待实现)

```
System Prompt:
你是一位专业的简历优化专家。你的任务是根据用户提供的个人经历和目标岗位的 JD，
生成一份高度匹配的简历内容。请确保：
1. 突出与 JD 相关的技能和经验
2. 使用专业的表达方式
3. 量化成就和影响
4. 保持简洁有力

User Prompt:
【个人经历】
{experience_content}

【目标岗位 JD】
{job_description}

请生成优化后的简历内容。
```

---

*此文件由 Qwen Code 生成，用于提供项目上下文信息。*
