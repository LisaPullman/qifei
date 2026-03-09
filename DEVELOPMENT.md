# 开发者指南

本文档旨在帮助新开发者快速了解项目架构、开发流程和最佳实践。

## 📚 目录

- [环境搭建](#环境搭建)
- [项目架构](#项目架构)
- [开发工作流](#开发工作流)
- [常见问题](#常见问题)
- [最佳实践](#最佳实践)

---

## 🛠️ 环境搭建

### 必需工具

- **Node.js**: 18.0.0 或更高版本
- **pnpm**: 8.0.0 或更高版本
- **Docker**: 用于容器化部署
- **Git**: 版本控制

### 可选工具

- **VS Code**: 推荐，配合 ESLint 和 Prettier 插件
- **Postman**: API 测试
- **TablePlus**: 数据库管理

### 安装步骤

1. **克隆仓库**
```bash
git clone <repository-url>
cd qifei
```

2. **安装依赖**
```bash
# 安装前端依赖
cd frontend
pnpm install

# 安装后端依赖
cd ../backend
pnpm install
```

3. **配置环境变量**
```bash
# 在项目根目录
cp .env.example .env

# 编辑 .env 文件
vim .env
```

4. **启动数据库**
```bash
# 使用 Docker Compose
docker-compose up -d db redis

# 等待数据库就绪
docker-compose logs -f db
```

5. **运行数据库迁移**
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

6. **启动开发服务器**
```bash
# 后端 (终端 1)
cd backend
pnpm run dev

# 前端 (终端 2)
cd frontend
pnpm run dev
```

7. **访问应用**
- 前端: http://localhost:3000
- 后端: http://localhost:4000
- API 文档: http://localhost:4000/api/v1/docs (如果启用)

---

## 🏗️ 项目架构

### 前端架构

```
src/
├── components/          # 可复用组件
│   ├── Header.tsx       # 页头导航
│   ├── Footer.tsx       # 页脚
│   ├── Hero.tsx         # 首页 Hero 区域
│   └── ...
├── pages/               # 页面组件
│   ├── Home.tsx         # 首页
│   ├── Courses.tsx      # 课程列表
│   ├── OnlineExams.tsx  # 在线考试
│   └── ...
├── services/            # API 服务
│   └── api.ts          # Axios 实例
├── store/               # Redux 状态管理
│   └── slices/
├── hooks/               # 自定义 Hooks
│   ├── useAuth.ts      # 认证 Hook
│   ├── useApi.ts       # API Hook
│   └── ...
├── contexts/            # React Context
│   └── LanguageContext.tsx
├── utils/               # 工具函数
├── data/                # 静态数据
├── App.tsx              # 应用根组件
└── main.tsx             # 应用入口
```

### 后端架构

```
src/
├── config/              # 配置
│   ├── env.ts          # 环境变量
│   ├── prisma.ts       # Prisma 配置
│   ├── redis.ts        # Redis 配置
│   └── swagger.ts      # API 文档
├── middlewares/         # Express 中间件
│   ├── auth.ts         # JWT 认证
│   ├── cache.ts        # 缓存中间件
│   ├── rateLimit.ts    # 速率限制
│   ├── validate.ts     # 请求验证
│   └── ...
├── routes/v1/          # API 路由
│   ├── auth.ts         # 认证接口
│   ├── students.ts     # 学员接口
│   ├── exams.ts        # 考试接口
│   └── ...
├── services/           # 业务逻辑
│   ├── authService.ts
│   ├── orderService.ts
│   └── ...
├── utils/              # 工具函数
│   ├── jwt.ts
│   ├── password.ts
│   ├── errors.ts
│   └── ...
├── validators/         # Zod 验证器
│   ├── authValidators.ts
│   ├── studentValidators.ts
│   └── ...
├── types/              # TypeScript 类型
└── index.ts            # 应用入口
```

---

## 🔄 开发工作流

### 功能开发流程

1. **创建特性分支**
```bash
git checkout -b feature/your-feature-name
```

2. **本地开发**
```bash
# 启动后端
cd backend
pnpm run dev

# 启动前端（新终端）
cd frontend
pnpm run dev
```

3. **代码风格检查**
```bash
# 后端
cd backend
pnpm run lint
pnpm run format

# 前端
cd frontend
pnpm run lint
```

4. **提交代码**
```bash
git add .
git commit -m "feat(your-scope): description"
git push origin feature/your-feature-name
```

5. **创建 Pull Request**
- 在 GitHub 上创建 Pull Request
- 填写 PR 模板
- 等待代码审查

### 数据库变更流程

1. **修改 Schema**
```bash
# 编辑 schema.prisma
vim backend/prisma/schema.prisma
```

2. **创建迁移**
```bash
cd backend
npx prisma migrate dev --name your_migration_name
```

3. **生成 Prisma Client**
```bash
npx prisma generate
```

4. **重置数据库（开发环境）**
```bash
# 警告：这会删除所有数据！
npx prisma migrate reset
```

---

## 🐛 常见问题

### 端口冲突

**问题**: 端口已被占用

**解决方案**:
```bash
# 查找占用端口的进程
lsof -ti:4000
kill -9 <PID>

# 或修改 .env 文件中的端口配置
```

### 数据库连接失败

**问题**: 无法连接到数据库

**检查清单**:
1. 确认 Docker 容器正在运行
2. 检查数据库连接字符串
3. 确认网络连接

```bash
# 检查容器状态
docker-compose ps

# 查看数据库日志
docker-compose logs -f db
```

### 前端构建失败

**问题**: Vite 构建错误

**解决方案**:
```bash
# 清除缓存
rm -rf node_modules/.vite
rm -rf dist

# 重新安装依赖
pnpm install

# 重新构建
pnpm run build
```

### PWA 安装失败

**问题**: 应用无法安装为 PWA

**检查清单**:
1. 确保使用 HTTPS 或 localhost
2. 检查 Service Worker 是否激活
3. 验证 manifest.webmanifest 可访问
4. 清除浏览器缓存重试

### Prisma 迁移问题

**问题**: 迁移失败或错误

**解决方案**:
```bash
# 重置迁移
npx prisma migrate resolve --applied "migration-name"

# 如果还是失败，可以回滚
npx prisma migrate resolve --rolled-back "migration-name"
```

---

## 💡 最佳实践

### 性能优化

#### 前端优化

1. **使用 React.memo**
```typescript
export const MyComponent = memo(({ prop1, prop2 }) => {
  // 组件逻辑
});
```

2. **使用 useCallback 和 useMemo**
```typescript
const handleClick = useCallback(() => {
  // 事件处理逻辑
}, [dependency]);

const computedValue = useMemo(() => {
  return expensiveCalculation(data);
}, [data]);
```

3. **懒加载组件**
```typescript
const HeavyComponent = lazy(() => import('./HeavyComponent'));
```

#### 后端优化

1. **使用缓存**
```typescript
const cacheKey = `students:${userId}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);
```

2. **数据库查询优化**
```typescript
// 只选择需要的字段
const students = await prisma.student.findMany({
  select: {
    id: true,
    name: true,
    // ...
  }
});
```

3. **使用事务**
```typescript
await prisma.$transaction(async (tx) => {
  // 多个数据库操作
});
```

### 安全最佳实践

1. **永远不要在代码中硬编码敏感信息**
2. **使用环境变量管理配置**
3. **验证所有用户输入**
4. **使用参数化查询防止 SQL 注入**
5. **实现适当的错误处理**

### 代码质量

1. **编写可读的代码**
   - 使用有意义的变量名
   - 添加适当的注释
   - 保持函数简短

2. **遵循 DRY 原则**
   - 提取可复用逻辑
   - 创建工具函数
   - 使用组件组合

3. **类型安全**
   - 充分利用 TypeScript
   - 避免 `as` 类型断言
   - 使用 Zod 进行运行时验证

---

## 🔧 调试技巧

### 前端调试

1. **使用 React Developer Tools**
   - Components 面板查看组件树
   - Profiler 面板分析性能
   - Network 面板查看 API 调用

2. **Console 日志**
```typescript
console.log('Debug info:', data);
console.error('Error:', error);
console.table(dataArray);
```

3. **React Query DevTools**
```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// 在开发环境中显示
if (process.env.NODE_ENV === 'development') {
  devTools
}
```

### 后端调试

1. **使用 Winston 日志**
```typescript
logger.info('Info message');
logger.warn('Warning message');
logger.error('Error message', { error });
```

2. **Prisma 日志**
```typescript
// 在 Prisma 配置中启用
await prisma.$transaction(async (tx) => {
  // ...
});
```

3. **使用 Postman 测试 API**
   - 导入 API 集合
   - 配置环境变量
   - 测试所有端点

---

## 📚 推荐资源

### 官方文档

- [React 文档](https://react.dev/)
- [TypeScript 文档](https://www.typescriptlang.org/)
- [Prisma 文档](https://www.prisma.io/docs)
- [Vite 文档](https://vitejs.dev/)
- [Ant Design 文档](https://ant.design/)

### 学习资源

- [React 性能优化](https://react.dev/learn)
- [TypeScript 最佳实践](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-donts.html)
- [Node.js 最佳实践](https://nodejs.org/en/docs/guides/)
- [Docker 最佳实践](https://docs.docker.com/develop/dev-best-practices/)

---

## 🤝 协作流程

### 团队协作

1. **代码审查**
   - 所有代码需要经过审查
   - 至少一名审查者批准

2. **讨论**
   - 重大变更需要先讨论
   - 使用 GitHub Issues 进行讨论

3. **文档**
   - 及时更新相关文档
   - 添加代码注释

### 沟通渠道

- **GitHub Issues**: 技术问题和建议
- **Pull Requests**: 代码审查
- **邮件**: foxbobby@qq.com

---

## 🎓 学习路径

### 新手入门

1. 熟悉项目架构（阅读本文档）
2. 搭建开发环境
3. 修复简单的 Issue
4. 逐步参与更复杂的任务

### 进阶开发

1. 深入理解技术栈
2. 参与架构设计
3. 优化性能
4. 代码审查

---

**祝您开发愉快！** 🚀

如有任何问题，请随时联系我们。
