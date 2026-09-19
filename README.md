# 🚀 江苏起飞航空模拟飞行训练中心

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E=18.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-19.2.0-blue.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.9.3-blue.svg)
![PostgreSQL](https://img.shields.io/badge/postgresql-18-blue.svg)
![Redis](https://img.shields.io/badge/redis-7-red.svg)
![PWA](https://img.shields.io/badge/PWA-supported-success.svg)

**Qifei Aerospace Training Platform — 专业的飞行学员理论考核与培训管理系统**

[项目简介](#-项目简介) • [功能特性](#-功能特性) • [技术架构](#-技术架构) • [快速开始](#-快速开始) • [部署指南](#-部署指南) • [API 文档](#-api-文档)

</div>

---

## 📋 目录

- [项目简介](#-项目简介)
- [功能特性](#-功能特性)
- [技术架构](#-技术架构)
- [数据库设计](#-数据库设计)
- [API 文档](#-api-文档)
- [PWA 支持](#-pwa-支持)
- [性能优化](#-性能优化)
- [安全特性](#-安全特性)
- [快速开始](#-快速开始)
- [开发指南](#-开发指南)
- [部署指南](#-部署指南)
- [项目结构](#-项目结构)
- [贡献指南](#-贡献指南)
- [更新日志](#-更新日志)
- [许可证](#-许可证)
- [支持](#-支持)

---

## 🎯 项目简介

**江苏起飞航空模拟飞行训练中心**（Qifei Aerospace Training Platform）是一个现代化的全栈 Web 应用，面向航空航天 / 模拟飞行培训机构，提供学员档案、课程培训、ASFC 在线考试、商城订单、活动赛事等一体化能力。平台基于 React 19 + Express 5 + Prisma 5 构建，支持 PWA，可离线访问并像原生应用一样安装使用。

> 🐦 平台吉祥物：**菲菲** 与 **奇奇**（见 `pic/`、`frontend/public/pic/`），贯穿品牌视觉与学员端体验。

### 核心价值

- 🎓 **专业培训**：覆盖在线课程、线下训练、训练营与公益小课堂的完整课程体系
- 📝 **在线考试**：管理员与学员共用考试中心入口；支持模拟刷题、限时正式考试、错题本、排行榜与答题追溯
- 💰 **电商支持**：周边商城、购物车与订单全流程管理
- 📱 **PWA 应用**：离线可用、可安装、自动更新
- 🔒 **安全可靠**：JWT 双令牌、RBAC、速率限制、Helmet 安全头

---

## ✨ 功能特性

### 👨‍🎓 学员管理
- 学员档案（学生 ID、个人信息、监护人、联系方式、照片）；学生 ID 由管理员录入且全局唯一
- 学员考试账号使用学生 ID，固定密码为 `ab123456`，系统不提供修改或重置入口
- 管理后台支持下载 `.xlsx` 模板并批量导入，单次最多 500 条，返回逐行校验结果
- 学员分类、标签与培训记录跟踪
- 学员课程表、考勤、成绩查询

### 📚 课程与培训
- **在线课程**：随时随地学习航空航天知识
- **线下训练 / 训练营**：专业教练面对面指导、沉浸式体验
- **公益小课堂**：爱国主义教育与航空科普结合
- **学习中心**：学习进度与内容聚合

### 📝 考试系统（ASFC）
- 基于官方题库随机抽题，Fisher-Yates 洗牌 + Redis 缓存
- 自动评分、及格判定（80 分及格）与考试记录
- 完整的答题明细（ExamResult）与历史追溯
- 题库管理、难度分级（EASY / MEDIUM / HARD）
- **考试中心统一入口**：`/exam-center/login`，管理员使用平台账号进入 `/admin`，学员使用管理员录入的学生 ID 与固定密码 `ab123456` 进入 `/exam-student`
- **学员答题区**：模拟刷题即时解析、正式考试限时/次数控制、错题答对自动移出、总榜/周榜
- **学员批量导入**：管理后台提供 `.xlsx` 模板下载、最多 500 条批量导入及逐行错误反馈
- **题库初始化**：可从航空知识 DOCX 导入题干、A/B/C 选项、答案、解析及解析图片；图片通过 `/uploads` 静态服务访问
- **审计**：正式考试记录切屏等可疑事件，供管理员追溯

### 🛒 商城与订单
- 周边产品展示、购物车、结算流程
- 订单状态跟踪与历史
- 可选微信支付 / 支付宝集成（`paymentService` + Webhook）

### 🏆 赛事报名模块（V1，2026-09）
- **参赛单位报名**：以学校/俱乐部为单位，领队创建单位获得 6 位唯一 ID，凭 ID 登录管理整队报名（与旧的个人赛事报名 `competitions` 相互独立）
- **学员 + 教官管理**：学员绑定组别（12 项）与科目（11 技术 + 1 文化），规则校验「科目总数 ≤3、技术 ≤2、文化 ≤1、学段匹配」；教官同单位内复用、自动联想
- **状态机 + 审核**：DRAFT → SUBMITTED → APPROVED / REJECTED（驳回必填备注、领队可见；通过后学员锁定、附件仍可补传；驳回可改后重新提交）
- **PII 安全**：身份证号 AES-256-GCM 加密落库 + HMAC-SHA256 指纹去重，前台脱敏展示、后台完整可见
- **防护**：6 位 ID 三重防护（Nginx 限速 + Express 限频 + Redis 异常 IP 锁定 423）、乐观锁 409、全操作审计日志
- **Excel 批量导入 / 导出**：官方模板（组别/科目下拉）导入逐行报错；后台按赛事+状态导出（≤500 行同步，>500 行异步任务轮询）
- **入口**：`/competitions`「赛事报名」tab 顶部 CTA 横幅；后台管理在 `/admin` 侧边栏「赛事报名」子菜单（赛事配置 / 参赛单位 / 审计日志）

### 🏆 科普 · 赛事 · 活动
- **科普中心**：航空航天知识科普与挑战
- **赛事中心**：航空模型竞赛与报名管理
- **活动报名**：活动信息发布与在线报名
- **奖项管理**：荣誉证书与奖项发放

### 🕹️ 军航互动（`/games`）
- **风洞测试**：歼-35 舰载机 3D 数字风洞（`/windtunnel/`，根目录 `windtunnel-j35/` 子项目）
- **上帝之眼（GEV，2026-09）**：Cesium 3D 实时地球态势 — 全球航班（ADS-B）、卫星轨道、船舶（AIS）、地震、火箭发射等公开数据图层（`/geye/`，`gods-eye-view/` git submodule，Docker 构建纯静态产物，无运行时进程）

### 🌐 内容与运营
- 新闻资讯、合作伙伴展示
- 全局搜索、消息通知（未读计数 / 标记已读）
- 招聘（Careers）、帮助（Help）、联系我们（Contact）
- 首页自动播放《起飞！少年机长》背景音乐，并提供右下角悬浮播放/暂停、静音和音量控制；“观看宣传片”播放本地宣传视频

### 👨‍💼 管理后台
- 学员、题库、考试、订单、活动、新闻、产品等全量 CRUD
- 数据统计与业绩分析
- 基于角色的访问控制（管理员 / 普通用户）
- 默认管理员账号自动引导（首次启动创建）

### 🌍 多语言
- 中文 / 英文切换与本地化体验（`LanguageContext`）

---

## 🏗️ 技术架构

### 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                         Nginx (可选)                         │
│                  反向代理 / 负载均衡 / SSL 终结                │
│                  80 / 443 (Qifei) · 3000 (AirE)              │
└──────────────────────┬──────────────────────────────────────┘
                       │
       ┌───────────────┴────────────────┐
       │                                  │
┌──────▼───────┐                  ┌─────▼────────┐
│   Frontend   │                  │    Backend    │
│   (React 19)  │◄────REST API────►│   (Express 5)  │
│   Vite + PWA  │                  │   TypeScript  │
│   端口: 8080  │                  │   端口: 4000  │
└──────┬───────┘                  └─────┬────────┘
       │                                  │
┌──────▼────────┐              ┌─────────▼────────┐
│    Browser    │              │   PostgreSQL 18  │
│   (PWA Cache) │              │   aerospace 数据库 │
└───────────────┘              └─────────┬────────┘
                                        │
                               ┌────────▼────────┐
                               │      Redis 7     │
                               │  缓存 / 限流 / 会话│
                               └─────────────────┘
```

### 技术栈

#### 前端（`frontend/`）

| 技术 | 版本 | 说明 |
|------|------|------|
| **React** | ^19.2.0 | UI 库，支持并发特性 |
| **TypeScript** | ~5.9.3 | 类型安全 |
| **Vite** | ^7.2.4 | 下一代构建工具（HMR / ESBuild） |
| **React Router** | ^7.12.0 | 客户端路由（含懒加载） |
| **Ant Design** | ^6.1.4 | 企业级 UI 组件库 |
| **Tailwind CSS** | ^3.4.19 | 实用优先 CSS |
| **Redux Toolkit** | ^2.11.2 | 状态管理（`authSlice`） |
| **React Query** | ^5.62.0 | 数据获取与缓存 |
| **Framer Motion** | ^12.25.0 | 动画 |
| **Axios** | ^1.18.1 | HTTP 客户端（含 401 自动刷新） |
| **Vite PWA** | ^1.2.0 | PWA / Service Worker |
| **Lucide / Heroicons** | ^0.562 / ^2.2 | 图标库 |
| **Zod** | ^4.3.6 | 前端表单/接口校验 |

#### 后端（`backend/`）

| 技术 | 版本 | 说明 |
|------|------|------|
| **Node.js** | ≥ 18 LTS | 运行时（后端 Docker 使用 `node:22-alpine`） |
| **TypeScript** | ^5.9.3 | 类型安全 |
| **Express** | ^5.2.1 | Web 框架 |
| **Prisma** | ^5.22.0 | ORM + 迁移 |
| **PostgreSQL** | 18 | 主数据库（`postgres:18-alpine`） |
| **Redis (ioredis)** | 7 / ^5.9.1 | 缓存 / 会话 / 速率限制 |
| **JSON Web Token** | ^9.0.3 | 认证（Access + Refresh） |
| **Bcrypt** | ^6.0.0 | 密码哈希 |
| **Helmet** | ^8.1.0 | 安全 HTTP 头 |
| **CORS** | ^2.8.5 | 跨域配置 |
| **Winston** | ^3.19.0 | 日志 |
| **Zod** | ^4.3.5 | 请求/响应校验 |
| **Swagger** | — | `/api-docs` 在线文档 |

#### 基础设施

| 组件 | 说明 |
|------|------|
| **Docker / Compose** | 容器化与服务编排（`db` / `redis` / `backend` / `frontend` / `nginx`） |
| **Nginx (Alpine)** | 反向代理、SSL 终结、静态托管（`with-nginx` profile） |

#### 端口总览

| 服务 | 开发端口 | Docker 端口 | 说明 |
|------|---------|------------|------|
| Frontend (Vite) | 3000 | 8080 | 本地 `npm run dev` 用 3000；容器内 80 → 宿主机 8080 |
| Backend | 4000 | 4000 | `http://localhost:4000/api/v1` |
| PostgreSQL | 5432 | 127.0.0.1:5432 | 仅本机监听 |
| Redis | 6379 | 127.0.0.1:6379 | 仅本机监听 |
| Nginx | — | 80 / 443 / 3000 | `--profile with-nginx` 启用；3000 已规划给 AirE 项目 |

---

## 🗄️ 数据库设计

### 核心数据模型（Prisma — 权威来源）

> 完整模型与索引见 [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma)。

```prisma
// 用户与权限
User {
  id           Int       @id @default(autoincrement())
  phone        String    @unique
  passwordHash String    @map("password_hash")
  name         String
  email        String?   @unique
  role         UserRole  @default(PARENT) // PARENT | ADMIN
  isActive     Boolean   @default(true)
  students     Student[]
  @@index([phone])  @@index([role])
}

// 学员档案
Student {
  id              Int      @id @default(autoincrement())
  userId          Int?     @map("user_id")
  name            String
  birthDate       DateTime @map("birth_date")
  school          String?
  gradeLevel      Int?     @map("grade_level")
  photoUrl        String?  @map("photo_url")
  guardianName    String?  @map("guardian_name")
  guardianPhone   String?  @map("guardian_phone")
  attempts        ExamAttempt[]
  @@index([userId])  @@index([createdAt])
}

// 考试题库
ExamQuestion {
  id            Int                @id @default(autoincrement())
  questionText  String             @db.Text
  optionA       String             @db.Text
  optionB       String             @db.Text
  optionC       String             @db.Text
  correctOption String             @db.Char(1)
  difficulty    QuestionDifficulty @default(MEDIUM)   // EASY | MEDIUM | HARD
  points        Int                @default(10)
  explanation   String?
  isActive      Boolean            @default(true)
  results       ExamResult[]
}

// 考试元信息
Exam {
  id              Int          @id @default(autoincrement())
  title           String
  totalQuestions  Int          @map("total_questions")
  durationMinutes Int          @map("duration_minutes")
  passingScore    Int          @map("passing_score")
  maxAttempts     Int          @default(1)
  isActive        Boolean      @default(true)
  startDate       DateTime?
  endDate         DateTime?
  attempts        ExamAttempt[]
}

// 考试尝试（含答题明细）
ExamAttempt {
  id              Int               @id @default(autoincrement())
  studentId       Int?
  examId          Int?
  studentName     String
  startedAt       DateTime          @default(now())
  submittedAt     DateTime?
  score           Int?
  totalScore      Int?
  passed          Boolean?
  questionIds     Json              // Fisher-Yates 抽题结果
  answers         Json?
  durationSeconds Int?
  status          ExamAttemptStatus @default(IN_PROGRESS)
                  // IN_PROGRESS | COMPLETED | ABANDONED | TIMED_OUT
  results         ExamResult[]
  @@index([studentId, examId])  @@index([status, submittedAt])
}

// 单题结果明细
ExamResult {
  id             Int     @id @default(autoincrement())
  attemptId      Int
  questionId     Int
  selectedOption String?
  isCorrect      Boolean
  pointsEarned   Int     @default(0)
  timeSpent      Int?
  @@unique([attemptId, questionId])
}
```

### 关键索引优化

| 表 | 索引 | 收益 |
|----|------|------|
| `users` | `(phone)`、`(role)` | 登录与角色过滤 |
| `students` | `(user_id)`、`(created_at)` | 关联查询 / 时间排序 |
| `exam_questions` | `(is_active)`、`(difficulty)` | 抽题过滤 |
| `exam_attempts` | `(student_id, exam_id)`、`(status, submitted_at)` | 复合查询大幅提速 |
| `exam_results` | `@@unique([attempt_id, question_id])` + `(attempt_id, is_correct)` | 防重复 + 统计 |

### 赛事报名模块（V1，2026-09 新增）

> 完整定义见 `backend/prisma/schema.prisma` 中 `Event*` 前缀模型；规格见 [`docs/赛事报名模块spec+.md`](docs/赛事报名模块spec+.md)。模块与旧 `competitions` 表**完全独立**（无外键关联），承载"以参赛单位（学校/俱乐部）为单位、领队凭 6 位 ID 统一管理多名学员 + 教官批量报名"的场景。

#### 表清单（9 张）

| 表（Prisma 模型） | 用途 | 关键约束 / 索引 |
|---|---|---|
| `event_competitions`（EventCompetition） | 赛事主表，V1 支持多场赛事并存 | `(status, end_date)`、`(year)`；状态机 DRAFT→OPEN→CLOSED→ARCHIVED |
| `event_age_groups`（EventAgeGroup） | 组别字典，每场赛事 12 项（小学 U8/普通 ×男女×甲乙 + 初高中甲乙） | `@@unique(event_id, code)`、`(event_id, sort_order)` |
| `event_subjects`（EventSubject） | 科目字典，每场赛事 12 项（11 技术 + 1 文化），`allowedSegments` 为 PG 原生数组控制学段限制 | `@@unique(event_id, code)`、`(event_id, sort_order)` |
| `event_teams`（EventTeam） | 参赛单位：6 位随机 `team_code` 为唯一凭据 + 乐观锁 `version` | `team_code UNIQUE(6位)`、`(event_id, status)`、`(status, submitted_at)`；状态机 DRAFT→SUBMITTED→APPROVED/REJECTED |
| `event_team_members`（EventTeamMember） | 学员：身份证 AES-256-GCM 加密存储 | `@@unique(team_id, id_number_hash)` 同单位去重；`(team_id)`、`(instructor_id)` |
| `event_team_member_subjects`（EventTeamMemberSubject） | 学员-科目多对多 | `@@unique(member_id, subject_id)`；业务规则：总数≤3、技术≤2、文化≤1、学段匹配 |
| `event_instructors`（EventInstructor） | 教官：同单位内可被多名学员复用 | `@@unique(team_id, id_number_hash)`；`(team_id)` |
| `event_attachments`（EventAttachment） | 附件（承诺书/保险单/汇总表）：本地存储 `uploads/event-attachments/<sha256>.<ext>`，容器卷挂载 `./data/uploads` | `(team_id, type)`；单文件≤10MB、单位总量≤30MB |
| `event_audit_logs`（EventAuditLog） | 全操作审计：14 种动作（TEAM_CREATED / MEMBER_UPDATED / STATUS_CHANGED / TEAM_ID_RESET 等），diff 存 JSON | `(team_id, created_at)`、`(action, created_at)` |

#### 身份证 PII 加密方案

- **算法**：AES-256-GCM，密钥来自环境变量 `EVENT_REGISTRATION_ENCRYPTION_KEY`（`openssl rand -base64 32` 生成，base64 解码后必须 32 字节）
- **密文格式**：`<iv>:<authTag>:<ciphertext>` 三段 base64；12 字节随机 IV，相同明文每次密文不同
- **去重指纹**：`id_number_hash = HMAC-SHA256(id_number, key)` 确定性哈希，建 `UNIQUE(team_id, id_number_hash)` 索引 — 因为随机 IV 导致密文不确定，唯一索引必须建在指纹上而非密文上；写入路径另有 `SELECT ... FOR UPDATE` 行锁防并发竞态
- **展示脱敏**：前台列表只回 `110101********1234`（前 6 后 4）；后台（requireAdmin）返回完整号码
- 明文永不写日志、永不回传前台

#### 6 位参赛单位 ID（team_code）

- 全平台唯一（90 万空间），颁发走"生成候选 → 依赖 UNIQUE 索引兜底 → 冲突重试最多 10 次 → 仍失败 503"
- 三重防护：Nginx 限速（10r/m per IP）+ Express 内存限频（创建 5/h、重置 3/h、整体 200/15min）+ Redis 滑动窗口（1 分钟内 ≥5 个不同 IP 访问同一 code → 锁 30 分钟，返回 423）
- 乐观锁：所有写操作携带 `lastSeenVersion`，不一致返回 409 + 当前版本

#### 迁移与种子

```bash
# 全新环境：一条命令建齐所有表（含赛事模块）
cd backend && npx prisma migrate deploy

# 开发环境迭代 schema
cd backend && npx prisma migrate dev --name <变更名>

# 种子：创建示例 OPEN 赛事（2026 锦标赛 + 12 组别 + 12 科目）
SEED_EVENT_REGISTRATION=true npm run seed
```

迁移文件（`backend/prisma/migrations/`）：

| 目录 | 内容 |
|---|---|
| `0_init/` | 基线迁移：从既有生产库导出的全量结构（baselining，详见下） |
| `20260916004959_add_event_registration_module/` | 赛事报名模块 9 张表 + 7 个枚举 |
| `20260916012000_add_id_number_hash/` | 身份证 HMAC 指纹列 + 同单位唯一索引 |

> **迁移历史说明**：仓库原有两个增量迁移（20260723_*）依赖从未落库的基线 schema，在全新数据库上无法重放。已按 Prisma 官方 baselining 流程改为 `0_init` 全量基线 + 增量迁移，`migrate deploy` 现可在全新环境一次跑通。

### SQL 资源（`SQL/`）

> 当前 Docker 数据库镜像为 **`postgres:18-alpine`**。`SQL/` 下的脚本来源为 PostgreSQL dump，可由 PostgreSQL 18 的 `psql -v ON_ERROR_STOP=1` 正常导入。

| 文件 | 用途 |
|------|------|
| `backend/prisma/schema.prisma` | **Prisma 主模型定义（权威来源）** |
| `SQL/database_schema.sql` | 精简考试核心表结构（含中文注释） |
| `SQL/database_backup.sql` | 完整结构 + 数据备份 |
| `SQL/add_exam_content_tables.sql` | 考试内容管理扩展表（可重复执行） |
| `SQL/asfc_exam.sql` | ASFC 考试题库与数据 |
| `SQL/README.md` | SQL 文件使用说明 |

从 SQL 备份恢复（全新环境）：

```bash
docker compose exec -T db psql -U postgres -d aerospace -v ON_ERROR_STOP=1 < SQL/database_backup.sql
```

---

## 📡 API 文档

### 基础信息

- **Base URL**：`http://localhost:4000/api/v1`
- **Swagger 文档**：`http://localhost:4000/api-docs`（路由配置见 [`backend/src/config/swagger.ts`](backend/src/config/swagger.ts)）
- **认证方式**：JWT Bearer Token（Access 15min + Refresh 7d）
- **响应格式**：JSON，统一结构 `{ success, data, error, message, meta }`
- **请求追踪**：每次请求自动生成 `X-Request-ID`，响应头回传

### 健康检查与探针

| 端点 | 用途 | 状态码 |
|------|------|--------|
| `GET /health` | 综合健康（DB + Redis 状态），含 `uptime` | 200 健康 / 503 降级 |
| `GET /ready` | Kubernetes Readiness（仅 DB + Redis） | 200 / 503 |
| `GET /live` | Kubernetes Liveness（进程存活） | 200 |

### 路由分组（19 组）

> 路由挂载见 [`backend/src/routes/index.ts`](backend/src/routes/index.ts)。

| 模块 | 路由前缀 | 主要能力 |
|------|----------|----------|
| 🔐 认证 | `/auth` | 注册 / 登录 / 登出 / 验证码 / 刷新令牌 / 用户资料 |
| 👨‍🎓 学员 | `/students` | 学员档案 CRUD、课程表、考勤、培训记录、成绩 |
| 📚 课程 | `/courses` | 课程列表、详情、管理员增删改 |
| 📝 考试 | `/exams` | ASFC 开始 / 提交、考试元信息、记录、结果 |
| 🛒 产品 | `/products` | 周边产品列表、详情 |
| 🛍️ 购物车 | `/cart` | 购物车增删改查 |
| 📦 订单 | `/orders` | 创建、列表、详情（含支付回调） |
| 🏆 奖项 | `/awards` | 荣誉证书与奖项 |
| 🔔 通知 | `/notifications` | 列表、未读计数、标记已读 |
| 📰 新闻 | `/news` | 新闻资讯 |
| 🎉 活动 | `/activities` | 活动信息与报名 |
| 🤝 合作 | `/partners` | 合作伙伴 |
| 🔬 科普 | `/science` | 航空科普内容与挑战 |
| 🏅 赛事 | `/competitions` | 航模竞赛与报名 |
| 🔍 搜索 | `/search` | 全局搜索 |
| 💬 支持 | `/support` | 帮助 / 联系 |
| 👨‍💼 管理后台 | `/admin` | 学员 / 题库 / 考试 / 订单 / 活动 / 新闻 / 产品等管理 |
| 🎓 学员考试 | `/exam-student` | 学号登录、模拟刷题、正式考试、错题本、排行榜与考试审计 |
| 🖼️ 文件上传 | `/upload` | 学员头像本地上传（管理员鉴权，jpg/png/gif/webp/bmp/svg，≤5MB） |

### 常用端点示例

```http
# 认证
POST   /auth/register           # 用户注册（手机号 + 验证码 + 密码）
POST   /auth/login              # 用户登录（手机号/邮箱 + 密码）
POST   /auth/refresh-token      # 刷新令牌
GET    /auth/profile            # 获取当前用户信息

# 考试（ASFC）
POST   /exams/asfc/start        # 开始 ASFC 考试（姓名 + 抽题）
POST   /exams/asfc/submit       # 提交考试答案
GET    /exams/asfc/meta         # 考试元信息
GET    /exams/attempts/:id      # 考试记录
GET    /exams/results/:id       # 考试结果明细

# 学员
GET    /students                # 学员列表
POST   /students                # 创建学员
GET    /students/:id/grades     # 学员成绩
GET    /students/:id/training   # 培训记录

# 管理后台（需 ADMIN 角色）
GET    /admin/students          # 学员管理
POST   /admin/students          # 录入学员（studentNo/学生 ID 必填且唯一）
POST   /admin/students/batch-import # 按模板批量导入学员（最多 500 条）
GET    /admin/exam-questions    # 题库管理
GET    /admin/orders            # 订单管理

# 学员考试（学员 JWT）
POST   /exam-student/auth/login # 学生 ID + 固定密码 ab123456 登录
GET    /exam-student/me         # 学员与学习统计
POST   /exam-student/practice/start
POST   /exam-student/practice/submit
GET    /exam-student/exams
POST   /exam-student/exams/:id/start
POST   /exam-student/exams/attempts/:id/submit
```

### 错误响应统一格式

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "status": 400
  }
}
```

---

## 📱 PWA 支持

平台已完全支持 PWA（渐进式 Web 应用），可像原生应用一样安装并离线使用。详细测试报告见 [`frontend/PWA-TEST-REPORT.md`](frontend/PWA-TEST-REPORT.md)。

#### 已启用

- ✅ 可安装为独立应用（`display: 'standalone'`）
- ✅ Service Worker 缓存核心资源、自动更新（`registerType: 'autoUpdate'`）
- ✅ 多尺寸图标（192 / 512 / maskable / 180）+ 启动画面
- ✅ 移动端竖屏优化（`orientation: 'portrait'`）
- ✅ 中文/英文双语 manifest

#### 缓存策略（[`frontend/vite.config.ts`](frontend/vite.config.ts)）

| 资源类型 | 策略 | 最大条目 | 过期 | 说明 |
|---------|------|---------|------|------|
| 图片（`*.png\|jpg\|svg\|gif\|webp`） | CacheFirst | 200 | 30 天 | 优先缓存 |
| API（`https://api.*`） | NetworkFirst | 100 | 7 天 | 网络优先（10s 超时），失败回退缓存 |
| JS / CSS | StaleWhileRevalidate | 200 | 7 天 | 后台静默更新 |
| 预缓存 | Workbox | — | — | `**/*.{js,css,html,ico,png,svg,woff2,woff,ttf,eot}` 最大 10 MB |

#### 安装方法

- **桌面 Chrome / Edge**：访问站点 → 地址栏安装图标（⊕）→ 安装
- **iOS Safari**：分享（⬆️）→ 添加到主屏幕
- **Android Chrome**：菜单（⋮）→ 安装应用 / 添加到主屏幕

#### PWA 验证

```bash
cd frontend
npm run build
node scripts/testPWA.cjs        # 自动化校验
# 或手动：浏览器 DevTools → Application → Service Workers
```

---

## ⚡ 性能优化

### 后端

1. **数据库**
   - 关键表添加复合索引，查询性能提升 40–60%
   - Prisma 连接池（`connection_limit=10`，`pool_timeout=20`）优化连接复用
   - 优化 N+1 查询（`select` 投影、按需 `include`）
2. **缓存**
   - Redis 缓存热点数据（学员信息、考试配置）
   - API 响应缓存、题库预选择缓存（`exam:random_questions`，TTL 5 分钟）
3. **考试抽题**
   - 移除低效的 `ORDER BY RANDOM()`
   - 采用 Fisher-Yates 洗牌实现 O(n) 随机抽题
4. **优雅停机**：SIGTERM / SIGINT 优雅关闭（10s 强制超时兜底）

### 前端

1. **渲染**：`React.memo` / `useCallback` / `useMemo` 减少不必要重渲染
2. **分包**：**全部 33 个路由页面**使用 `React.lazy` + `Suspense` 代码分割
3. **资源**：图片懒加载、`OptimizedImage` 组件、关键资源预加载
4. **HTTP**：Axios 自动 401 刷新令牌队列（防并发刷新风暴），指数退避重试

### 关键指标

| 指标 | 优化前 | 优化后 | 变化 |
|------|--------|--------|------|
| 数据库查询 | 100% | 40–60% | ⬇️ 40–60% |
| API 响应时间 | 100% | 50–70% | ⬇️ 30–50% |
| 随机题目查询 | O(n log n) | O(n) | ⬇️ 80%+ |
| PWA 二次加载 | 100% (网络) | ~12% (缓存命中) | ⬇️ ~88% |

---

## 🔒 安全特性

- 🔐 **JWT 双令牌**（Access + Refresh），会话信息存于 Redis
- 🔑 **密码安全**：Bcrypt 哈希、登录支持手机号 / 邮箱双因子
- 🛡️ **HTTP 安全**：Helmet 安全头、CORS 白名单（生产环境严格，逗号分隔多域名）
- ✅ **参数校验**：Zod 请求/响应 schema、Prisma 参数化查询（防 SQL 注入）
- ✅ **文件上传**：文件类型校验、防 CSRF
- 🚦 **速率限制**：4 档预设（auth=5/15min、general=100/min、api=60/min、strict=10/min）
- 🛂 **RBAC**：`requireAuth` + `requireAdmin` + `studentOwnership` 三层权限中间件
- 🔒 **越权防护**：学员/订单/支付接口均做归属校验；学员敏感信息默认仅管理员可见，匿名访问不返回任何档案
- 🔧 **环境隔离**：`getEnvVar` 在生产环境禁止 SECRET/PASSWORD/TOKEN 使用默认值；默认管理员通过 `DEFAULT_ADMIN_PHONE` / `DEFAULT_ADMIN_PASSWORD` 配置；学员考试令牌与管理员令牌使用独立密钥

---

## 🚀 快速开始

### 方式一：Docker（推荐 ✅）

#### 前置要求

- Docker 20+ 与 Docker Compose v2
- Git

#### 步骤

```bash
# 1. 克隆仓库
git clone https://github.com/LisaPullman/qifei.git
cd qifei

# 2. 配置环境变量
cp .env.example .env
#   编辑 .env，至少修改：
#     POSTGRES_PASSWORD / REDIS_PASSWORD
#     JWT_SECRET / JWT_REFRESH_SECRET（强随机字符串）
#     DEFAULT_ADMIN_PASSWORD（首次启动自动创建管理员）

# 3. 构建前端静态文件（frontend/Dockerfile.simple 会将 dist 打包进 Nginx）
cd frontend && npm ci && npm run build && cd ..

# 3.1（可选）构建「上帝之眼」GEV 静态产物（Node 24.14+/26，Docker 内构建，约 30MB）
#     未构建时 /geye/ 不可用，主站其余功能不受影响
docker build -f gods-eye-view/Dockerfile.build -t godeye:builder-full --target builder gods-eye-view
docker create --name godeye-extract godeye:builder-full sleep 1
docker cp godeye-extract:/build/dist ./gods-eye-view/dist && docker rm godeye-extract
#     ⚠️ GEV 产物以 bind mount 挂进 frontend 容器：若采用「删目录重建」方式更新 dist，
#     需 `docker restart aerospace-frontend` 重新解析挂载（inode 变化），否则 /geye/ 403
#
# 3.2（推荐）天地图底图 — 国内稳定的卫星影像 + 中文路名注记
#     key 申请：https://cloudcenter.tianditu.gov.cn（免费，「创建新应用」→ 应用类型选「浏览器端」；
#     旧教程的 console.tianditu.gov.cn 域名已废弃）
#     带 key 重建（无 key 时回退 Esri Satellite，行为不变）：
# docker build --build-arg TIANDITU_TOKEN=你的32位key \
#   -f gods-eye-view/Dockerfile.build -t godeye:builder-full --target builder gods-eye-view
#     然后重复上面的 extract 步骤即可，启动底图自动变为天地图卫星+街道标注
#     ⚠️ 域名白名单（天地图控制台 → 我的应用 → 设置）：当前配置
#     jsqfhk.com,www.jsqfhk.com,127.0.0.1 — 生产域名 ✓；
#     本地看天地图效果请访问 http://127.0.0.1:8080/geye/（localhost 不在白名单，
#     会自动降级 Esri——瓦片失败自动回退是预期保护行为，threshold=4）

# 4. 启动数据库并初始化 schema
docker compose up -d db redis
docker compose run --rm backend npx prisma migrate deploy

# 首次部署且仓库暂无迁移文件时，可改用：
# docker compose run --rm backend npx prisma db push --skip-generate

# 5. 启动全部核心服务（db / redis / backend / frontend）
docker compose up -d --build

# 6. 访问
#   前端:       http://localhost:8080
#   后端 API:   http://localhost:4000/api/v1
#   API 文档:   http://localhost:4000/api-docs
#   管理后台:   http://localhost:8080/admin-login（含「赛事报名」子菜单：赛事配置/参赛单位/审计日志）
#   赛事报名:   http://localhost:8080/competitions（「赛事报名」tab 顶部 CTA 横幅）
#                领队三页：/event-registration/create · /login · /edit/:code（6 位参赛单位 ID）
#   考试中心:   http://localhost:8080/exam-center/login
#     管理员账号由 DEFAULT_ADMIN_PHONE / DEFAULT_ADMIN_PASSWORD 初始化
#     学员账号由管理员录入：学生 ID / 固定密码 ab123456

# 7.（可选）赛事报名模块示例数据：创建 OPEN 赛事 + 12 组别 + 12 科目
docker compose exec -e SEED_EVENT_REGISTRATION=true backend npx ts-node-dev --transpile-only prisma/seed.ts
```

> **本机端口冲突说明**：若宿主机已运行本地 PostgreSQL / Redis（如 Homebrew），`.env` 中把 `POSTGRES_PORT` / `REDIS_PORT` 改为 5433 / 6380 等空闲端口即可；容器内部网络（backend ↔ db/redis）不受影响。本仓库当前 `.env` 即采用 5433/6380。

> 如需启用 Nginx 反向代理（80/443/3000 端口），附加 `--profile with-nginx`：
> ```bash
> docker compose --profile with-nginx up -d
> ```

#### 关键环境变量（见 [`.env.example`](.env.example)）

```env
# 数据库
POSTGRES_PASSWORD=your_secure_password
POSTGRES_PORT=5432

# Redis
REDIS_PASSWORD=your_redis_password
REDIS_PORT=6379

# 后端
BACKEND_PORT=4000
JWT_SECRET=your_jwt_secret_key           # ⚠️ 强随机
JWT_REFRESH_SECRET=your_refresh_token    # ⚠️ 强随机
EXAM_STUDENT_JWT_SECRET=your_student_jwt_secret
EXAM_STUDENT_JWT_REFRESH_SECRET=your_student_refresh_secret
TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
NODE_ENV=production
CORS_ORIGIN=http://localhost:8080

# 默认管理员凭证（⚠️ 生产环境务必修改）
DEFAULT_ADMIN_PHONE=admin
DEFAULT_ADMIN_PASSWORD=your_admin_password

# 赛事报名模块（⚠️ 生产环境必须设置，openssl rand -base64 32）
EVENT_REGISTRATION_ENCRYPTION_KEY=
SEED_EVENT_REGISTRATION=false

# 前端
FRONTEND_PORT=8080
VITE_API_BASE_URL=/api/v1

# Nginx
NGINX_PORT=80
NGINX_SSL_PORT=443

# 支付（可选）
WECHAT_PAY_APP_ID=
WECHAT_PAY_MCH_ID=
WECHAT_PAY_KEY=
ALIPAY_APP_ID=
ALIPAY_PUBLIC_KEY=
ALIPAY_PRIVATE_KEY=
```

### 方式二：本地开发

> 包管理器以 **npm** 为准（根目录与 `backend/` 使用 `package-lock.json`，与 `CLAUDE.md` 一致）。`frontend/` 同时保留了 `pnpm-lock.yaml`，使用 pnpm 亦可。

#### 后端

```bash
cd backend
npm install
cp .env.example .env            # 配置 DATABASE_URL / JWT_* / REDIS_URL 等
npx prisma migrate dev
npx prisma generate
npm run seed                     # 可选：填充测试数据
npm run dev                      # http://localhost:4000
```

#### 前端

```bash
cd frontend
npm install
npm run dev                      # http://localhost:3000（由 vite.config.ts 配置）
```

### 初始化航空知识题库（本地验收）

题库导入脚本会读取 DOCX 中的题目、答案、解析和图片。首次初始化或明确要以新题库覆盖旧数据时，可执行：

```bash
cd backend
DATABASE_URL='postgresql://postgres:postgres@localhost:5432/aerospace?schema=public' \
  npm run import:question-bank -- \
  '../docs/按等级内容分类的航空知识题库V1.3有答疑184.docx' --replace
```

`--replace` 会删除题库相关历史数据（含考试结果、尝试、错题与审计记录）后再导入。解析图片写入 `backend/uploads/exam-questions/v1.3/`；Docker 以 `./data/uploads:/app/uploads` 持久化该目录。详细说明见 [考试题库管理后台.md](考试题库管理后台.md)。

---

## 👨‍💻 开发指南

### 代码规范

```bash
# 后端（ESLint + Prettier）
cd backend && npm run lint && npm run format

# 前端（ESLint）
cd frontend && npm run lint
```

### 数据库操作

```bash
cd backend
npx prisma migrate dev --name <migration_name>   # 创建迁移
npx prisma generate                              # 生成 Prisma Client
npx prisma studio                                # 可视化查看数据
npm run seed                                     # 填充测试数据
npm test                                         # 运行 database.test.ts
```

### 关键中间件一览

| 中间件 | 用途 |
|--------|------|
| `requireAuth` | JWT 校验，解析 `req.user` |
| `requireAdmin` | 仅 ADMIN 角色可访问 |
| `studentOwnership` | 学员只能访问自己的数据 |
| `validate(schema)` | Zod 入参校验 |
| `rateLimit({...})` | 4 档预设限流（`authRateLimit` / `generalRateLimit` / `apiRateLimit` / `strictRateLimit`） |
| `cache` | Redis 响应缓存 |
| `requestLogger` | Winston 请求日志 |
| `errorHandler` | 全局错误处理 |

### 构建生产版本

```bash
cd frontend && npm run build
cd backend  && npm run build
```

---

## 🚢 部署指南

> 详细的部署记录见仓库内的 [`deploy.md`](deploy.md)。

### 生产环境要点

- **服务器**：推荐 4GB+ 内存、2 核 CPU，Ubuntu 20.04+ / CentOS 7+
- **域名 + SSL**：推荐 Let's Encrypt（`certbot --nginx -d yourdomain.com`）
- **首次启动**：`backend/src/services/adminBootstrap.ts` 自动根据 `DEFAULT_ADMIN_*` 创建管理员账号
- **部署脚本**：仓库根目录 `scripts/` 提供一键运维脚本
  - `check-server.sh` — 检查服务器 Docker / Compose / Git 状态
  - `upload-files.sh` — 打包并上传项目到部署目录（自动排除 `node_modules` / `.git` / `dist`）
  - `start-services.sh` — 在服务器上拉起并构建容器

### 使用 Docker Compose 部署

```bash
git clone https://github.com/LisaPullman/qifei.git
cd qifei
cp .env.example .env && vim .env      # 修改生产配置

docker compose --profile with-nginx up -d --build
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx prisma generate
docker compose ps
```

### 配置 SSL（HTTPS）

```bash
sudo apt update && sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
sudo certbot renew --dry-run          # 验证自动续期
```

### 日志与运维

```bash
docker compose logs -f backend         # 查看后端日志
docker compose logs -f frontend
docker compose logs -f nginx

# 健康检查
curl http://localhost:4000/health     # 综合健康（含 DB / Redis 状态）
curl http://localhost:4000/ready      # Readiness probe
curl http://localhost:4000/live       # Liveness probe
```

### 扩展示例：多实例 + 资源限制

```yaml
# docker-compose.override.yml
services:
  backend:
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '2'
          memory: 2G
```

---

## 📁 项目结构

```
qifei/
├── backend/                       # 后端服务（Express 5 + TS 5.9 + Prisma 5）
│   ├── src/
│   │   ├── config/               # env / prisma / redis / swagger
│   │   ├── middlewares/          # auth / cache / rateLimit / validate
│   │   │                         #   requireAdmin / role / errorHandler
│   │   │                         #   requestLogger / studentOwnership
│   │   ├── routes/
│   │   │   ├── index.ts          # 路由聚合（含 exam-student 学员考试分组）
│   │   │   └── v1/               # auth students courses exams orders products cart
│   │   │                         #   awards notifications news activities partners
│   │   │                         #   science competitions search support admin
│   │   ├── services/             # authService / orderService / paymentService
│   │   │                         #   searchService / adminBootstrap
│   │   ├── validators/           # Zod 校验 schema（auth/exam/product/student）
│   │   ├── utils/                # jwt / password / errors / response / logger
│   │   │                         #   asyncHandler / crudHandler / date / pagination
│   │   │                         #   imageUpload / paymentWebhook / phone / sanitize
│   │   ├── types/                # express 类型扩展
│   │   ├── scripts/  tests/      # database.test.ts
│   │   ├── app.ts                # Express 应用与中间件装配（含健康检查）
│   │   └── index.ts              # 启动入口（ensureDefaultAdmin → startServer）
│   ├── prisma/
│   │   ├── schema.prisma         # 数据库模型（权威来源）
│   │   └── seed.ts               # 种子数据
│   ├── Dockerfile  package.json  tsconfig.json  eslint.config.js
│
├── frontend/                      # 前端应用（React 19 + Vite 7 + PWA）
│   ├── src/
│   │   ├── pages/                # 33 个页面（Home / Courses / OnlineExams /
│   │   │                         #   Shop / Admin / Students / Science /
│   │   │                         #   Competitions / Activities / Awards /
│   │   │                         #   Partners / Careers / Games / Help / Contact /
│   │   │                         #   Search / Qifeibao / LearningCenter ...）
│   │   ├── components/           # 可复用组件（Header / Footer / Hero / OpeningMusic / Quiz
│   │   │                         #   Interface / OptimizedImage / ErrorBoundary
│   │   │                         #   PageTransition / VideoPlayer 等 30+）
│   │   ├── services/             # api.ts（Axios + 401 自动刷新 + 重试）
│   │   │                         #   queryClient.ts（React Query）
│   │   ├── store/                # Redux Toolkit + slices/authSlice.ts
│   │   ├── hooks/                # useAuth / useApi / useForm / useDebounce / useStore
│   │   ├── contexts/             # LanguageContext.tsx（i18n）
│   │   ├── utils/                # a11y / date / format / logger / performance
│   │   ├── data/                 # aircraftData.ts（飞行器静态数据）
│   │   ├── assets/               # logo / aircraft / qifei-fengcai
│   │   ├── styles/               # global.css
│   │   ├── App.tsx  main.tsx  registerSW.ts
│   ├── public/                   # LOGO / PWA 图标 / robots.txt / sitemap.xml
│   │                             #   / pic、/music、/videos（品牌与首页媒体）
│   ├── scripts/                  # generateIcons.cjs / testPWA.cjs /
│   │                             #   pwaTestReport.cjs / pwaManualTest.html
│   ├── vite.config.ts            # Vite + VitePWA 配置
│   ├── tailwind.config.js  postcss.config.js  eslint.config.js
│   ├── nginx.conf                # 前端容器内置 Nginx 配置
│   ├── PWA-TEST-REPORT.md        # PWA 测试报告
│   ├── index.html  package.json  tsconfig*.json
│
├── nginx/                         # 反向代理配置（可选 with-nginx profile）
├── airE/                          # 航空英语子应用（git submodule → LisaPullman/airE，
│                                 #   /aire/ 子路径，端口 3000，独立 compose 栈）
├── windtunnel-j35/                # 歼-35 3D 数字风洞（dist 复制进 frontend/public/windtunnel/，
│                                 #   由 frontend 容器托管 /windtunnel/）
├── gods-eye-view/                 # 上帝之眼 GEV（git submodule → bilawalsidhu/gods-eye-view，
│                                 #   Cesium 3D 实时地球；Dockerfile.build 产出纯静态 dist，
│                                 #   frontend 容器卷挂载托管 /geye/，启动视角苏州）
├── SQL/                           # 数据库 SQL（schema / backup / 扩展表 /
│                                 #   asfc 题库，含 README）
├── docs/                          # 业务文档（ASFC 试卷、题库、教练员履历 .docx）
├── pic/                           # 品牌素材（LOGO、吉祥物菲菲 / 奇奇）
├── scripts/                       # 运维脚本（check-server / upload-files /
│                                 #   start-services）
│
├── docker-compose.yml            # 服务编排（db / redis / backend / frontend / nginx）
├── .env.example                  # 环境变量示例
├── CLAUDE.md  AGENTS.md          # AI 助手协作说明
├── deploy.md                     # 部署文档
└── README.md                     # 项目文档（本文件）
```

---

## 🤝 贡献指南

1. Fork 本仓库
2. 新建特性分支：`git checkout -b feature/AmazingFeature`
3. 提交更改：`git commit -m 'feat: ...'`
4. 推送：`git push origin feature/AmazingFeature`
5. 发起 Pull Request

### 开发规范

- 遵循 ESLint / Prettier 代码风格
- 编写清晰的 commit message（见下）
- 为新功能补充测试并更新相关文档
- 涉及数据库变更：先写 Prisma migration，再更新 `SQL/` 备份脚本

### Commit Message 规范

```
feat:     新功能
fix:      修复 bug
docs:     文档更新
style:    代码格式调整
refactor: 重构代码
perf:     性能优化
test:     测试相关
chore:    构建 / 工具链相关
```

---

## 📝 更新日志

### 2026-09-19 — 军航互动接入「上帝之眼」（God's Eye View）

- **子模块**：`gods-eye-view/`（GEV，Cesium 1.124 实时 3D 地球态势控制台）以 git submodule 接入（上游 `bilawalsidhu/gods-eye-view`，锁定 commit）。
- **构建**：新增 `gods-eye-view/Dockerfile.build`（`node:24.14-alpine` 构建专用镜像，满足 GEV engines 要求，跳过 puppeteer Chromium 下载）；`build/vite.js` 支持 `GEV_BASE_PATH` 环境变量，默认按 `/geye/` 子路径构建。
- **踩坑修复**：vite-plugin-cesium 会把引擎拷到 `dist/<base>cesium`（双层嵌套），与 HTML 引用的 `/geye/cesium/` 不一致 —— 构建后自动拍平为 `dist/cesium`。
- **托管方式**：`docker-compose.yml` frontend 容器卷挂载 `./gods-eye-view/dist → /usr/share/nginx/html/geye`（约 30MB 纯静态，不烤进镜像；GEV 更新只需重建 dist + 重启 frontend，无需重建镜像）。容器 nginx 既有 `try_files $uri $uri/` 直接支持目录型 URL。
- **军航互动页（`/games`）**：新增「上帝之眼」卡片（新标签打开 `/geye/`）；移除「军机连连看」「战机模拟射击」两个无内容占位模块，保留风洞测试 + 上帝之眼双卡布局。
- **苏州视角**：GEV 启动飞行动画由 Austin 改为苏州（金鸡湖东方之门），LOCATION 城市列表新增苏州（东方之门 / 金鸡湖 / 拙政园 / 虎丘塔 / 苏南硕放国际机场 5 个 POI）。
- **天地图底图（已激活，2026-09-19）**：排查「放大后无街道」发现两层原因——①GEV 街道显示依赖 dev server 的 `/api/overpass` 路网代理（静态部署不存在，任何城市都无路网）；②大陆访问 Esri/OSM 瓦片源不稳导致 Cesium 停止细化。已接入天地图 stack（`img_w` 卫星 + `cia_w` 中文路名注记双层），**现为默认启动底图**；key 为浏览器端类型，域名白名单 `jsqfhk.com,www.jsqfhk.com,127.0.0.1`（本地验证用 `http://127.0.0.1:8080/geye/`）。启动视角为金鸡湖东岸 900m 正视东方之门；瓦片失败自动回退 Esri（threshold=4 抗网络抖动）；语音别名与工具枚举同步注册，128 项相关单测零回归。
- **本地调试 SW 坑**：127.0.0.1 源若曾注册过旧版主站 PWA Service Worker（风洞修复前版本），会劫持 `/geye/` 导航渲染 React 404——DevTools → Application → Service Workers → Unregister 或控制台 `navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister()))` 后刷新即恢复。
- **本地验证**：`/geye/`、Cesium 引擎、Esri 影像瓦片全链路 200；唯一 404 为 GEV dev provider 端点 `/api/realtime/debug-log`（静态部署预期内，HUD 优雅降级）。
- **生产部署待办**（见 `gods-eye-view/godeye.md` §11）：rsync dist 至服务器 `/var/www/geye/`、宿主 nginx 加 `/geye/` location 与缓存策略、按合规要求关闭 military/installations 图层、可选配置 Cesium ion token；fork 到自有 GitHub 后 `git submodule set-url` 切换。

### 2026-07-25 — 学生 ID、固定考试密码与批量导入

- 管理员新增或编辑学员时，学生 ID 改为必填且全局唯一；学员使用该 ID 登录考试系统。
- 学员考试密码统一固定为 `ab123456`，后端不再读取或校验档案中的可变密码，并移除管理端重置密码入口。
- 学员管理新增 `.xlsx` 批量导入：提供“学生导入/填写说明”双工作表模板，支持最多 500 条、重复 ID 校验、合法记录部分写入及逐行错误反馈。
- 修复 Excel 日期在不同时区解析时可能回退一天的问题，导入日期统一按 UTC 年/月/日处理。
- Docker 后端基础镜像升级为 Node.js 22 Alpine，并补齐令牌有效期与默认管理员环境变量的 Compose 传递。
- 本地 Docker 端到端验证：数据库与 Redis 健康；管理员成功导入 1 名学员；该学员以固定密码登录并完成正式考试，成绩 10/10；复测学员、试卷、题目、分类与作答数据随后全部清理。

### 2026-07-23 — 安全加固、可靠性修复与学员端完善（代码优化轮）

本轮围绕「考试学员」核心链路做了一次代码审计与加固，并在 Docker 环境中验证通过。

**后端（`backend/`）**

- **鉴权与越权**
  - `POST /api/v1/students` 系列接口修复 `parentId`/`parent` 与 schema 实际字段（`userId`/`user`）不匹配导致运行时崩溃的问题；匿名访问不再被当作管理员，学员敏感信息（身份证、监护人、家庭住址等）默认不对外暴露，仅管理员可见完整档案，普通用户仅可见自己名下学员。
  - 支付相关接口 `createPayment` / `getPaymentStatus` 增加订单归属校验，防止跨用户越权支付或查询他人订单状态。
  - 学员考试令牌使用独立密钥，不再回落到管理员 `JWT_SECRET`，避免两类令牌互通。
- **注册与短信验证码**：`registerUser` 修复写入非法枚举值 `USER`（应为 `PARENT`）导致注册必失败的 bug；同时真正校验短信验证码，防止用未持有的手机号注册。
- **考试判分与防作弊**
  - 超时交卷统一记为 `TIMED_OUT` 且 `passed=false`，避免「超时但全对→通过」的不一致；已结束（含超时）的试卷再次提交返回 409，防止重复判分。
  - 开考次数校验（`maxAttempts`）与建卷合并进同一事务，避免并发开考绕过次数限制。
  - 排行榜缓存失效修复（原失效键与缓存键不匹配，导致成绩更新后 5 分钟内仍是旧榜）；移除无效的 `groupBy` 死查询；考试题目「分类数」改为按本场抽到的题目统计。
- **健壮性**：`GET /exam-student/me` 在学员被删除时返回 404 而非 500；`errorHandler` 不再把真实异常吞成 `200 []`，便于排查；`validate` 中间件支持校验 `params/query`；学员考试 `category_id` 等必填字段补齐；上传静态目录对 SVG 强制下载并加 `nosniff`，降低存储型 XSS 风险；移除 Prisma 5 已弃用的 `$use` 中间件。
- **学员端令牌刷新接口**：修复 `jwt.sign` 同时携带旧 `exp` 与 `expiresIn` 导致刷新必 401 的潜在 bug（此前前端从未调用，问题被掩盖）。

**前端（`frontend/`，学员答题区）**

- 新增学员令牌**自动刷新拦截器**（并发刷新去重），令牌过期不再静默掉线。
- 正式考试倒计时改为基于**服务端 `startedAt` 的墙钟时间**，修复后台标签页定时器被节流导致「切走暂停计时」的作弊路径；并将考试与作答**写入 sessionStorage**，刷新页面不再丢失答题。
- 模拟刷题 / 排行榜 / 考试列表补齐**加载与错误状态**，移除排行榜中残留的调试代码与硬编码题数。
- 学员答题区**隐藏官网全局导航与背景音乐**，并增加路由守卫（无令牌直接跳登录）；首页背景音乐在答题区不自动播放。

**数据与资源**

- 从原始 DOCX **非破坏性恢复** 12 张题目解析图片（`/uploads/exam-questions/v1.3/image1–12.png`），修复前端解析图片 404；未触碰题库与历史考试数据。

> 仍建议在生产环境跟进（已识别但本轮未改，避免引入更大改动）：公开 ASFC 考试（`/exams/asfc/*`）为按姓名的匿名公开考试，未做身份级次数限制；支付回调签名校验依赖原始请求体，需接入 raw-body 解析；`auth.logout` 的刷新令牌撤销列表与会话绑定。详见 [考试题库管理后台.md](考试题库管理后台.md)。

### 2026-07-23 — 考试题库与首页体验更新

- 新增考试中心统一登录页：管理员和学员从 `/exam-center/login` 分流进入对应系统。
- 新增学员答题区：模拟刷题、正式考试、错题本、排行榜和切屏审计。
- 导入《按等级内容分类的航空知识题库 V1.3 有答疑》：173 道可识别单选题、8 个分类与 12 张解析图片。
- Docker 数据库镜像统一为 `postgres:18-alpine`；前端容器 API 代理保留 `/api/v1` 前缀。
- 首页新增背景音乐悬浮控制器与本地宣传片播放；首页顶部精简通知、搜索、登录、注册入口。

### v1.0.0

#### 🎉 重大更新
- ✨ 完整的 PWA 支持，可安装为独立应用
- 🔒 安全增强：移除硬编码凭证，使用数据库用户 + `.env` 配置
- ⚡ 性能优化：数据库索引、Redis 缓存、Fisher-Yates 抽题
- 📱 移动端响应式优化
- 🏷️ 统一品牌显示名称为「**江苏起飞航空模拟飞行训练中心**」

#### 🆕 新增功能
- 学员管理系统、ASFC 在线考试、商城与订单
- 科普中心、赛事活动、奖项、合作伙伴
- 多语言支持（中 / 英）

#### 🔧 技术优化
- 前端渲染性能优化（React.memo / useCallback / 全部 33 个页面懒加载）
- 后端 API 性能提升（缓存 / 索引 / 优雅停机）
- Docker 容器化部署（含 Nginx 反向代理 profile）
- 健康检查 / Readiness / Liveness 三套探针
- Swagger 在线 API 文档

---

## 📄 许可证

本仓库当前为**私有项目**，未附带 `LICENSE` 文件。如需使用、二次开发或部署，请联系项目维护方获取授权。

---

## 🆘 支持

### 联系方式

- **机构**：江苏起飞航空模拟飞行训练中心
- **公司**：起飞航空航天科技有限公司
- **地址**：苏州工业园区星湖街 555 号
- **电话**：0512-67282037
- **邮箱**：foxbobby@qq.com
- **代码仓库**：https://github.com/LisaPullman/qifei

如遇技术问题，请在 GitHub Issues 中提交，或直接联系开发团队。

---

<div align="center">

**[⬆ 返回顶部](#-江苏起飞航空模拟飞行训练中心)**

Made with ❤️ by 江苏起飞航空模拟飞行训练中心

</div>
