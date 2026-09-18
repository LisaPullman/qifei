# 起飞航空模拟飞行训练中心 — 考试题库管理后台 规格说明书（Spec）

| 项目 | 内容 |
|------|------|
| 文档版本 | v1.0 |
| 起草日期 | 2026-07-22 |
| 适用范围 | 在现有 `qifei`（江苏起飞航空模拟飞行训练中心）全栈项目基础上，新增「学生登录答题 + 考试题库管理后台」模块 |
| 文档状态 | 需求已访谈定稿，可作为开发依据 |

---

## 1. 项目背景与目标

### 1.1 背景
现有 `qifei` 是一个面向航空 / 模拟飞行培训的 Web 平台，已具备：
- 学员档案（Student）
- 公开 ASFC 在线考试（基于姓名，非登录）
- 课程、商城、科普、赛事、活动等 17 个业务模块
- PWA、JWT 双令牌、RBAC、限流、Swagger 等基础设施

但**当前没有「学生登录后按模式答题 + 后台管理题库」的能力**——题库以公开 ASFC 形式服务，无法追溯学员个体表现，也无法支持错题本与排行榜。

### 1.2 目标
在现有项目基础上，**新增学生登录答题系统与配套的考试题库管理后台**，达成：

1. 学生使用「学号 + 密码」登录系统，分别进入「模拟刷题 / 考试答题 / 错题本刷题」三种模式
2. 历史错题自动进入错题本，**答对一次即从错题本移出**
3. 排行榜按答题正确率排序，展示**学号 + 姓名 + 照片**（含「考试总榜」与「本周考试榜」）
4. 管理员在后台完成：**录入学生 → 预生成学号 → 题库维护 → 考试配置 → 答题追溯 → 排行榜观察**
5. 数据库升级到 **PostgreSQL 18**（`postgres:18-alpine` 镜像），**整体打包 Docker + Nginx** 部署到**腾讯云 VPS**

### 1.3 非目标（明确不做）
- 多题型（多选 / 判断 / 填空）——本次仅支持**单选题**
- 多角色权限细分（超级管理员 / 题库员 / 裁判）——本次**单一 ADMIN**
- 忘记密码 / 修改密码 / 导出考试记录 —— 不在 MVP 范围
- 多层分类（科目树）—— MVP **暂不分类**
- 摄像头人脸识别 / 全屏锁定 —— 防作弊仅做「服务端 + 切屏 + 复制粘贴控制」

---

## 2. 用户与角色

### 2.1 角色清单

| 角色 | 标识 | 登录方式 | 权限 |
|------|------|----------|------|
| **学生** | `Student` 表记录（具有 `studentNo` 与 `passwordHash`） | 学号 + 密码 | 进入答题区、查看个人错题本与排行榜 |
| **管理员** | `User.role = ADMIN` | 手机号 + 密码（沿用现有） | 后台全量管理：学生录入、题库维护、考试配置、答题追溯、排行榜观察、照片公开开关 |

### 2.2 与现有用户体系的关系
- **不复用**现有 `User`（手机号登录）作为学生身份 —— 学生多为未成年，账号由机构管控
- 学生表 `Student` **扩展**字段：`studentNo`、`passwordHash`、`photoUrl`、`isPublicPhoto`
- 现有公开 ASFC 考试（姓名非登录）**继续保留**，与登录版并存

---

## 3. 核心业务流程

### 3.1 管理员预生成学号
1. 管理员在后台「学生管理 → 新增」录入姓名、出生日期、学校、年级、监护人等基础信息
2. 上传学生照片（系统自动压缩到 ≤ 200KB）
3. 系统**自动生成学号**（规则：`S` + 年份后两位 + 6 位顺序号，如 `S26000001`，唯一）
4. 系统**生成初始密码**（8 位随机字母数字，管理员可改）
5. 管理员导出或抄送「学号 + 初始密码」给学生
6. 学生首次登录后即可使用该学号

> **学号生成冲突防护**：数据库唯一索引；并发时使用 `SELECT … FOR UPDATE` 或在 `User.studentNo` 加 `@@unique` 触发 `P2002` 异常后重试。

### 3.2 学生登录
1. 学生访问 `/exam-student/login`，输入「学号 + 密码」
2. 后端校验 `Student.studentNo + passwordHash`（bcrypt）
3. 校验通过签发 **JWT 双令牌**（Access 15min + Refresh 7d），存 Redis
4. 跳转到 `/exam-student` 首页，呈现三种模式入口

> **风险控制**：5 次密码错误锁定 15 分钟（沿用现有 `authRateLimit`，针对 `/exam-student/auth/login`）。

### 3.3 模拟刷题
1. 学生选择「模拟刷题」→ 后端从 `ExamQuestion.isActive=true` 中**随机抽 N 题**（默认 N=20）
2. 题序与选项序均经 Fisher-Yates 洗牌，**每题即时反馈**（对错 + 正确答案 + 解析）
3. 学生可「上一题 / 下一题 / 标记 / 跳题」
4. **不限时**，不评分入库（仅记录对错用于错题本）
5. 答题结束显示本次正确数 / 用时 / 错题列表入口

### 3.4 考试答题
1. 学生选择「考试答题」→ 选择某个**已发布且在有效期内的 Exam**
2. 后端按 `Exam.totalQuestions` 随机抽题，**限时** `Exam.durationMinutes`，题序/选项乱序
3. 进入考试后**强制全屏**（CSS requestFullscreen，可被用户退出），启动客户端防作弊
4. 倒计时归零自动提交；学生也可主动提交
5. 提交后：
   - 服务端判分 → 写入 `ExamAttempt`（`status=COMPLETED`，`score`、`totalScore`、`passed`、`durationSeconds`）
   - 每题结果写入 `ExamResult`
   - 答错题**进入错题本**（见 3.5）
6. 成绩展示：通过 / 未通过 / 得分 / 用时 / 总题数

> **客户端防作弊**：检测 `visibilitychange`（切到后台）→ 上报 `suspicious_event` 并 toast 警告；考试页禁用 `contextmenu`、`copy`、`paste`、`cut`、文本选择（CSS `user-select:none`）。服务端不做强校验。

### 3.5 错题本刷题
1. 学生在考试或模拟刷题中答错的题 → 自动写入 `WrongQuestion(studentId, questionId, removedAt=null)`
2. 学生进入「错题本」→ 后端返回 `removedAt IS NULL` 的全部错题，按 `createdAt DESC`
3. 错题本刷题模式：**答对一题立即从错题本移出**（`removedAt = now()`）；答错则更新时间戳保留
4. 错题可按**题文关键词筛选**（MVP：简单 LIKE）

### 3.6 排行榜
1. 总榜：所有 `status=COMPLETED` 考试 `ExamAttempt` 的**累计正确率**（`SUM(isCorrect) / COUNT(*)`）按学生聚合，`ORDER BY accuracy DESC, total_count DESC`
2. 本周榜：上述聚合 + `submittedAt >= 本周一 00:00`
3. 每行展示：`Student.studentNo`、`Student.name`、（若 `isPublicPhoto=true`）`photoUrl`、正确率、考试次数、通过率
4. 取 Top 100；后台设置可调整（`LEADERBOARD_TOP_N`）
5. **排行榜缓存** 5 分钟（Redis），避免高峰聚合打 DB

---

## 4. 功能模块详细说明

### 4.1 学生侧（前端新增 `pages/ExamStudent/*`）

| 模块 | 路径 | 说明 |
|------|------|------|
| 学生登录 | `/exam-student/login` | 学号 + 密码表单，含错误次数提示 |
| 学生首页 | `/exam-student` | 三模式入口卡片 + 当前错题本数量 + 我的考试通过率 |
| 模拟刷题 | `/exam-student/practice` | 题卡、即时反馈、解析、上一题/下一题 |
| 考试答题 | `/exam-student/exam` | 考试列表 → 选考试 → 考试页（倒计时、防作弊、判分） |
| 错题本 | `/exam-student/wrong-questions` | 错题列表 + 关键词筛选 + 错题刷题模式 |
| 排行榜 | `/exam-student/leaderboard` | Tab 切换「总榜 / 本周榜」 |

### 4.2 管理后台（扩展现有 `/admin`，新增 4 个子页）

| 模块 | 路径 | 说明 |
|------|------|------|
| 学生管理 | `/admin/students` | 列表 + 新增/编辑/删除 + 学号生成 + 重置密码 + 照片上传 + 公开开关 |
| 题库管理 | `/admin/exam-questions` | 列表 + 新增/编辑/删除/批量导入（docx 上传 + mammoth 解析预览） |
| 考试配置 | `/admin/exams` | 列表 + 新增/编辑/发布/作废（题数/时长/及格线/最大次数/起止日期） |
| 答题追溯 | `/admin/attempts` | 列表 + 详情抽屉（每题题干/学生选项/正解/对错/用时） |

> **沿用** 现有 Admin 布局（Ant Design 6 + Tailwind），**不新建视觉风格**。

---

## 5. 数据模型（在现有 Prisma 上扩展）

### 5.1 现有模型保留
- `User`、`Student`、`ExamQuestion`、`Exam`、`ExamAttempt`、`ExamResult` —— **结构基本不变**
- 其中 `Student` 增加字段（见 5.3）

### 5.2 新增模型

```prisma
// 错题本
model WrongQuestion {
  id         Int       @id @default(autoincrement())
  studentId  Int       @map("student_id")
  questionId Int       @map("question_id")
  createdAt  DateTime  @default(now()) @map("created_at")
  removedAt  DateTime? @map("removed_at")

  student    Student      @relation(fields: [studentId], references: [id])
  question   ExamQuestion @relation(fields: [questionId], references: [id])

  @@unique([studentId, questionId, createdAt])  // 同题可多次进错题本
  @@index([studentId, removedAt])               // 查活跃错题
  @@index([createdAt])
  @@map("wrong_questions")
}

// 考试可疑事件（防作弊审计）
model ExamSuspiciousEvent {
  id         Int      @id @default(autoincrement())
  attemptId  Int      @map("attempt_id")
  studentId  Int      @map("student_id")
  eventType  String   @map("event_type")  // VISIBILITY_HIDDEN | COPY_BLOCKED | RIGHTCLICK | ...
  payload    Json?
  occurredAt DateTime @default(now()) @map("occurred_at")

  attempt    ExamAttempt @relation(fields: [attemptId], references: [id])
  student    Student     @relation(fields: [studentId], references: [id])

  @@index([attemptId])
  @@index([studentId, occurredAt])
  @@map("exam_suspicious_events")
}
```

### 5.3 扩展字段

**Student 表新增**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `studentNo` | `String? @unique` | 学号，登录 ID |
| `passwordHash` | `String? @map("password_hash")` | bcrypt 哈希 |
| `isPublicPhoto` | `Boolean @default(false) @map("is_public_photo")` | 排行榜是否公开照片（管理员统一开关） |
| `wrongQuestions` | `WrongQuestion[]` | 反向关系 |
| `suspiciousEvents` | `ExamSuspiciousEvent[]` | 反向关系 |

> `photoUrl` 字段**已存在**，不重复添加。

**ExamQuestion 表新增**（与防作弊共用，不影响主流程）：

| 字段 | 类型 | 说明 |
|------|------|------|
| `wrongQuestions` | `WrongQuestion[]` | 反向关系 |

**ExamAttempt 表新增**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `suspiciousEvents` | `ExamSuspiciousEvent[]` | 反向关系 |

### 5.4 关键索引

| 表 | 索引 | 用途 |
|----|------|------|
| `students` | `(student_no) UNIQUE` | 登录查 |
| `wrong_questions` | `(student_id, removed_at)` | 错题本列表 |
| `wrong_questions` | `(student_id, question_id, created_at)` UNIQUE | 防止同次重复入册 |
| `exam_suspicious_events` | `(attempt_id)`、`(student_id, occurred_at)` | 防作弊审计查询 |
| `exam_results` | 已存在 `(attempt_id, is_correct)` | 排行榜聚合 |

---

## 6. API 设计概要

> 全部挂载在现有 `/api/v1` 下；学生侧路由以 `/exam-student` 命名空间独立。

### 6.1 学生侧（需 `requireAuth` + `studentOnly` 中间件）

| 方法 | 路径 | 用途 |
|------|------|------|
| POST | `/exam-student/auth/login` | 学号 + 密码登录，签发双令牌 |
| POST | `/exam-student/auth/logout` | 注销 |
| POST | `/exam-student/auth/refresh` | 刷新令牌 |
| GET  | `/exam-student/me` | 当前学生资料（用于首页头部） |
| POST | `/exam-student/practice/start` | 模拟刷题开始，随机抽 N 题 |
| POST | `/exam-student/practice/submit` | 模拟刷题提交（不入 ExamAttempt，仅更新错题本） |
| GET  | `/exam-student/exams` | 可参加的考试列表 |
| POST | `/exam-student/exams/:id/start` | 开考（创建 ExamAttempt，返回题目） |
| POST | `/exam-student/exams/attempts/:id/submit` | 交卷，判分 |
| POST | `/exam-student/exams/attempts/:id/event` | 上报可疑事件（防作弊） |
| GET  | `/exam-student/wrong-questions` | 错题本列表（`removedAt IS NULL`） |
| POST | `/exam-student/wrong-questions/:id/answer` | 答一道错题，答对则移出 |
| GET  | `/exam-student/leaderboard` | 排行榜（`?scope=all|week&top=100`） |

### 6.2 管理后台（需 `requireAuth` + `requireAdmin`）

| 方法 | 路径 | 用途 |
|------|------|------|
| GET / POST | `/admin/students` | 列表（含分页）/ 新增（自动生成学号） |
| PATCH / DELETE | `/admin/students/:id` | 编辑 / 删除 |
| POST | `/admin/students/:id/reset-password` | 重置密码，返回新密码 |
| POST | `/admin/students/:id/photo` | 上传照片（multer 单文件） |
| PATCH | `/admin/students/:id/photo-public` | 切换 `isPublicPhoto` |
| GET / POST | `/admin/exam-questions` | 列表 / 新增 |
| PATCH / DELETE | `/admin/exam-questions/:id` | 编辑 / 软删除 |
| POST | `/admin/exam-questions/import-docx` | 上传 docx → mammoth 解析 → 预览 + 确认导入 |
| GET / POST | `/admin/exams` | 列表 / 新增 |
| PATCH | `/admin/exams/:id` | 编辑（题数/时长/及格线/次数/起止日期/启停） |
| GET | `/admin/attempts` | 考试记录列表（含过滤：学生、考试、时间、通过状态） |
| GET | `/admin/attempts/:id` | 考试详情（每题 + 学生选项 + 正解 + 对错 + 用时） |

> **响应格式**沿用现有 `{ success, data, error, message, meta }`。

---

## 7. UI / 交互规范

### 7.1 沿用现有技术
- Ant Design 6 + Tailwind CSS
- `frontend/src/pages/ExamStudent/` 新增目录，统一 `ProtectedRoute requireStudent` 守卫
- 复用 `Header` / `Footer` 但在学生路由下展示**学生简化版**（仅 Logo + 用户名 + 退出）

### 7.2 关键交互
- **考试页**：顶部进度条（已答 / 总题）+ 倒计时（mm:ss 大字）+ 题号快速导航 + 自动保存（每题作答即 PATCH 进度）
- **模拟刷题**：题卡大字号、即时反馈高亮（绿/红）+ 解析折叠
- **错题本**：每题可「标记已掌握」（即答对一次后自动移出）+ 关键词搜索框
- **排行榜**：表格 + Tab + 名次头像（学号取色 hash），照片缺失或未公开则用姓名首字 fallback

### 7.3 移动端
- PWA 已支持，学生在手机端可全屏答题
- 考试页移动端隐藏「切屏警告 toast」细节（不友好），改为顶部黄条提示

---

## 8. 防作弊与安全

### 8.1 服务端（强）
| 机制 | 实现 |
|------|------|
| 题序/选项乱序 | Fisher-Yates（沿用 `examService`） |
| 限时 | `Exam.durationMinutes` + 服务端倒计时校验 |
| 提交不可改 | 提交后 `ExamAttempt.status = COMPLETED` 锁定 |
| 次数限制 | `Exam.maxAttempts`，超限返回 403 |
| 答案不返客户端 | 提交前不返回 `correctOption`，仅返回选项文案 |
| 速率限制 | 沿用 `authRateLimit`，登录 5 次 / 15 分钟 |
| 防 SQL 注入 | Prisma 参数化查询（沿用） |

### 8.2 客户端（弱提示）
| 机制 | 实现 |
|------|------|
| 切屏检测 | `document.visibilitychange` 监听，上报 `VISIBILITY_HIDDEN` |
| 禁用复制 | `oncopy/oncut/onpaste return false` |
| 禁用右键 | `oncontextmenu return false` |
| 禁用文本选择 | CSS `user-select: none`（仅考试页） |
| 倒计时归零 | 前端倒计时到 0 → 自动调用 submit |

> 客户端限制**仅作警示**，服务端为唯一可信源。可疑事件全部入库 `ExamSuspiciousEvent` 供管理员审计。

### 8.3 鉴权
- 学生 JWT 与管理员 JWT 使用**不同 issuer** 与 audience，避免角色混淆
- 中间件 `studentOnly`：校验 `req.user.role === 'STUDENT'`
- 学生只能访问自己的数据：`req.user.studentId === :id`

---

## 9. 隐私与合规

| 项 | 处理 |
|----|------|
| 学生密码 | bcrypt cost ≥ 10；数据库字段不可逆 |
| 学生照片 | 后台上传时压缩到 ≤ 200KB；存 `uploads/students/{id}.jpg` 或对象存储 |
| 排行榜公开 | `Student.isPublicPhoto` 由管理员**统一开关**，默认 `false` |
| 关闭时 | 排行榜头像降级为「姓名首字」+ 颜色 hash |
| 错题本 | 仅本人可见 |
| 日志 | Winston 不记录密码 / 学号 / 题目内容；请求日志仅记录 `attemptId` |
| 法规 | 后续若需 GDPR / 个保法，删除学生时级联清理错题本、可疑事件、考试结果 |

---

## 10. 性能与容量（中型运营）

| 指标 | 目标 | 措施 |
|------|------|------|
| 题库规模 | 1k – 5k 题 | Fisher-Yates 抽题已 O(n) |
| 学生规模 | 上千 | 排行榜聚合走 `exam_results(attempt_id, is_correct)` 索引 |
| 峰值并发 | 50 – 100 人同时答题 | Redis 缓存热门题、排行榜结果（TTL 5min） |
| API 响应 | P95 < 300ms | 沿用现有索引 + 缓存 |
| DB 连接 | 池 10 | Prisma `connection_limit=10` |
| 静态资源 | 头像 / 解析图 | Nginx 托管 + 长缓存 |

---

## 11. 技术选型与依赖

### 11.1 后端新增
| 依赖 | 版本 | 用途 |
|------|------|------|
| `mammoth` | ^1.8.x | docx → HTML / 纯文本解析 |
| `multer` | ^1.4.x | 头像 / docx 文件上传（沿用现有 `imageUpload` 模式） |
| `sharp`（可选） | ^0.33.x | 头像压缩 |

### 11.2 前端新增
| 依赖 | 用途 |
|------|------|
| 无新增大型依赖 | 沿用 antd 6 + Tailwind + React Query |

### 11.3 不引入
- 不引入 WebSocket / SSE（考试自动保存用定时 PATCH 即可）
- 不引入 Tiptap / 富文本编辑器（题库录入用 antd Form）
- 不引入人脸识别 SDK

---

## 12. 数据库迁移与 schema 修复

> **前置必要步骤**（与本次需求紧密相关，已通过代码核查确认）

### 12.1 修复 `backend/prisma/schema.prisma` 脱节问题
当前提交的 `schema.prisma` 仅 6 个模型，与代码引用的 28 个 Prisma 模型严重不符，**`prisma generate` 会直接失败**。

**修复路径**：
```bash
cd backend
# 1. 在本地起 PG18（docker compose up -d db）并恢复 SQL 备份到 PG18
docker compose exec -T db psql -U postgres -d aerospace -v ON_ERROR_STOP=1 < SQL/database_backup.sql
docker compose exec -T db psql -U postgres -d aerospace -v ON_ERROR_STOP=1 < SQL/asfc_exam.sql
docker compose exec -T db psql -U postgres -d aerospace -v ON_ERROR_STOP=1 < SQL/add_exam_content_tables.sql

# 2. 反向工程：从真实 DB 拉取完整 schema
npx prisma db pull

# 3. 在 db pull 产物上手动追加本次新增的 2 个模型（WrongQuestion / ExamSuspiciousEvent）与 Student 扩展字段
# 4. 生成 client
npx prisma generate

# 5. 用 prisma migrate diff 生成迁移（不依赖 migrations 历史）
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > migrations/0001_init/migration.sql
```

### 12.2 PostgreSQL 16 → 18 平滑迁移
```bash
# 在原 PG16 服务器
docker compose exec -T db pg_dump -U postgres -d aerospace -Fc > backup.dump

# 上传 backup.dump 到新服务器（postgres:18-alpine）
# 新服务器：
docker compose up -d db                 # 启 postgres:18-alpine
docker compose exec -T db pg_restore -U postgres -d aerospace --clean --if-exists < backup.dump
docker compose exec -T db psql -U postgres -d aerospace -c "SELECT version();"
```

**风险**：Prisma 5.22 未官方验证 PG18；若出现 `prepared statement` / 类型兼容问题，临时方案：
- 升级到 Prisma 6.x（`npm i prisma@latest @prisma/client@latest`）
- 或在 `DATABASE_URL` 后追加 `?pgbouncer=true&statement_cache_size=0`

---

## 13. 部署架构（腾讯云 VPS）

### 13.1 推荐规格
- **机型**：腾讯云轻量应用服务器 4C4G（够用）或 CVM S5.SMALL2（1C2G 备选）
- **系统**：Ubuntu 22.04 LTS（或 TencentOS）
- **地域**：华东（上海）/ 华南（广州）—— 视学员分布
- **带宽**：5Mbps 起步

### 13.2 服务拓扑
```
┌─────────────────────────────────────┐
│   Nginx (80/443)  ← SSL via Let's Encrypt │
└──────────────┬──────────────────────┘
               │
   ┌───────────┴───────────┐
   │                       │
┌──▼───────┐         ┌─────▼──────┐
│ Frontend │         │  Backend   │
│ (8080)   │         │  (4000)    │
└──────────┘         └─────┬──────┘
                           │
                ┌──────────┴──────────┐
                │                     │
          ┌─────▼──────┐        ┌─────▼─────┐
          │ PostgreSQL │        │   Redis   │
          │    18      │        │     7     │
          └────────────┘        └───────────┘
```

### 13.3 docker-compose 调整
- `db` 服务镜像：`postgres:18-alpine`
- 数据卷：`./data/db:/var/lib/postgresql/data`
- 自动备份：`scripts/backup-pg.sh` 每日 03:00 `pg_dump` 到 `./backups/`

### 13.4 域名 / HTTPS
- 域名：`exam.qifei.aero`（举例）
- SSL：`certbot --nginx -d exam.qifei.aero`
- 国内备案：使用腾讯云备案服务号（备案后才能解析到境内 VPS）

### 13.5 上线 checklist
- [ ] `.env` 中所有 `*_SECRET` / `*_PASSWORD` 已替换为强随机
- [ ] `DEFAULT_ADMIN_PASSWORD` 已改
- [ ] CORS_ORIGIN 设为生产域名（逗号分隔）
- [ ] `NODE_ENV=production`
- [ ] `docker compose exec backend npx prisma migrate deploy`
- [ ] 健康检查：`/health`、`/ready`、`/live` 返回 200
- [ ] 后台 `/api-docs` 是否对外暴露（建议关闭或加 IP 白名单）

---

## 14. 里程碑与交付物

| 阶段 | 目标 | 交付物 | 验收 |
|------|------|--------|------|
| **M0** 基础对齐 | 修复 schema 脱节、装依赖、PG18 镜像、本地起服 | 可登录的本地 `docker compose up` 全栈 | `/health` 200、Prisma client 28+ 模型生成成功 |
| **M1** 学生 MVP | 学号登录、模拟刷题、错题本（答对即移出） | 学生登录页、模拟刷题页、错题本页 + 后台学生管理 CRUD | 新增学生→登录→刷题→答错题入册→答对移除 |
| **M2** 考试 + 防作弊 | Exam 配置抽题、限时、乱序、切屏 / 复制控制 | 考试列表、考试页、可疑事件上报 | 限时考试正常判分、可疑事件入库 |
| **M3** 排行榜 + 照片公开 | 总榜 / 本周榜、照片上传 + 开关 | 排行榜页、后台学生照片上传 + 开关 | 排行榜按正确率排序，照片开关生效 |
| **M4** 追溯 + docx 导入 | 每题详情视图、mammoth docx 导入 + 模板 | 后台答题追溯详情、docx 上传预览 + 确认 | 上传 docx → 预览 → 确认入库 → 题库可见 |
| **M5** 部署上线 | PG18 迁移、Docker + Nginx + HTTPS + 备份 | `exam.qifei.aero` 公网可用 | 生产环境全链路冒烟、备份可恢复 |

> 每个里程碑结束跑一次 lint + build + 关键路径手动验收。

---

## 15. 验收标准（核心路径）

### 15.1 学生侧
1. ✅ 管理员创建学生「张三 / 2008-01-01 / 苏州 X 中学」→ 获得学号 `S26000001` + 初始密码
2. ✅ 学生用学号 + 密码登录 → 跳转 `/exam-student`
3. ✅ 进入「模拟刷题」→ 抽 20 题 → 每题即时反馈 → 答错题进入错题本
4. ✅ 进入「错题本」→ 看到刚答错题 → 答对一次后该题消失
5. ✅ 进入「考试答题」→ 选 Exam A → 限时 30min → 倒计时归零自动提交 → 显示通过 / 未通过
6. ✅ 切到其他标签页 3 次 → 后台 `exam_suspicious_events` 出现 3 条 `VISIBILITY_HIDDEN`
7. ✅ 查看排行榜 → 总榜 + 本周榜 Top 100 可见

### 15.2 管理后台
1. ✅ 学生列表分页、搜索、新增、编辑、删除
2. ✅ 题库列表、单个录入、批量 docx 上传 → 解析预览 → 确认入库
3. ✅ 考试配置：题数 50 / 时长 60min / 及格 80 / 次数 1 / 起止日期 → 发布
4. ✅ 答题追溯：选某学生 → 选某次考试 → 看到每题题干/学生选项/正解/对错/用时
5. ✅ 学生照片上传 → 开关 `isPublicPhoto` → 排行榜照片显示 / 隐藏

### 15.3 部署
1. ✅ 腾讯云 VPS 上 `docker compose --profile with-nginx up -d`
2. ✅ `https://exam.qifei.aero` 可访问
3. ✅ `https://exam.qifei.aero/api-docs` 返回 Swagger UI
4. ✅ `pg_dump` 备份每日生成、`crontab` 配置
5. ✅ 关键路径冒烟（学生登录 / 答题 / 排行榜）通过

---

## 16. 风险与权衡（trade-offs）

| 风险 | 严重度 | 缓解 |
|------|--------|------|
| Prisma 5 与 PG18 兼容性未官方验证 | 中 | 保留 `prisma 6.x` 升级路径作为 Plan B；先用 PG18 连接测试 |
| 学号生成并发冲突 | 低 | 唯一索引 + 应用层捕获 `P2002` 重试 |
| 客户端防作弊可被绕过（DevTools） | 中 | 服务端为唯一可信源；客户端仅作警示 + 审计入库 |
| mammoth 解析 docx 格式漂移 | 中 | MVP 不接，先手动录入；接时先提供**标准 docx 模板**（见附录 A） |
| 排行榜聚合查询高峰压力大 | 中 | Redis 缓存 5min；离线预计算（夜间 cron）可选 |
| 现有 `schema.prisma` 严重脱节 | **高** | **M0 必须先做**：db pull 反向工程 + 手补新增模型 + 重新生成 client |
| 学生照片隐私 | 中 | 公开默认关；管理员开关；存储压缩到 200KB |
| 无「改密 / 忘记密码」流程 | 低 | MVP 范围内由管理员重置密码覆盖；后续迭代 |
| 现有用户与学生两套账号并存 | 低 | 文档化区分；JWT 不同 issuer/audience |

---

## 17. 附录 A — docx 题库导入标准模板（建议）

> 该模板待 M4 阶段产出，以下为字段建议。

### 17.1 段落约定
- 每个题目从「第 N 题」或「1.」这样的标题开始
- 选项独立成段，以 `A.` `B.` `C.` 开头
- 答案段：「答案：X」单段
- 解析段：「解析：…」单段

### 17.2 mammoth 解析伪流程
```ts
import mammoth from 'mammoth';
const { value: html } = await mammoth.convertToHtml({ path: filePath });
// 1) 用 cheerio 解析 HTML
// 2) 用题目编号 + 选项前缀识别题块边界
// 3) 容错：忽略空白段、合并连续 <p> 中的选项
// 4) 返回结构化 PreviewQuestion[]，前端展示预览 + 「确认导入」
```

### 17.3 模板下载
后台「题库管理 → 导入」按钮旁提供「下载标准模板」按钮，附带样例 5 道题。

---

## 18. 附录 B — 关键文件清单

### 18.1 后端新增
- `backend/src/services/examStudentAuth.ts`（学号登录服务）
- `backend/src/services/studentNumber.ts`（学号生成）
- `backend/src/services/wrongQuestion.ts`（错题本服务）
- `backend/src/services/leaderboard.ts`（排行榜聚合 + Redis 缓存）
- `backend/src/services/docxImport.ts`（mammoth 解析）
- `backend/src/middlewares/studentOnly.ts`（学生鉴权守卫）
- `backend/src/routes/v1/examStudent.ts`（学生侧路由聚合）
- `backend/src/routes/v1/admin.ts`（追加 4 个子路由）
- `backend/src/validators/studentExamValidators.ts`

### 18.2 前端新增
- `frontend/src/pages/ExamStudent/Login.tsx`
- `frontend/src/pages/ExamStudent/Home.tsx`
- `frontend/src/pages/ExamStudent/Practice.tsx`
- `frontend/src/pages/ExamStudent/ExamSession.tsx`
- `frontend/src/pages/ExamStudent/WrongQuestions.tsx`
- `frontend/src/pages/ExamStudent/Leaderboard.tsx`
- `frontend/src/pages/Admin/Students.tsx`（学生管理）
- `frontend/src/pages/Admin/ExamQuestions.tsx`（题库管理）
- `frontend/src/pages/Admin/Exams.tsx`（考试配置）
- `frontend/src/pages/Admin/Attempts.tsx`（答题追溯）
- `frontend/src/components/ExamCheatGuard.tsx`（切屏 / 复制控制组件）
- `frontend/src/store/slices/studentAuthSlice.ts`

### 18.3 配置 / 脚本
- `backend/prisma/schema.prisma`（修复 + 扩展）
- `backend/prisma/migrations/0001_init/migration.sql`（新增）
- `.env.example`（追加 `EXAM_STUDENT_JWT_SECRET`、`LEADERBOARD_TOP_N`、`LEADERBOARD_CACHE_TTL`、`MULTER_UPLOAD_DIR`）
- `docker-compose.yml`（`db.image: postgres:18-alpine`）
- `scripts/backup-pg.sh`（每日 pg_dump）

---

## 19. 附录 C — 实施后回顾（Post-mortem checklist）

M5 上线 2 周后回填：
- [ ] 实际并发 / 峰值 QPS
- [ ] 排行榜聚合耗时
- [ ] docx 导入成功率与失败样例
- [ ] 防作弊事件分布
- [ ] PG18 与 Prisma 5 是否需要升 Prisma 6
- [ ] 用户反馈与改进项

---

**文档结束。如需调整任何条目（功能取舍、数据模型、里程碑切分等），请直接标注章节编号提修改。**