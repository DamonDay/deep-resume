# Deep Resume - 项目上下文

## 项目概述

**Deep Resume** 是一个 Local-First 简历优化器 Web 应用。当用户输入特定岗位的 JD（Job Description）时，应用调用大语言模型（LLM），基于本地存储的经历生成高度匹配的定制化简历。

### 核心特性

- **隐私优先**: 所有数据存储在浏览器 IndexedDB 中，绝不上传
- **无后端**: 纯前端架构，极速响应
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

## 开发约定

### TypeScript
- 严格模式启用 (`strict: true`)
- 禁止未使用的局部变量和参数 (`noUnusedLocals`, `noUnusedParameters`)
- 使用 `react-jsx` 作为 JSX 运行时

### 代码风格
- 使用 TypeScript 接口定义数据结构
- 组件采用函数式写法
- 使用 Tailwind CSS 进行样式编写

### 数据访问
- 所有数据操作通过 `src/db/index.ts` 导出的 `db` 实例
- 使用 Dexie React Hooks 进行数据查询

## 核心文件说明

| 文件 | 说明 |
|------|------|
| `src/db/index.ts` | Dexie 数据库实例，定义表结构和索引 |
| `src/types/index.ts` | TypeScript 类型定义 (Company, Experience, Settings) |
| `src/App.tsx` | 应用根组件 |
| `src/main.tsx` | React 应用入口 |
| `src/index.css` | 全局样式，引入 Tailwind CSS |

## 待实现功能

1. **模块一**: 虚拟目录与数据管理 - 公司/经历的 CRUD 操作
2. **模块二**: 双区 UI 布局 - 侧边栏树状目录 + 主内容区 Markdown 编辑器
3. **模块三**: AI 优化工作流 - Prompt 组装 + LLM API 调用 + 结果展示

---

*此文件由 Qwen Code 生成，用于提供项目上下文信息。*
