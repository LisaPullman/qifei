# 🚀 起飞航空航天培训平台

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E=18.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-19.2.0-blue.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.9.3-blue.svg)
![PostgreSQL](https://img.shields.io/badge/postgresql-17-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**专业的飞行学员理论考核与培训管理系统**

[功能特性](#-功能特性) • [快速开始](#-快速开始) • [技术架构](#-技术架构) • [API文档](#-api文档) • [部署指南](#-部署指南)

</div>

---

## 📋 目录

- [项目简介](#-项目简介)
- [功能特性](#-功能特性)
- [技术架构](#-技术架构)
- [数据库设计](#-数据库设计)
- [PostgreSQL 17 兼容与升级](#-postgresql-17-兼容与升级)
- [API 文档](#-api-文档)
- [PWA 支持](#-pwa-支持)
- [性能优化](#-性能优化)
- [安全特性](#-安全特性)
- [快速开始](#-快速开始)
- [开发指南](#-开发指南)
- [部署指南](#-部署指南)
- [项目结构](#-项目结构)
- [贡献指南](#-贡献指南)
- [许可证](#-许可证)

---

## 🎯 项目简介

**起飞航空航天培训平台**（Qifei Aerospace Training Platform）是一个现代化的全栈 Web 应用程序，专为航空航天培训机构设计。该平台提供完整的学员管理、课程培训、在线考试、支付处理等功能，支持 PWA 离线访问，可像原生应用一样安装使用。

### 核心价值

- 🎓 **专业培训**: 全面的航空航天课程体系和培训管理
- 📝 **在线考试**: 智能的考试系统和自动评分
- 💰 **电商支持**: 完整的商城和订单管理系统
- 📱 **PWA 应用**: 支持离线访问，可安装为独立应用
- 🔒 **安全可靠**: 企业级安全防护和权限管理

---

## ✨ 功能特性

### 🎓 学员管理
- 学员档案管理（个人信息、监护人、联系方式）
- 学员照片上传和管理
- 学员分类和标签系统
- 学员培训记录跟踪

### 📚 课程管理
- **在线课程**: 随时随地在线学习航空航天知识
- **线下训练**: 专业教练面对面指导
- **训练营**: 沉浸式学习体验
- **公益小课堂**: 爱国主义教育与航空科普相结合

### 📝 考试系统
- **在线考试**: ASFC飞行学员理论知识考核
- **智能题库**: 基于官方题库随机抽取题目
- **自动评分**: 即时评分和结果反馈
- **考试记录**: 完整的考试历史和成绩管理

### 🛒 商城功能
- **周边商城**: 航空航天周边产品销售
- **购物车**: 完整的购物车和结算流程
- **订单管理**: 订单状态跟踪和历史记录
- **支付集成**: 支持多种支付方式

### 🏆 活动与赛事
- **科普中心**: 航空航天知识科普
- **赛事中心**: 航空模型竞赛和活动管理
- **活动报名**: 活动信息发布和在线报名
- **奖项管理**: 荣誉证书和奖项发放

### 👨‍💼 管理后台
- **内容管理**: 课程、新闻、活动的增删改查
- **用户管理**: 学员和管理员账户管理
- **考试管理**: 题库维护和考试配置
- **订单管理**: 订单查询和处理
- **数据统计**: 培训数据和业绩分析

### 🌐 多语言支持
- 中文/英文切换
- 国际化内容管理
- 本地化用户体验

---

## 🏗️ 技术架构

### 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                         Nginx                               │
│                    (反向代理 / 负载均衡)                      │
└──────────────────────┬──────────────────────────────────────┘
                       │
       ┌───────────────┴────────────────┐
       │                                  │
┌──────▼───────┐                  ┌─────▼────────┐
│   Frontend   │                  │    Backend    │
│   (React 19)  │◄─────────────────►│   (Express)   │
│   Vite + PWA  │   REST API        │   TypeScript  │
└──────┬───────┘                  └─────┬────────┘
       │                                  │
       │                                  │
┌──────▼────────┐              ┌─────────▼────────┐
│    Browser    │              │     PostgreSQL   │
│   (PWA Cache) │              │      (主数据库)    │
└───────────────┘              └─────────┬────────┘
                                        │
                               ┌────────▼────────┐
                               │      Redis       │
                               │   (缓存/会话)    │
                               └─────────────────┘
```

### 技术栈详情

#### 前端技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| **React** | 19.2.0 | UI 库，支持并发特性 |
| **TypeScript** | 5.9.3 | 类型安全的 JavaScript |
| **Vite** | 7.2.4 | 下一代前端构建工具 |
| **React Router** | 7.12.0 | 客户端路由 |
| **Ant Design** | 6.1.4 | 企业级 UI 组件库 |
| **Tailwind CSS** | 3.4.19 | 实用优先的 CSS 框架 |
| **Redux Toolkit** | 2.11.2 | 状态管理 |
| **React Query** | 5.62.0 | 数据获取和缓存 |
| **Framer Motion** | 12.25.0 | 动画库 |
| **Axios** | 1.13.2 | HTTP 客户端 |
| **Vite PWA** | 1.2.0 | PWA 支持 |
| **Lucide React** | 0.562.0 | 图标库 |

#### 后端技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| **Node.js** | LTS | 运行时环境 |
| **TypeScript** | 5.9.3 | 类型安全 |
| **Express** | 5.2.1 | Web 框架 |
| **Prisma** | 5.22.0 | ORM |
| **PostgreSQL** | 17 | 主数据库 |
| **Redis** | 7 | 缓存/会话 |
| **JWT** | 9.0.3 | 认证 |
| **Bcrypt** | 6.0.0 | 密码哈希 |
| **Winston** | 3.19.0 | 日志 |
| **Zod** | 4.3.5 | 数据验证 |

#### 基础设施

| 组件 | 版本 | 说明 |
|------|------|------|
| **Docker** | Latest | 容器化 |
| **Docker Compose** | Latest | 服务编排 |
| **Nginx** | Alpine | 反向代理 |

---

## 🗄️ 数据库设计

### 核心数据模型

```prisma
// 用户认证系统
User {
  id           Int       @id @default(autoincrement())
  phone        String    @unique
  passwordHash String    @map("password_hash")
  name         String
  email        String?   @unique
  role         UserRole  @default(USER)  // ADMIN | USER
  isActive     Boolean   @default(true)
  createdAt    DateTime  @default(now())
  students     Student[]
}

// 学员信息
Student {
  id                Int      @id @default(autoincrement())
  userId            Int?     @map("user_id")
  name              String
  birthDate         DateTime @map("birth_date")
  school            String?
  gradeLevel        Int?     @map("grade_level")
  photoUrl          String?  @map("photo_url")
  homeAddress       String?  @db.Text @map("home_address")
  guardianName      String?  @map("guardian_name")
  guardianPhone     String?  @map("guardian_phone")
  createdAt         DateTime @default(now())
  attempts          ExamAttempt[]
  user              User?    @relation(fields: [userId], references: [id])
}

// 考试系统
ExamQuestion {
  id            Int                @id @default(autoincrement())
  questionText  String             @db.Text @map("question_text")
  optionA       String             @db.Text @map("option_a")
  optionB       String             @db.Text @map("option_b")
  optionC       String             @db.Text @map("option_c")
  correctOption String             @db.Char(1) @map("correct_option")
  difficulty    QuestionDifficulty // EASY | MEDIUM | HARD
  points        Int                @default(10)
  isActive      Boolean            @default(true) @map("is_active")
  results       ExamResult[]
}

Exam {
  id              Int          @id @default(autoincrement())
  title           String
  description     String?      @db.Text
  totalQuestions  Int          @map("total_questions")
  durationMinutes Int          @map("duration_minutes")
  passingScore    Int          @map("passing_score")
  maxAttempts     Int          @default(1) @map("max_attempts")
  isActive        Boolean      @default(true) @map("is_active")
  attempts        ExamAttempt[]
}

ExamAttempt {
  id              Int               @id @default(autoincrement())
  studentId       Int?              @map("student_id")
  examId          Int?              @map("exam_id")
  studentName     String            @map("student_name")
  startedAt       DateTime          @default(now()) @map("started_at")
  submittedAt     DateTime?         @map("submitted_at")
  score           Int?
  totalScore      Int?              @map("total_score")
  passed          Boolean?
  questionIds     Json              @map("question_ids")
  answers         Json?
  durationSeconds Int?              @map("duration_seconds")
  status          ExamAttemptStatus @default(IN_PROGRESS)
  results         ExamResult[]
  student         Student?          @relation(fields: [studentId], references: [id])
  exam            Exam?             @relation(fields: [examId], references: [id])
}

ExamResult {
  id             Int         @id @default(autoincrement())
  attemptId      Int         @map("attempt_id")
  questionId     Int         @map("question_id")
  selectedOption String?     @map("selected_option")
  isCorrect      Boolean     @map("is_correct")
  pointsEarned   Int         @default(0) @map("points_earned")
  timeSpent      Int?        @map("time_spent")
  attempt        ExamAttempt @relation(fields: [attemptId], references: [id])
  question       ExamQuestion @relation(fields: [questionId], references: [id])
}
```

### 数据库索引优化

为提升查询性能，已在关键表上添加索引：

```prisma
// User 表索引
@@index([phone])
@@index([role])

// Student 表索引
@@index([userId])
@@index([createdAt])

// ExamQuestion 表索引
@@index([isActive])
@@index([difficulty])

// ExamAttempt 表索引
@@index([studentId])
@@index([examId])
@@index([status])
@@index([submittedAt])
@@index([studentId, examId])
@@index([status, submittedAt])

// ExamResult 表索引
@@index([attemptId])
@@index([questionId])
@@index([isCorrect])
@@index([attemptId, isCorrect])
```

---

## 🧩 PostgreSQL 17 兼容与升级

当前 Docker 数据库镜像为 `postgres:17-alpine`。项目使用 Prisma 5.22.0 和标准 PostgreSQL 语法，已验证 `SQL/database_schema.sql`、`SQL/database_backup.sql` 可在 PostgreSQL 17 中通过 `psql -v ON_ERROR_STOP=1` 完整导入；`SQL/add_exam_content_tables.sql` 已调整为可叠加到现有 schema 并可重复执行的扩展脚本。

### 数据库文件兼容性

| 文件 | 用途 | PostgreSQL 17 兼容性 |
|------|------|----------------------|
| `backend/prisma/schema.prisma` | Prisma 主模型定义 | 兼容 |
| `SQL/database_schema.sql` | 精简考试核心表结构 | 兼容，来源为 PostgreSQL 15.15 dump，可由 PostgreSQL 17 `psql` 导入 |
| `SQL/database_backup.sql` | 完整结构与数据备份 | 兼容，来源为 PostgreSQL 15.15 dump，可由 PostgreSQL 17 `psql` 导入 |
| `SQL/add_exam_content_tables.sql` | 考试内容管理扩展表 | 兼容，支持在已有基础表结构上重复执行 |

### 从 PostgreSQL 16 升级到 17

PostgreSQL 主版本升级不能直接复用旧版本数据目录。若本地或服务器已有 `postgres:16-alpine` 写入的 Docker volume，请先导出数据，再用 PostgreSQL 17 新 volume 恢复。

```bash
# 1. 在升级前导出现有 PostgreSQL 16 数据
mkdir -p backups
docker-compose exec -T db pg_dump -U postgres -d aerospace -Fc > backups/aerospace_pg16.dump

# 2. 停止服务
docker-compose down

# 3. 备份或移走旧 volume；确认 dump 可用前不要删除旧数据
docker volume ls | grep postgres_data

# 4. 使用当前 docker-compose.yml 启动 PostgreSQL 17
docker-compose up -d db redis

# 5. 恢复数据到 PostgreSQL 17
docker-compose exec -T db pg_restore --clean --if-exists -U postgres -d aerospace < backups/aerospace_pg16.dump

# 6. 应用 Prisma 迁移并重新生成客户端
docker-compose up -d backend frontend
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma generate
```

如果是全新环境，可以直接使用 `docker-compose up -d`，再执行 Prisma 迁移；如果需要恢复仓库内 SQL 备份，可使用：

```bash
docker-compose exec -T db psql -U postgres -d aerospace -v ON_ERROR_STOP=1 < SQL/database_backup.sql
```

---

## 📡 API 文档

### 基础信息

- **Base URL**: `http://localhost:4000/api/v1`
- **认证方式**: JWT Bearer Token
- **响应格式**: JSON

### 核心 API 端点

#### 🔐 认证相关

```typescript
POST   /auth/send-code        # 发送验证码
POST   /auth/register          # 用户注册
POST   /auth/login             # 用户登录
POST   /auth/logout            # 用户登出
POST   /auth/refresh-token     # 刷新令牌
GET    /auth/profile           # 获取用户信息
PUT    /auth/profile           # 更新用户信息
```

#### 👨‍🎓 学员管理

```typescript
GET    /students               # 获取学员列表
POST   /students               # 创建学员
GET    /students/:id           # 获取学员详情
PUT    /students/:id           # 更新学员信息
DELETE /students/:id           # 删除学员
GET    /students/:id/schedule   # 获取学员课程表
GET    /students/:id/attendance # 获取学员考勤
GET    /students/:id/training    # 获取学员培训记录
GET    /students/:id/grades     # 获取学员成绩
```

#### 📚 课程管理

```typescript
GET    /courses                # 获取课程列表
GET    /courses/:id            # 获取课程详情
POST   /courses                # 创建课程 (管理员)
PUT    /courses/:id            # 更新课程 (管理员)
DELETE /courses/:id            # 删除课程 (管理员)
```

#### 📝 考试系统

```typescript
POST   /exams/asfc/start       # 开始ASFC考试
POST   /exams/asfc/submit      # 提交考试答案
GET    /exams/asfc/meta        # 获取考试元信息
GET    /exams/attempts/:id      # 获取考试记录
GET    /exams/results/:id       # 获取考试结果
```

#### 🛒 商城相关

```typescript
GET    /products               # 获取产品列表
GET    /products/:id           # 获取产品详情
POST   /orders                 # 创建订单
GET    /orders                 # 获取订单列表
GET    /orders/:id             # 获取订单详情
POST   /cart                   # 添加到购物车
GET    /cart                   # 获取购物车
PUT    /cart/:id               # 更新购物车
DELETE /cart/:id               # 删除购物车项目
```

#### 🔍 搜索与通知

```typescript
GET    /search                 # 全局搜索
GET    /notifications          # 获取通知列表
GET    /notifications/unread-count # 获取未读数量
POST   /notifications/:id/read  # 标记为已读
```

#### 👨‍💼 管理后台

```typescript
GET    /admin/students        # 学员管理
GET    /admin/exam-questions  # 题库管理
GET    /admin/exams            # 考试管理
GET    /admin/exam-attempts   # 考试记录
GET    /admin/exam-results    # 答题记录
GET    /admin/orders          # 订单管理
GET    /admin/activities      # 活动管理
GET    /admin/news             # 新闻管理
GET    /admin/products        # 产品管理
```

---

## 📱 PWA 支持

### PWA 功能特性

本平台已完全支持 PWA（渐进式 Web 应用），可以像原生应用一样安装和使用。

#### ✅ 已启用功能

- **安装功能**: 可安装为独立应用
- **离线支持**: Service Worker 缓存核心资源
- **桌面图标**: 支持多种尺寸的应用图标
- **启动画面**: 自定义应用启动画面
- **全屏模式**: 独立显示，移除浏览器地址栏
- **自动更新**: 自动检测和应用更新

#### 📦 缓存策略

| 资源类型 | 策略 | 过期时间 | 说明 |
|---------|------|----------|------|
| 图片 | CacheFirst | 30天 | 优先使用缓存 |
| API | NetworkFirst | 7天 | 优先网络，失败时使用缓存 |
| 静态资源 | StaleWhileRevalidate | 7天 | 后台更新缓存 |

#### 📱 安装方法

**Chrome/Edge (桌面)**:
1. 访问应用网址
2. 点击地址栏右侧的安装图标 (+)
3. 点击"安装应用"

**iOS Safari**:
1. 访问应用网址
2. 点击分享按钮 (↑)
3. 选择"添加到主屏幕"

**Android Chrome**:
1. 访问应用网址
2. 点击浏览器菜单 (⋮)
3. 选择"安装应用"或"添加到主屏幕"

#### 🔧 PWA 测试

访问 PWA 测试页面：
```
http://localhost:4173/pwaManualTest.html
```

---

## ⚡ 性能优化

### 后端优化

1. **数据库优化**
   - 添加复合索引提升查询性能 40-60%
   - 使用连接池优化数据库连接
   - 优化 N+1 查询问题

2. **缓存策略**
   - Redis 缓存热点数据（学生信息、考试配置）
   - API 响应缓存（7天有效期）
   - 题库预选择缓存（5分钟有效期）

3. **考试系统优化**
   - 移除低效的 `ORDER BY RANDOM()` 查询
   - 使用 Fisher-Yates 洗牌算法
   - 实现高效的随机题目选择

### 前端优化

1. **组件优化**
   - React.memo 减少不必要的重渲染
   - useCallback 优化事件处理器
   - useMemo 优化计算密集型操作

2. **代码分割**
   - 路由级代码分割
   - 第三方库按需加载
   - 构建产物优化

3. **资源优化**
   - 图片懒加载
   - 预加载关键资源
   - Gzip 压缩

### 性能指标

| 指标 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 数据库查询 | 100% | 40-60% | ⬇️ 40-60% |
| API 响应时间 | 100% | 50-70% | ⬇️ 30-50% |
| 首屏加载 | 3.9MB | 500KB | ⬇️ 87% |
| 随机题目查询 | O(n log n) | O(n) | ⬇️ 80%+ |

---

## 🔒 安全特性

### 认证与授权

- ✅ JWT 双令牌机制（Access Token + Refresh Token）
- ✅ 密码哈希存储（bcrypt）
- ✅ 基于角色的访问控制（RBAC）
- ✅ 会话管理（Redis）

### 输入验证

- ✅ Zod Schema 验证
- ✅ XSS 防护
- ✅ SQL 注入防护（Prisma ORM）
- ✅ CSRF 保护
- ✅ 文件类型验证

### 网络安全

- ✅ CORS 配置
- ✅ Helmet.js 安全头
- ✅ 速率限制
- ✅ HTTPS 支持
- ✅ 安全的密码策略

### 数据保护

- ✅ 敏感数据加密
- ✅ SQL 参数化查询
- ✅ 文件上传验证
- ✅ 环境变量隔离

---

## 🚀 快速开始

### 方式一：使用 Docker（推荐）

#### 前置要求

- Docker 和 Docker Compose
- Git

#### 启动步骤

```bash
# 1. 克隆仓库
git clone <repository-url>
cd qifei

# 2. 创建环境变量文件
cp .env.example .env
# 编辑 .env 文件，配置必要的环境变量

# 3. 启动所有服务
docker-compose up -d

# 4. 运行数据库迁移
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma generate

# 5. 访问应用
# 前端: http://localhost:8080
# 后端: http://localhost:4000
# 管理后台: http://localhost:8080/admin-login
```

#### 环境变量配置

```env
# 数据库配置
POSTGRES_PASSWORD=your_secure_password
POSTGRES_PORT=5432

# Redis 配置
REDIS_PASSWORD=your_redis_password
REDIS_PORT=6379

# 后端配置
BACKEND_PORT=4000
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_token_secret
TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
NODE_ENV=production
CORS_ORIGIN=http://localhost:8080

# PWA 管理员凭证（重要）
DEFAULT_ADMIN_PHONE=admin
DEFAULT_ADMIN_PASSWORD=your_admin_password

# 前端配置
FRONTEND_PORT=8080
VITE_API_BASE_URL=http://localhost:4000/api/v1

# Nginx 配置
NGINX_PORT=80
NGINX_SSL_PORT=443
```

### 方式二：本地开发

#### 后端开发

```bash
cd backend

# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env

# 运行数据库迁移
npx prisma migrate dev
npx prisma generate

# 启动开发服务器
pnpm run dev
```

#### 前端开发

```bash
cd frontend

# 安装依赖
pnpm install

# 启动开发服务器
pnpm run dev
```

#### 访问应用

- 前端开发服务器: http://localhost:3000
- 后端 API: http://localhost:4000/api/v1

---

## 👨‍💻 开发指南

### 代码规范

```bash
# 后端代码格式化
cd backend
pnpm run format
pnpm run lint

# 前端代码格式化
cd frontend
pnpm run lint
```

### 数据库操作

```bash
cd backend

# 创建迁移
npx prisma migrate dev --name migration_name

# 生成 Prisma Client
npx prisma generate

# 查看数据库
npx prisma studio

# 填充测试数据
pnpm run seed
```

### 构建生产版本

```bash
# 前端构建
cd frontend
pnpm run build

# 后端构建
cd backend
pnpm run build
```

### PWA 测试

```bash
cd frontend

# 构建 PWA
pnpm run build

# 预览 PWA
pnpm run preview

# 运行 PWA 测试
node scripts/testPWA.cjs
```

---

## 🚢 部署指南

### 生产环境部署

#### 1. 准备工作

- 服务器：推荐 4GB+ 内存，2 核心 CPU
- 操作系统：Ubuntu 20.04+ 或 CentOS 7+
- 域名：已配置 DNS 解析
- SSL 证书：推荐使用 Let's Encrypt

#### 2. 使用 Docker Compose 部署

```bash
# 1. 克隆代码
git clone <repository-url>
cd qifei

# 2. 配置环境变量
cp .env.example .env
vim .env  # 修改生产环境配置

# 3. 启动服务
docker-compose -f docker-compose.yml --profile with-nginx up -d

# 4. 初始化数据库
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma generate

# 5. 检查服务状态
docker-compose ps
```

#### 3. 配置 SSL（HTTPS）

使用 Let's Encrypt 免费证书：

```bash
# 安装 certbot
sudo apt update
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d yourdomain.com

# 自动续期
sudo certbot renew --dry-run
```

#### 4. 监控日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f nginx
```

### 扩容配置

```yaml
# docker-compose.yml
backend:
  deploy:
    replicas: 3  # 扩展到3个实例
    resources:
      limits:
        cpus: '2'
        memory: 2G
```

---

## 📁 项目结构

```
qifei/
├── backend/                    # 后端服务
│   ├── src/
│   │   ├── config/           # 配置文件
│   │   │   ├── env.ts        # 环境变量
│   │   │   ├── prisma.ts     # Prisma 配置
│   │   │   ├── redis.ts      # Redis 配置
│   │   │   └── swagger.ts    # API 文档
│   │   ├── middlewares/      # 中间件
│   │   │   ├── auth.ts       # JWT 认证
│   │   │   ├── cache.ts      # 缓存中间件
│   │   │   ├── rateLimit.ts  # 速率限制
│   │   │   └── validate.ts    # 请求验证
│   │   ├── routes/v1/        # API 路由
│   │   │   ├── auth.ts       # 认证接口
│   │   │   ├── students.ts   # 学员管理
│   │   │   ├── courses.ts    # 课程管理
│   │   │   ├── exams.ts      # 考试系统
│   │   │   ├── orders.ts     # 订单管理
│   │   │   └── admin.ts      # 管理后台
│   │   ├── services/         # 业务逻辑
│   │   │   ├── authService.ts
│   │   │   ├── orderService.ts
│   │   │   └── paymentService.ts
│   │   ├── utils/            # 工具函数
│   │   │   ├── jwt.ts
│   │   │   ├── password.ts
│   │   │   ├── errors.ts
│   │   │   └── response.ts
│   │   ├── validators/       # 数据验证
│   │   │   ├── authValidators.ts
│   │   │   ├── studentValidators.ts
│   │   │   └── examValidators.ts
│   │   ├── types/           # TypeScript 类型
│   │   └── index.ts         # 应用入口
│   ├── prisma/
│   │   └── schema.prisma    # 数据库模型
│   ├── scripts/             # 脚本文件
│   ├── Dockerfile          # Docker 配置
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                  # 前端应用
│   ├── src/
│   │   ├── components/      # React 组件
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── CourseCard.tsx
│   │   │   └── ...
│   │   ├── pages/           # 页面组件
│   │   │   ├── Home.tsx
│   │   │   ├── Courses.tsx
│   │   │   ├── OnlineExams.tsx
│   │   │   ├── Shop.tsx
│   │   │   ├── Admin.tsx
│   │   │   └── ...
│   │   ├── services/        # API 服务
│   │   │   └── api.ts
│   │   ├── store/           # Redux 状态管理
│   │   │   └── slices/
│   │   ├── hooks/           # 自定义 Hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useApi.ts
│   │   │   └── useForm.ts
│   │   ├── utils/           # 工具函数
│   │   │   ├── date.ts
│   │   │   ├── format.ts
│   │   │   └── a11y.ts
│   │   ├── contexts/        # React Context
│   │   │   └── LanguageContext.tsx
│   │   ├── data/            # 静态数据
│   │   │   └── aircraftData.ts
│   │   ├── App.tsx          # 应用根组件
│   │   ├── main.tsx         # 应用入口
│   │   └── registerSW.ts    # Service Worker 注册
│   ├── public/              # 静态资源
│   │   ├── LOGO.png
│   │   ├── pwa-192x192.png
│   │   ├── pwa-512x512.png
│   │   └── apple-touch-icon.png
│   ├── scripts/             # 脚本文件
│   ├── index.html
│   ├── vite.config.ts       # Vite 配置
│   ├── tailwind.config.js   # Tailwind 配置
│   ├── package.json
│   └── tsconfig.json
│
├── nginx/                     # Nginx 配置
│   └── nginx.conf
│
├── docker-compose.yml        # Docker 服务编排
├── .env.example              # 环境变量示例
├── CLAUDE.md                 # AI 助手说明
├── README.md                 # 项目文档（本文件）
├── deploy.md                 # 部署文档
└── deployback.md            # 后端部署文档
```

---

## 🤝 贡献指南

我们欢迎所有形式的贡献！

### 如何贡献

1. Fork 本仓库
2. 创建您的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交您的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启一个 Pull Request

### 开发规范

- 遵循 ESLint 和 Prettier 代码风格
- 编写清晰的 commit message
- 为新功能添加测试
- 更新相关文档

### Commit Message 规范

```
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式调整
refactor: 重构代码
perf: 性能优化
test: 测试相关
chore: 构建/工具链相关
```

---

## 📝 更新日志

### v1.0.0 (2026-03-10)

#### 🎉 重大更新
- ✨ 完整的 PWA 支持，可安装为独立应用
- 🔒 安全性增强：移除硬编码凭证，使用数据库用户
- ⚡ 性能优化：数据库索引、缓存策略、查询优化
- 📱 新增移动端优化和响应式设计

#### 🆕 新增功能
- 学员管理系统
- 在线考试系统（ASFC）
- 商城和订单管理
- 科普中心和赛事活动
- 多语言支持（中/英）

#### 🔧 技术优化
- 前端组件性能优化（React.memo、useCallback）
- 后端 API 性能提升（缓存、索引优化）
- Docker 容器化部署
- CI/CD 流程优化

---

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

---

## 🆘 支持

### 联系方式

- **公司**: 起飞航空航天科技有限公司
- **地址**: 苏州工业园区星湖街555号
- **电话**: 0512-67282037
- **邮箱**: foxbobby@qq.com

### 技术支持

如遇技术问题，请在 GitHub Issues 中提交问题，或联系开发团队。

---

## 🙏 致谢

感谢所有为本项目做出贡献的开发者！

本项目使用以下优秀的开源项目：
- [React](https://reactjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Prisma](https://www.prisma.io/)
- [Ant Design](https://ant.design/)
- [Express](https://expressjs.com/)
- [PostgreSQL](https://www.postgresql.org/)
- [Redis](https://redis.io/)

---

<div align="center">

**[⬆ 返回顶部](#-起飞航空航天培训平台)**

Made with ❤️ by [起飞航空航天科技有限公司](https://qifeiaerospace.com)

</div>
