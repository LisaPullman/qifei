# 前端项目

基于 React + TypeScript + Vite 构建的现代化前端应用。

## 技术栈

### 核心框架

| 依赖 | 版本 | 说明 |
|------|------|------|
| [React](https://react.dev) | ^19.2.0 | 用于构建用户界面的 JavaScript 库 |
| [TypeScript](https://www.typescriptlang.org) | ~5.9.3 | JavaScript 的超集，提供静态类型检查 |
| [Vite](https://vite.dev) | ^7.2.4 | 下一代前端构建工具，提供快速的开发体验 |

### UI 组件与样式

| 依赖 | 版本 | 说明 |
|------|------|------|
| [Ant Design](https://ant.design) | ^6.1.4 | 企业级 UI 设计语言和 React UI 组件库 |
| [Tailwind CSS](https://tailwindcss.com) | ^3.4.19 | 实用优先的 CSS 框架 |
| [Framer Motion](https://www.framer.com/motion) | ^12.25.0 | React 动画库，轻松创建流畅的动画效果 |
| [Lucide React](https://lucide.dev) | ^0.562.0 | 精美的图标库 |
| [Heroicons](https://heroicons.com) | ^2.2.0 | SVG 图标库 |

### 状态管理与数据请求

| 依赖 | 版本 | 说明 |
|------|------|------|
| [@reduxjs/toolkit](https://redux-toolkit.js.org) | ^2.11.2 | Redux 官方推荐的状态管理工具集 |
| [React Redux](https://react-redux.js.org) | ^9.2.0 | React 的 Redux 绑定库 |
| [@tanstack/react-query](https://tanstack.com/query) | ^5.62.0 | 强大的数据同步和状态管理库 |
| [Axios](https://axios-http.com) | ^1.13.2 | 基于 Promise 的 HTTP 客户端 |

### 路由与表单验证

| 依赖 | 版本 | 说明 |
|------|------|------|
| [React Router DOM](https://reactrouter.com) | ^7.12.0 | React 应用的路由库 |
| [Zod](https://zod.dev) | ^4.3.5 | TypeScript 优先的模式验证库 |

### 开发工具

| 依赖 | 版本 | 说明 |
|------|------|------|
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | ^5.1.1 | Vite 的 React 插件 |
| [ESLint](https://eslint.org) | ^9.39.1 | JavaScript/TypeScript 代码检查工具 |
| [typescript-eslint](https://typescript-eslint.io) | ^8.46.4 | TypeScript 的 ESLint 支持 |
| [PostCSS](https://postcss.org) | ^8.5.6 | CSS 转换工具 |
| [Autoprefixer](https://github.com/postcss/autoprefixer) | ^10.4.23 | 自动添加 CSS 浏览器前缀 |

### 类型定义

| 依赖 | 版本 | 说明 |
|------|------|------|
| @types/node | ^25.0.5 | Node.js 的 TypeScript 类型定义 |
| @types/react | ^19.2.8 | React 的 TypeScript 类型定义 |
| @types/react-dom | ^19.2.3 | React DOM 的 TypeScript 类型定义 |

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 代码检查

```bash
npm run lint
```

### 预览生产构建

```bash
npm run preview
```

## 项目结构

```
frontend/
├── src/              # 源代码目录
├── public/           # 静态资源目录
├── eslint.config.js  # ESLint 配置文件
├── package.json      # 项目依赖和脚本配置
├── tsconfig.json     # TypeScript 配置文件
└── vite.config.ts    # Vite 配置文件
```

## 脚本说明

| 脚本 | 命令 | 说明 |
|------|------|------|
| dev | `vite` | 启动开发服务器，支持热模块替换 (HMR) |
| build | `tsc -b && vite build` | 编译 TypeScript 并构建生产版本 |
| lint | `eslint .` | 运行 ESLint 代码检查 |
| preview | `vite preview` | 预览生产构建结果 |

## 开发建议

### 扩展 ESLint 配置

如果你正在开发生产应用程序，建议更新配置以启用类型感知的 lint 规则：

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // 其他配置...
      tseslint.configs.recommendedTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
])
```

## 许可证

MIT
