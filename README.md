# 航空航天培训平台

一个现代化的全栈Web应用程序，用于航空航天培训管理，使用TypeScript、React、Node.js、PostgreSQL和Docker构建。

## 🚀 项目概述

该平台为航空航天项目提供全面的培训管理功能，包括：
- 学生和监护人管理
- 课程安排和注册
- 支付处理
- 培训进度跟踪
- 管理员工具

## 🏗️ 架构

应用程序采用微服务架构：
- **前端**：使用现代UI组件的React单页应用
- **后端**：使用Express.js的RESTful API
- **数据库**：PostgreSQL用于数据持久化
- **缓存**：Redis用于会话管理和缓存
- **反向代理**：Nginx用于负载均衡和路由

## 🛠️ 技术栈

### 后端依赖

| 包 | 版本 | 描述 |
|---------|---------|-------------|
| [@prisma/client](https://www.prisma.io/docs/concepts/components/prisma-client) | ^5.22.0 | PostgreSQL数据库ORM |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js) | ^6.0.0 | 密码哈希库 |
| [cors](https://github.com/expressjs/cors) | ^2.8.5 | 跨域资源共享中间件 |
| [dotenv](https://github.com/motdotla/dotenv) | ^17.2.3 | 环境变量加载器 |
| [express](https://expressjs.com/) | ^5.2.1 | Web应用框架 |
| [helmet](https://helmetjs.github.io/) | ^8.1.0 | 安全中间件 |
| [ioredis](https://github.com/luin/ioredis) | ^5.9.1 | Node.js的Redis客户端 |
| [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) | ^9.0.3 | JWT实现 |
| [prisma](https://www.prisma.io/) | ^5.22.0 | 数据库工具包 |
| [winston](https://github.com/winstonjs/winston) | ^3.19.0 | 日志库 |
| [zod](https://zod.dev/) | ^4.3.5 | 模式验证 |

### 前端依赖

| 包 | 版本 | 描述 |
|---------|---------|-------------|
| [React](https://react.dev/) | ^19.2.0 | UI库 |
| [TypeScript](https://www.typescriptlang.org/) | ~5.9.3 | 类型安全的JavaScript |
| [Vite](https://vitejs.dev/) | ^7.2.4 | 构建工具和开发服务器 |
| [Ant Design](https://ant.design/) | ^6.1.4 | 企业级UI设计语言 |
| [Tailwind CSS](https://tailwindcss.com/) | ^3.4.19 | 实用优先的CSS框架 |
| [@reduxjs/toolkit](https://redux-toolkit.js.org/) | ^2.11.2 | 状态管理 |
| [@tanstack/react-query](https://tanstack.com/query) | ^5.62.0 | 数据获取和缓存 |
| [React Router DOM](https://reactrouter.com/) | ^7.12.0 | 路由库 |
| [Framer Motion](https://www.framer.com/motion/) | ^12.25.0 | 动画库 |
| [Axios](https://axios-http.com/) | ^1.13.2 | HTTP客户端 |
| [Lucide React](https://lucide.dev/) | ^0.562.0 | 图标库 |
| [Heroicons](https://heroicons.com/) | ^2.2.0 | SVG图标 |

### 基础设施

- **PostgreSQL**: 15-alpine
- **Redis**: 7-alpine
- **Node.js**: 最新LTS版本
- **Nginx**: Alpine
- **Docker & Docker Compose**

## 📦 安装和设置

### 前提条件

- 已安装Docker和Docker Compose
- Node.js 18+（用于本地开发）
- Git

### 使用Docker快速开始

1. 克隆仓库：
```bash
git clone <仓库地址>
cd aerospace-platform
```

2. 复制环境变量：
```bash
cp .env.example .env
# 编辑.env文件配置您的设置
```

3. 启动所有服务：
```bash
docker-compose up -d
```

4. 访问应用程序：
- 前端：http://localhost:8080
- 后端API：http://localhost:4000/api/v1
- PostgreSQL：localhost:5432
- Redis：localhost:6379

### 本地开发设置

#### 后端设置
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

#### 前端设置
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## 🔧 环境配置

在根目录创建`.env`文件，包含以下变量：

```env
# 数据库
POSTGRES_PASSWORD=您的安全密码
POSTGRES_PORT=5432

# Redis
REDIS_PORT=6379

# 后端
BACKEND_PORT=4000
JWT_SECRET=您的JWT密钥
JWT_REFRESH_SECRET=您的刷新密钥
TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:8080

# 前端
FRONTEND_PORT=8080
VITE_API_BASE_URL=http://localhost:4000/api/v1

# Nginx（可选）
NGINX_PORT=80
NGINX_SSL_PORT=443
```

## 🗄️ 数据库模式

应用程序使用Prisma ORM和PostgreSQL。主要实体包括：

- **用户**：认证和用户管理
- **学生**：学生档案和培训记录
- **监护人**：家长/监护人信息
- **课程**：培训课程和项目
- **注册**：学生课程注册
- **支付**：支付处理和记录
- **飞机**：飞机信息和调度

运行数据库迁移：
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

## 🚀 可用脚本

### 后端脚本
```bash
npm run dev        # 启动开发服务器
npm run build      # 构建生产版本
npm run start      # 启动生产服务器
npm run lint       # 运行ESLint
npm run format     # 使用Prettier格式化代码
npm run seed       # 用示例数据填充数据库
```

### 前端脚本
```bash
npm run dev        # 启动开发服务器
npm run build      # 构建生产版本
npm run preview    # 预览生产构建
npm run lint       # 运行ESLint
```

### Docker脚本
```bash
docker-compose up -d              # 启动所有服务
docker-compose down               # 停止所有服务
docker-compose logs -f backend    # 查看后端日志
docker-compose logs -f frontend   # 查看前端日志
```

## 🔒 安全特性

- 基于JWT的认证和刷新令牌
- 使用bcrypt的密码哈希
- CORS保护
- Helmet.js安全头
- 使用Zod模式的输入验证
- 基于环境的配置

## 🧪 测试

运行测试（实现后）：
```bash
# 后端测试
cd backend
npm test

# 前端测试
cd frontend
npm test
```

## 📁 项目结构

```
aerospace-platform/
├── backend/              # Node.js API
│   ├── src/             # 源代码
│   ├── prisma/          # 数据库模式和迁移
│   └── Dockerfile       # Docker配置
├── frontend/            # React应用
│   ├── src/            # 源代码
│   ├── public/         # 静态资源
│   └── Dockerfile      # Docker配置
├── nginx/              # Nginx配置
├── docker-compose.yml  # Docker服务编排
└── README.md          # 项目文档
```

## 🤝 贡献

1. Fork仓库
2. 创建功能分支（`git checkout -b feature/amazing-feature`）
3. 提交更改（`git commit -m 'Add some amazing feature'`）
4. 推送到分支（`git push origin feature/amazing-feature`）
5. 打开拉取请求

## 📝 许可证

此项目根据MIT许可证授权 - 有关详细信息，请参阅LICENSE文件。

## 🆘 支持

如需支持，请在GitHub仓库中提出问题或联系开发团队。

## 📈 性能监控

应用程序包括：
- 健康检查端点
- Docker健康检查
- 用于监控的Winston日志
- 用于提高性能的Redis缓存

## 🔄 CI/CD

项目配置为：
- 基于Docker的部署
- 所有服务的健康检查
- 故障时自动重启
- 环境特定配置