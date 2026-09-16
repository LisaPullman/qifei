# 赛事参赛报名模块 — 规格说明书 (spec+)

> 版本: V1.0 (一次性交付)
> 最后更新: 2026-09-15
> 适用平台: 起飞航空航天培训平台 (Qifei / aerospace)
> 部署目标: 腾讯云 VPS (Ubuntu Server 24.04, 4C/4G/70G)
> 后端: Express 5 + Prisma 5 + PostgreSQL 15/18 + Redis 7
> 前端: React 19 + Vite 7 + TypeScript + Tailwind 3 + Ant Design 6

---

## 目录

1. [概述](#1-概述)
2. [核心概念与术语](#2-核心概念与术语)
3. [业务规则](#3-业务规则)
4. [数据模型 (Prisma)](#4-数据模型-prisma)
5. [API 设计](#5-api-设计)
6. [鉴权与安全](#6-鉴权与安全)
7. [附件存储与上传](#7-附件存储与上传)
8. [状态机与提交流程](#8-状态机与提交流程)
9. [Excel 导入导出](#9-excel-导入导出)
10. [前端 UI](#10-前端-ui)
11. [后台管理](#11-后台管理)
12. [数据库迁移与种子数据](#12-数据库迁移与种子数据)
13. [部署到腾讯 VPS](#13-部署到腾讯-vps)
14. [测试策略](#14-测试策略)
15. [风险与权衡](#15-风险与权衡)
16. [附录：枚举字典初始值](#16-附录枚举字典初始值)
17. [文件清单 (实施时需新增/修改)](#17-文件清单-实施时需新增修改)
18. [验收标准](#18-验收标准)
19. [后续 V2 规划 (不在本次交付范围)](#19-后续-v2-规划-不在本次交付范围)

---

## 1. 概述

### 1.1 背景

现有 `competitions` / `competition_registrations` 表用于"已注册用户对单场赛事的报名",粒度太细,无法承载"以参赛单位（学校/俱乐部/培训机构）为单位、由领队统一管理、为多名学员 + 多名教官批量填报"的实际赛事报名场景。本模块是一个**完全独立**的新模块,与现有 `competitions` 表无外键关联。

### 1.2 范围

**包含:**
- 参赛单位 (Team) 创建 + 6 位随机 ID 颁发
- 6 位 ID 登录 + 报名表单 (学员 / 教官 / 科目 / 附件)
- 状态机 (DRAFT → SUBMITTED → APPROVED / REJECTED) + 驳回备注
- 后台审核 / 检索 / Excel 导出 / 审计
- 完整 PII 加密 (AES-256-GCM)

**不包含:**
- 报名支付 (本模块不涉及收费)
- 短信验证码登录 (仅留接口 TODO,本次不接入)
- 邮件通知 (复用站内信)
- 比赛成绩录入 (V2 再做)

### 1.3 目标用户

| 角色 | 入口 | 操作 |
|------|------|------|
| 参赛单位领队 | 网站赛事中心 → `/competitions` → 「赛事报名」tab 顶部 CTA 横幅 → `/event-registration/*` | 创建单位、补录学员、提交、查状态、补传附件 |
| 赛事管理员 | CTA 横幅的「后台管理」入口 → 独立 Admin 登录页 → `/admin/event/*` | 审核、检索、导出、重置 ID、维护字典 |

> **集成说明**：本模块入口**嵌入**到现有 `Competitions.tsx` 页面「赛事报名」tab 顶部（CTA 横幅），下方旧赛事卡片列表保留不变。两套逻辑（个人报名 + 参赛单位报名）完全独立，不互通。

---

## 2. 核心概念与术语

| 术语 | 含义 |
|------|------|
| 赛事 (Event) | 一场具体的比赛,V1 可能同时存在多场 (OPEN/CLOSED/ARCHIVED) |
| 参赛单位 (Team) | 一个学校/俱乐部/培训机构,以 6 位 ID 作为唯一凭据 |
| 学员 (Member) | 参赛单位下的具体选手,绑定一名教官 |
| 教官 (Instructor) | 学员的指导教练,可被同单位内多名学员复用 |
| 组别 (AgeGroup) | 12 项预定义枚举,按性别 + 学段划分 |
| 科目 (Subject) | 11 项预定义枚举,带学段 + 组别限制 |
| 附件 (Attachment) | 参赛单位上传的安全承诺书/保险单/汇总表 |
| 审计日志 (AuditLog) | 任何修改学员/状态/附件的行为均落库 |

---

## 3. 业务规则

### 3.1 组别 (12 项,固定枚举)

| ID | 名称 | 学段 | 性别 |
|----|------|------|------|
| 1 | 小学男子U8甲组 | 小学 | 男 |
| 2 | 小学男子U8乙组 | 小学 | 男 |
| 3 | 小学女子U8甲组 | 小学 | 女 |
| 4 | 小学女子U8乙组 | 小学 | 女 |
| 5 | 小学男子甲组 | 小学 | 男 |
| 6 | 小学男子乙组 | 小学 | 男 |
| 7 | 小学女子甲组 | 小学 | 女 |
| 8 | 小学女子乙组 | 小学 | 女 |
| 9 | 初中甲组 | 初中 | - |
| 10 | 初中乙组 | 初中 | - |
| 11 | 高中甲组 | 高中 | - |
| 12 | 高中乙组 | 高中 | - |

### 3.2 科目 (11 项,固定枚举 + 可配置限制)

| ID | 名称 | 类别 | 学段限制 | 备注 |
|----|------|------|----------|------|
| 1 | 趣味竞速飞行（红牛朗利特） | 技术 | 全部 | |
| 2 | 趣味竞速飞行（永兴岛） | 技术 | 全部 | |
| 3 | Y-特技竞速 | 技术 | 全部 | |
| 4 | 伊斯坦布尔之旅挑战赛 | 技术 | 全部 | |
| 5 | 滕珀尔霍夫之旅挑战赛 | 技术 | 仅小学 | |
| 6 | Z-本场五边争霸赛（北京首都机场） | 技术 | 全部 | |
| 7 | 发动机失效返场着陆（北京首都机场） | 技术 | 全部 | |
| 8 | Su-33航母着舰2020 基础版 | 技术 | 仅小学 | |
| 9 | Su-33航母着舰2020 高级版 | 技术 | 仅中学 | |
| 10 | 初教六飞机起落航线 | 技术 | 全部 | |
| 11 | 歼11飞机越障碍飞行 | 技术 | 全部 | |
| 12 | 解说口才 | 文化 | 全部 | |

### 3.3 学员科目选择规则

- **总数不超过 3 个**
- **技术类最多 2 个**
- **解说口才 (文化类) 最多 1 个**
- 选择时必须满足科目的学段限制 (与所选组别一致)

### 3.4 报名提交规则

- 参赛单位至少包含 1 名学员,每名学员至少 1 个科目
- 领队姓名 + 手机号必填
- 附件非必填,可后续补传
- 提交后状态变更为 `SUBMITTED`,等待审核

### 3.5 审核规则

- `SUBMITTED` → `APPROVED` 或 `REJECTED`
- `REJECTED` 必填备注,备注展示给领队
- `APPROVED` 后学员信息锁定 (不可改),附件仍可补传
- `REJECTED` 后领队可修改信息并重新提交 → 回到 `SUBMITTED`

### 3.6 唯一性约束

- 参赛单位 ID: 全平台唯一 (6 位数字)
- 学员身份证号: **同一参赛单位内**不可重复 (`UNIQUE(team_id, id_number_encrypted)`)
- 学员姓名: 同单位内允许重名

---

## 4. 数据模型 (Prisma)

### 4.1 schema.prisma 新增内容

```prisma
// ============================================================
// 赛事报名模块 (V1)
// ============================================================

enum EventStatus {
  DRAFT       // 草稿,前台不可见
  OPEN        // 报名中
  CLOSED      // 报名关闭,仅可查看
  ARCHIVED    // 归档
}

enum EventTeamStatus {
  DRAFT       // 未提交
  SUBMITTED   // 待审核
  APPROVED    // 审核通过
  REJECTED    // 驳回
}

enum EventMemberGender {
  MALE
  FEMALE
}

enum EventSchoolSegment {
  PRIMARY    // 小学
  JUNIOR     // 初中
  SENIOR     // 高中
}

enum EventSubjectCategory {
  TECH       // 技术类
  CULTURAL   // 文化类
}

enum EventAttachmentType {
  SAFETY_COMMITMENT  // 参赛安全承诺书
  INSURANCE          // 赛事保险单
  SUMMARY            // 报名信息汇总表
  OTHER              // 其他
}

enum EventAuditAction {
  TEAM_CREATED
  TEAM_UPDATED
  MEMBER_CREATED
  MEMBER_UPDATED
  MEMBER_DELETED
  SUBJECT_ATTACHED
  SUBJECT_REMOVED
  INSTRUCTOR_CREATED
  INSTRUCTOR_UPDATED
  ATTACHMENT_UPLOADED
  ATTACHMENT_REPLACED
  ATTACHMENT_DELETED
  STATUS_CHANGED
  TEAM_ID_RESET
}

model EventCompetition {
  id           Int                 @id @default(autoincrement())
  title        String                                       // 赛事名称
  year         Int                                          // 举办年份,冗余便于检索
  description  String?
  startDate    DateTime            @map("start_date")       // 报名开放
  endDate      DateTime            @map("end_date")         // 报名截止
  eventDate    DateTime            @map("event_date")       // 比赛日
  location     String                                       // 举办地点
  status       EventStatus         @default(DRAFT)
  createdAt    DateTime            @default(now()) @map("created_at")
  updatedAt    DateTime            @updatedAt @map("updated_at")
  ageGroups    EventAgeGroup[]
  subjects     EventSubject[]
  teams        EventTeam[]

  @@index([status, endDate])
  @@index([year])
  @@map("event_competitions")
}

model EventAgeGroup {
  id           Int                  @id @default(autoincrement())
  eventId      Int                  @map("event_id")
  code         String                                        // PRIMARY_M_U8_A 等
  name         String                                        // 中文展示名
  segment      EventSchoolSegment
  gender       EventMemberGender?                            // null=不限 (初中/高中)
  sortOrder    Int                  @default(0) @map("sort_order")
  event        EventCompetition     @relation(fields: [eventId], references: [id], onDelete: Cascade)
  members      EventTeamMember[]

  @@unique([eventId, code])
  @@index([eventId, sortOrder])
  @@map("event_age_groups")
}

model EventSubject {
  id                  Int                       @id @default(autoincrement())
  eventId             Int                       @map("event_id")
  code                String                                          // FLYING_REDBULL_LANGLEY 等
  name                String                                          // 中文展示名
  category            EventSubjectCategory
  allowedSegments     EventSchoolSegment[]                            // PostgreSQL array
  isCulturalAllow     Boolean                  @default(true) @map("is_cultural_allow")  // 是否纳入"2技术+1文化"统计
  sortOrder           Int                       @default(0) @map("sort_order")
  event               EventCompetition          @relation(fields: [eventId], references: [id], onDelete: Cascade)
  memberSubjects      EventTeamMemberSubject[]

  @@unique([eventId, code])
  @@index([eventId, sortOrder])
  @@map("event_subjects")
}

model EventTeam {
  id                  Int                  @id @default(autoincrement())
  eventId             Int                  @map("event_id")
  // 6 位随机数字,唯一索引
  teamCode            String               @unique @map("team_code") @db.Char(6)
  // 用于前端乐观锁
  version             Int                  @default(0)
  fullName            String               @map("full_name")           // 参赛单位完整全称 (秩序册/证书/存档)
  shortName           String?              @map("short_name")          // 可选简称
  leaderName          String               @map("leader_name")
  leaderPhone         String               @map("leader_phone")
  leaderEmail         String?              @map("leader_email")
  status              EventTeamStatus      @default(DRAFT)
  rejectionNote       String?              @map("rejection_note")      // 驳回备注
  submittedAt         DateTime?            @map("submitted_at")
  reviewedAt          DateTime?            @map("reviewed_at")
  reviewedBy          Int?                 @map("reviewed_by")         // 管理员 user.id
  ipHistory           Json                 @default("[]") @map("ip_history")  // 最近访问 IP 列表 (异常检测)
  createdAt           DateTime             @default(now()) @map("created_at")
  updatedAt           DateTime             @updatedAt @map("updated_at")
  event               EventCompetition     @relation(fields: [eventId], references: [id])
  members             EventTeamMember[]
  instructors         EventInstructor[]
  attachments         EventAttachment[]
  auditLogs           EventAuditLog[]

  @@index([eventId, status])
  @@index([status, submittedAt])
  @@map("event_teams")
}

model EventTeamMember {
  id                  Int                  @id @default(autoincrement())
  teamId              Int                  @map("team_id")
  // 学员信息
  name                String
  studentNo           String?              @map("student_no")          // 学员 ID 号
  idNumberEncrypted   String?              @map("id_number_encrypted") // AES-256-GCM 密文 (base64)
  idNumberLast4       String?              @map("id_number_last4")     // 用于列表脱敏显示
  phone               String?
  ageGroupId          Int                  @map("age_group_id")
  // 教官绑定 (每个学员独立)
  instructorId        Int?                 @map("instructor_id")
  sortOrder           Int                  @default(0) @map("sort_order")
  createdAt           DateTime             @default(now()) @map("created_at")
  updatedAt           DateTime             @updatedAt @map("updated_at")
  team                EventTeam            @relation(fields: [teamId], references: [id], onDelete: Cascade)
  ageGroup            EventAgeGroup        @relation(fields: [ageGroupId], references: [id])
  instructor          EventInstructor?     @relation(fields: [instructorId], references: [id])
  subjects            EventTeamMemberSubject[]

  @@unique([teamId, idNumberEncrypted])  // 同单位内身份证去重 (密文也唯一)
  @@index([teamId])
  @@index([instructorId])
  @@map("event_team_members")
}

model EventTeamMemberSubject {
  id         Int                 @id @default(autoincrement())
  memberId   Int                 @map("member_id")
  subjectId  Int                 @map("subject_id")
  member     EventTeamMember     @relation(fields: [memberId], references: [id], onDelete: Cascade)
  subject    EventSubject        @relation(fields: [subjectId], references: [id])

  @@unique([memberId, subjectId])
  @@map("event_team_member_subjects")
}

model EventInstructor {
  id                  Int               @id @default(autoincrement())
  teamId              Int               @map("team_id")
  name                String
  instructorNo        String?           @map("instructor_no")        // 教官 ID 号
  idNumberEncrypted   String?           @map("id_number_encrypted")
  idNumberLast4       String?           @map("id_number_last4")
  phone               String?
  createdAt           DateTime          @default(now()) @map("created_at")
  updatedAt           DateTime          @updatedAt @map("updated_at")
  team                EventTeam         @relation(fields: [teamId], references: [id], onDelete: Cascade)
  members             EventTeamMember[]

  @@unique([teamId, idNumberEncrypted])
  @@index([teamId])
  @@map("event_instructors")
}

model EventAttachment {
  id                Int                  @id @default(autoincrement())
  teamId            Int                  @map("team_id")
  type              EventAttachmentType
  filename          String                                        // 原始文件名
  storageKey        String               @map("storage_key")        // ./uploads/event-attachments/<hash>.pdf
  mimeType          String               @map("mime_type")
  sizeBytes         Int                  @map("size_bytes")
  uploadedIp        String?              @map("uploaded_ip")
  uploadedUa        String?              @map("uploaded_ua")
  createdAt         DateTime             @default(now()) @map("created_at")
  team              EventTeam            @relation(fields: [teamId], references: [id], onDelete: Cascade)

  @@index([teamId, type])
  @@map("event_attachments")
}

model EventAuditLog {
  id          Int                  @id @default(autoincrement())
  teamId      Int                  @map("team_id")
  action      EventAuditAction
  actorType   String               @map("actor_type")              // TEAM_LEADER / ADMIN / SYSTEM
  actorLabel  String               @map("actor_label")             // 领队手机号/IP 或 管理员姓名
  payload     Json                                               // 变更前后 diff
  createdAt   DateTime             @default(now()) @map("created_at")
  team        EventTeam            @relation(fields: [teamId], references: [id], onDelete: Cascade)

  @@index([teamId, createdAt])
  @@index([action, createdAt])
  @@map("event_audit_logs")
}
```

### 4.2 索引要点

- `EventTeam.teamCode` UNIQUE — ID 颁发幂等
- `EventTeamMember(teamId, idNumberEncrypted)` UNIQUE — 单位内身份证去重
- `EventInstructor(teamId, idNumberEncrypted)` UNIQUE — 单位内教官身份证去重
- `EventTeam(eventId, status)` — 后台按赛事+状态筛选
- `EventAttachment(teamId, type)` — 按单位+类型列出附件
- `EventAuditLog(teamId, createdAt)` — 单位级时间线

### 4.3 加密方案

- 算法: AES-256-GCM
- Key 来源: `EVENT_REGISTRATION_ENCRYPTION_KEY` (32 字节,base64) 从 `.env` 注入
- IV: 12 字节随机,与密文一同 base64 存储 (`<iv>:<authTag>:<ciphertext>`)
- 明文永不写日志

---

## 5. API 设计

所有路径挂在 `/api/v1/event-registration/` 下,**不需要 JWT** (领队凭 6 位 ID 操作);后台审核路径挂在 `/api/v1/admin/event/` 下,**复用现有 `requireAdmin` 中间件**。

### 5.1 前台 (领队)

| Method | Path | 鉴权 | 说明 |
|--------|------|------|------|
| GET | `/event-registration/event-meta` | 无 (缓存 60s) | 拉取当前 OPEN 赛事的标题/起止时间/比赛日/地点 (供 `/competitions` 页面 CTA 显示) |
| POST | `/event-registration/teams` | 无 (限频) | 创建参赛单位,返回 teamCode |
| GET | `/event-registration/teams/:code` | 6位ID | 加载参赛单位详情 + 学员 + 教官 + 附件 + 版本号 |
| PATCH | `/event-registration/teams/:code` | 6位ID + lastSeenVersion | 更新单位基本信息 (领队/邮箱) |
| POST | `/event-registration/teams/:code/members` | 6位ID | 新增学员 (含科目) |
| PATCH | `/event-registration/teams/:code/members/:memberId` | 6位ID | 修改学员 |
| DELETE | `/event-registration/teams/:code/members/:memberId` | 6位ID | 删除学员 |
| POST | `/event-registration/teams/:code/submit` | 6位ID + lastSeenVersion | 提交报名 (DRAFT → SUBMITTED) |
| POST | `/event-registration/teams/:code/instructors` | 6位ID | 新增教官 |
| GET | `/event-registration/teams/:code/instructors/lookup?keyword=` | 6位ID | 同单位教官自动联想 |
| POST | `/event-registration/teams/:code/attachments` | 6位ID | 上传附件 (multipart) |
| DELETE | `/event-registration/teams/:code/attachments/:attId` | 6位ID | 删除附件 |
| POST | `/event-registration/teams/:code/batch-import-members` | 6位ID | Excel 批量导入学员 |
| GET | `/event-registration/teams/:code/template` | 6位ID | 下载 Excel 导入模板 |
| GET | `/event-registration/dictionaries` | 无 | 拉取当前 OPEN 赛事的组别+科目字典 (前端首屏) |
| POST | `/event-registration/teams/:code/reset-code` | 无 (限频+手机号校验) | 领队重置 ID (需输入旧 ID + 领队手机号) |

### 5.2 后台 (管理员)

| Method | Path | 鉴权 | 说明 |
|--------|------|------|------|
| GET | `/admin/event/competitions` | requireAdmin | 列出所有赛事 |
| POST | `/admin/event/competitions` | requireAdmin | 创建赛事 (含组别+科目初始化) |
| PATCH | `/admin/event/competitions/:id` | requireAdmin | 修改赛事状态/时间 |
| DELETE | `/admin/event/competitions/:id` | requireAdmin | 删除 (仅 DRAFT) |
| GET | `/admin/event/teams` | requireAdmin | 检索参赛单位 (query: eventId/status/keyword) |
| GET | `/admin/event/teams/:id` | requireAdmin | 查看单位详情 (含身份证完整) |
| POST | `/admin/event/teams/:id/approve` | requireAdmin | 审核通过 |
| POST | `/admin/event/teams/:id/reject` | requireAdmin | 驳回 (body: note) |
| POST | `/admin/event/teams/:id/reset-code` | requireAdmin | 管理员重置 ID |
| GET | `/admin/event/teams/:id/audit` | requireAdmin | 查看审计日志 |
| GET | `/admin/event/teams/:id/attachments/:attId/download` | requireAdmin | 下载附件 (完整) |
| GET | `/admin/event/export` | requireAdmin | 异步导出 Excel |
| GET | `/admin/event/export/:jobId` | requireAdmin | 轮询导出任务状态 |

### 5.3 公共

| Method | Path | 鉴权 | 说明 |
|--------|------|------|------|
| GET | `/event-registration/teams/:code/attachments/:attId/preview` | 6位ID | 预览附件 (前端 iframe) |

---

## 6. 鉴权与安全

### 6.1 6 位 ID 颁发

```ts
async function allocateTeamCode(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const candidate = String(100000 + Math.floor(Math.random() * 900000));
    const row = await prisma.eventTeam.create({
      data: { teamCode: candidate, /* ... */ },
    }).catch(() => null);  // 唯一索引兜底
    if (row) return candidate;
  }
  throw new HttpError('系统繁忙,请稍后再试', 503);
}
```

唯一性由 `teamCode UNIQUE` 约束保证;冲突重试最多 10 次;若仍失败返回 503。

### 6.2 三重防护

| 层 | 配置 |
|----|------|
| Nginx (宿主机) | `limit_req_zone $binary_remote_addr zone=event:10m rate=10r/m;` 在 `/event-registration/` location 上 |
| Express 中间件 | `express-rate-limit` 200 r/15 min per IP (登录/创建接口) |
| Redis 滑动窗口 | `event:lock:<code>` key,1 分钟内 ≥5 个不同 IP 访问同一 code → 锁定 30 分钟;锁定后所有读写接口返回 423 |

### 6.3 乐观锁

所有 PATCH/POST 接口要求 client 传 `If-Match: <updatedAt-millis>` 或 `lastSeenVersion`:
```ts
const current = await prisma.eventTeam.findUnique({ where: { teamCode } });
if (current.version !== body.lastSeenVersion) {
  throw new HttpError('数据已被其他会话修改,请刷新后重试', 409, { currentVersion: current.version });
}
// 写入时 version = current.version + 1
```

### 6.4 操作审计

任何写入操作都必须写 `EventAuditLog`:
- 学员字段变更:`payload` 中存 `{ field: { from, to } }` diff
- 状态变更:记录 `fromStatus / toStatus / note / reviewer`
- 附件操作:记录 `attachmentId / action`

### 6.5 限速端点列表

- `POST /event-registration/teams` — 5 r/h per IP
- `POST /event-registration/teams/:code/reset-code` — 3 r/h per IP
- 所有 6 位 ID 接口 — 10 r/min per IP (Nginx 层)

---

## 7. 附件存储与上传

### 7.1 存储位置

```
./data/uploads/event-attachments/<sha256(timestamp + originalName + nonce)>.<ext>
```

容器内 `/app/uploads/event-attachments/`,通过 `./data/uploads:/app/uploads` 卷挂载宿主机,重启不丢。

### 7.2 配置

```ts
const ALLOWED_MIME = new Set([
  'application/pdf',
  'image/jpeg', 'image/png',
  'application/msword',                                                  // .doc
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/vnd.ms-excel',                                            // .xls
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',    // .xlsx
]);
const MAX_FILE_SIZE = 10 * 1024 * 1024;     // 10 MB/文件
const MAX_TEAM_TOTAL = 30 * 1024 * 1024;    // 30 MB/单位
```

### 7.3 上传响应

```json
{
  "id": 123,
  "type": "SAFETY_COMMITMENT",
  "filename": "承诺书.pdf",
  "url": "/uploads/event-attachments/abc123.pdf",
  "size": 245678,
  "mimeType": "application/pdf"
}
```

### 7.4 预览/下载

- 前台预览:`GET /event-registration/teams/:code/attachments/:attId/preview` 返回 302 到 `/uploads/...`
- 后台下载:同路径,但鉴权为 admin,返回真实文件名 (Content-Disposition: attachment)
- Nginx 层为 `/uploads/` 加 `expires 1d;` 缓存

### 7.5 Nginx 调整

在 `/etc/nginx/sites-available/qifei` 的 Qifei server 块加:
```nginx
client_max_body_size 15M;
client_body_timeout 120s;
proxy_read_timeout 300s;
proxy_send_timeout 300s;

# /event-registration/ 单独限速
location /api/v1/event-registration/ {
    limit_req zone=event burst=20 nodelay;
    proxy_pass http://127.0.0.1:4000/api/v1/event-registration/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

---

## 8. 状态机与提交流程

### 8.1 赛事状态

```
DRAFT ──(后台发布)──→ OPEN ──(结束时间到 / 手动关闭)──→ CLOSED ──(归档)──→ ARCHIVED
```

前台首页根据 `event.status`:
- `DRAFT` / `ARCHIVED`: 显示「暂无报名中的赛事」
- `OPEN`: 显示完整三个入口
- `CLOSED`: 显示「报名已截止」+ 已有 ID 可查看入口

### 8.2 参赛单位状态

```
        创建                          提交
DRAFT ───────────→ DRAFT(填写中) ──────────→ SUBMITTED
  ↑                                              │
  │                                              ├─→ APPROVED (学员锁定,附件可补)
  │                                              │
  │              重新提交                         │
  └──────────────────┴──────────────────── REJECTED
                     │
                  (驳回必填备注,领队可见)
```

### 8.3 提交校验

提交时 (`POST /teams/:code/submit`) 事务内校验:
1. 至少 1 名学员
2. 每名学员至少 1 个科目
3. 每名学员科目数 ≤ 3,且技术类 ≤ 2,且文化类 ≤ 1
4. 必填字段完整 (领队姓名/手机/单位全称/学员身份证)
5. 附件:不做强制校验

校验失败返回 422 + `{ errors: [{ memberId, field, message }] }`。

### 8.4 审核驳回

```
POST /admin/event/teams/:id/reject
body: { note: "张三身份证号位数错误,请补正" }
```

写入 `EventAuditLog`,更新 `status = REJECTED, rejectionNote, reviewedAt, reviewedBy`。

---

## 9. Excel 导入导出

### 9.1 导入模板

通过 `exceljs` 生成 .xlsx,首行字段:
| 姓名* | 学员ID号 | 身份证号* | 联系电话 | 组别* | 科目1* | 科目2 | 科目3 | 教官姓名* | 教官ID号 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

- 组别列:下拉 (12 项枚举)
- 科目列:下拉 (11 项)
- 红色星号 = 必填
- 第二行提供示例数据

### 9.2 导入流程

```
前端 → read-excel-file 解析 → 字段映射 → POST /batch-import-members (JSON 数组)
                                  ↓
                       后端 zod 校验每条 (组别/科目合法、身份证格式、教官姓名必填)
                                  ↓
                       事务内:逐条 create (教官按身份证自动联想复用)
                                  ↓
                  返回 { successCount, failedCount, errors: [{ row, message }] }
```

### 9.3 导出

- 后台 `GET /admin/event/export?eventId=1&status=APPROVED` 创建导出任务
- 入队 BullMQ (轻量:用 `simple-job-queue` 包或自实现 Redis list) 或直接同步
- 行数 ≤ 500:同步返回下载流
- 行数 > 500:异步任务,前端每 2s 轮询 `GET /admin/event/export/:jobId`,完成后返回文件 URL
- Excel 列:参赛单位 ID / 单位全称 / 领队 / 领队手机 / 学员姓名 / 学员身份证 (完整,因后台有权限) / 联系电话 / 组别 / 科目 (逗号拼接) / 教官姓名 / 教官身份证 / 状态 / 提交时间 / 审核时间

### 9.4 异步导出实现 (轻量)

```ts
// 队列 key: event:export:queue (Redis list)
// worker: prisma 容器启动时同时启动后台 consumer
interface ExportJob {
  jobId: string;
  eventId: number;
  status?: EventTeamStatus;
  requestedBy: number;
}
// 完成后写入 Redis hash event:export:result:<jobId> = { url, generatedAt, rowCount }
```

---

## 10. 前端 UI

### 10.1 集成入口（赛事中心 /competitions 页面）

**关键决策**：本模块入口嵌入到现有 `Competitions.tsx` 页面的「赛事报名」tab 顶部，而非独立顶级路由。新模块与现有 `competitions` 表完全独立（无外键关联），下方保留旧赛事卡片列表，仅在顶部新增 CTA 横幅引导用户进入新流程。

```
/competitions                          → Competitions.tsx (修改)
   └── tab=upcoming (赛事报名)
        ├── <EventRegistrationCTA />   ← 新增组件,顶部 CTA 横幅
        └── 旧赛事卡片列表 (保留不变)
```

### 10.2 子路由 (CTA 横幅点击后跳转)

```
/event-registration/create   → EventRegistrationCreate.tsx  (新建单位表单)
/event-registration/login    → EventRegistrationLogin.tsx   (输入 6 位 ID 登录)
/event-registration/edit/:code → EventRegistrationEdit.tsx (主编辑页 - 含所有学员/教官/附件/提交)
```

### 10.3 视觉风格

- 复用 `glass-effect aircraft-card` 玻璃拟态类
- 主色:cyan-500 → purple-500 渐变 (与现有 `Competitions` 页一致)
- 表单使用 react-hook-form + zod
- 列表使用 Ant Design `Table` (因后台已有大量表格交互)
- CTA 横幅用更显眼的渐变高亮,区隔于下方旧卡片

### 10.4 关键页面元素

**EventRegistrationCTA 组件(嵌入 /competitions 页面「赛事报名」tab 顶部):**

```
┌──────────────────────────────────────────────────────────────────────┐
│  ┌─ 高亮渐变背景卡片 (cyan→purple) ─────────────────────────────────┐ │
│  │  🎯 参赛单位报名                                                │ │
│  │  ─────────────────────────────────                              │ │
│  │  📅 当前赛事:2026 全国青少年航空航天模拟飞行锦标赛              │ │
│  │  ⏰ 报名时间:2026-10-01 ~ 2026-11-30 (还剩 46 天)               │ │
│  │  📍 比赛地点:北京  🗓 比赛日期:2026-12-15                       │ │
│  │  ─────────────────────────────────                              │ │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │ │
│  │  │  🆕 新建     │ │  🔑 已有     │ │  ⚙️ 后台     │             │ │
│  │  │  参赛单位    │ │  ID 登录     │ │  管理        │             │ │
│  │  │              │ │              │ │              │             │ │
│  │  │ → 创建新单位 │ │ → 输入 6 位  │ │ → 进入赛事   │             │ │
│  │  │   并获取 ID  │ │   ID 进入    │ │   后台(独立  │             │ │
│  │  │              │ │   编辑页     │ │   Admin 登录)│             │ │
│  │  └──────────────┘ └──────────────┘ └──────────────┘             │ │
│  └──────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  ── 分割线 ──                                                        │
│                                                                      │
│  【下方保留旧赛事卡片列表(原 Competitions tab 内容)】               │
│  ┌─────────┐  ┌─────────┐                                           │
│  │ 旧赛事1 │  │ 旧赛事2 │  (个人报名逻辑,本次不动)                   │
│  └─────────┘  └─────────┘                                           │
└──────────────────────────────────────────────────────────────────────┘
```

**说明：**
- 顶部 CTA 横幅标题明确为「🎯 参赛单位报名」，与下方旧赛事卡片的「个人报名」逻辑明确区分
- 元数据通过 `GET /event-registration/event-meta` 拉取(Redis 缓存 60s)
- 倒计时:用 `useCountdown` hook,无 OPEN 赛事时 CTA 整体降级为「暂无报名中的赛事」提示
- 「后台管理」点击跳转独立 Admin 登录页(复用现有 AdminLogin,与赛事中心用户体系隔离)

### 10.5 新建单位表单(`/event-registration/create`)
- 完整全称 (TextArea, 必填, ≥ 4 字)
- 领队姓名 (Input, 必填)
- 领队手机号 (Input, 必填, 校验中国大陆手机号格式)
- 邮箱 (可选)
- 提交后弹窗:`您的参赛单位 ID: 462997,请截图保存!` (高亮显示 + 复制按钮)

### 10.6 登录页(`/event-registration/login`)
- 单个 Input 6 位数字 + 「登录」按钮
- 失败提示:`参赛单位 ID 不存在或赛事已关闭`

### 10.7 编辑页(`/event-registration/edit/:code`,主页面,核心)
```
┌──────────────────────────────────────────────────┐
│ 参赛单位:XX学校  ID:462997  状态:[待审核]  [刷新]  │
├──────────────────────────────────────────────────┤
│ 基本信息 (领队/邮箱) [编辑]                       │
├──────────────────────────────────────────────────┤
│ 学员列表 (3) [添加学员] [批量导入] [下载模板]    │
│ ┌─┬──┬──┬──┬──┬──┬──┬──┬──┐                     │
│ │#│姓│ID│证│组│科目│教官│改│删│                     │
│ └─┴──┴──┴──┴──┴──┴──┴──┴──┘                     │
├──────────────────────────────────────────────────┤
│ 附件 (1/3)                                       │
│   ✓ 参赛安全承诺书.pdf   [预览][替换][删除]      │
│   + 上传保险单                                    │
│   + 上传汇总表                                    │
├──────────────────────────────────────────────────┤
│           [保存草稿]  [提交报名]                  │
└──────────────────────────────────────────────────┘
```

**提交成功页:**
- 显示「报名已提交,状态:待审核」
- 大字号再次显示 ID
- 提示「请妥善保存参赛单位 ID,后续查询/修改需凭此 ID」

### 10.8 组件复用

| 组件 | 复用现有 |
|------|----------|
| Loading | ✅ |
| 玻璃拟态卡片 | ✅ aircraft-card glass-effect |
| 表单验证 | 🆕 react-hook-form + zod |
| 学员行编辑抽屉 | 🆕 Ant Design Drawer |
| Excel 上传 | ✅ read-excel-file |
| 倒计时 | 🆕 自定义 useCountdown hook |

### 10.9 移动端适配

- 表格在 < 768px 切换为卡片堆叠
- Input/Button 高度 ≥ 44px
- 上传按钮全宽
- CTA 卡片在手机端堆叠为单列

---

## 11. 后台管理

### 11.1 菜单位置

在现有 `Admin.tsx` 增加 entity:
```ts
{
  key: 'event-registration',
  label: '赛事报名',
  submenu: [
    { key: 'event-competitions', label: '赛事配置', endpoint: '/admin/event/competitions' },
    { key: 'event-teams', label: '参赛单位', endpoint: '/admin/event/teams' },
    { key: 'event-audit', label: '审计日志', endpoint: '/admin/event/audit' },
  ]
}
```

### 11.2 检索

```
GET /admin/event/teams?eventId=1&status=APPROVED&keyword=张&ageGroup=5&subject=10&page=1&pageSize=20
```

`keyword` 同时模糊匹配:参赛单位 ID / 单位名称 / 学员姓名 / 学员 ID / 教官姓名 / 教官 ID。

### 11.3 单位详情

- 基本信息 + 全部学员 + 全部附件
- 「审核通过」/「驳回」按钮 (DRAFT 不显示)
- 驳回需填备注,弹窗确认
- 「重置 ID」:输入新 ID 候选,确认后生效,旧 ID 写入审计
- 「下载附件」:后台可见完整身份证 + 真实文件名下载

### 11.4 按组别/科目分类

后台提供 `/admin/event/by-group` 视图:
```
组别:小学男子甲组 (15 人)
├─ 趣味竞速飞行（红牛朗利特）(5 人)
│   - 张三 / XX学校 / 教官李四
│   - 王五 / YY学校 / 教官赵六
├─ 滕珀尔霍夫之旅挑战赛 (3 人)
└─ ...
```

点击具体科目展开参赛人员列表。

### 11.5 Excel 导出

`/admin/event/export`:
- 选择赛事 + 状态 (默认当前 OPEN 赛事 + 全部状态)
- 同步返回 (≤ 500 行) 或轮询 (> 500 行)
- 后台记录导出操作到审计

---

## 12. 数据库迁移与种子数据

### 12.1 迁移

```bash
cd backend
npx prisma migrate dev --name add_event_registration_module
```

生成 `prisma/migrations/<timestamp>_add_event_registration_module/migration.sql`。

### 12.2 种子脚本

`backend/prisma/seed.ts` 新增函数 `seedEventRegistration()`:
```ts
await prisma.eventCompetition.create({
  data: {
    title: '2026 全国青少年航空航天模拟飞行锦标赛',
    year: 2026,
    description: '...',
    startDate: new Date('2026-10-01'),
    endDate: new Date('2026-11-30'),
    eventDate: new Date('2026-12-15'),
    location: '北京',
    status: 'OPEN',
    ageGroups: {
      create: [
        { code: 'PRIMARY_M_U8_A', name: '小学男子U8甲组', segment: 'PRIMARY', gender: 'MALE', sortOrder: 1 },
        // ... 共 12 项
      ],
    },
    subjects: {
      create: [
        { code: 'FLYING_REDBULL_LANGLEY', name: '趣味竞速飞行（红牛朗利特）', category: 'TECH', allowedSegments: ['PRIMARY','JUNIOR','SENIOR'], sortOrder: 1 },
        // ... 共 11 项 (其中 5、8 仅 PRIMARY;9 仅 JUNIOR/SENIOR)
      ],
    },
  },
});
```

种子只在 `process.env.SEED_EVENT_REGISTRATION === 'true'` 时执行。

---

## 13. 部署到腾讯 VPS

### 13.1 环境变量新增

`.env` 末尾追加:
```bash
# 赛事报名模块
EVENT_REGISTRATION_ENCRYPTION_KEY=<base64-32字节>
```

生成命令:
```bash
openssl rand -base64 32
```

### 13.2 nginx 配置更新

更新 `/etc/nginx/sites-available/qifei`,在 Qifei server 块增加:

```nginx
client_max_body_size 15M;
client_body_timeout 120s;
proxy_read_timeout 300s;
proxy_send_timeout 300s;

# 限速区域
limit_req_zone $binary_remote_addr zone=event_reg:10m rate=10r/m;

# 赛事报名 API
location /api/v1/event-registration/ {
    limit_req zone=event_reg burst=20 nodelay;
    proxy_pass http://127.0.0.1:4000/api/v1/event-registration/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

# 后台赛事 API 同样限速
location /api/v1/admin/event/ {
    limit_req zone=event_reg burst=40 nodelay;
    proxy_pass http://127.0.0.1:4000/api/v1/admin/event/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

重启:
```bash
sudo nginx -t && sudo systemctl reload nginx
```

### 13.3 部署脚本

在 `scripts/deploy-event-registration.sh` 中:

```bash
#!/bin/bash
set -e
cd /home/ubuntu/qifei

# 1. 拉取最新代码 (或本地 rsync)
# 2. 数据库迁移
sudo docker exec aerospace-backend npx prisma migrate deploy

# 3. 重新构建并启动 backend (新 schema)
sudo docker compose up -d --build backend

# 4. 重新构建 frontend
sudo docker compose up -d --build frontend

# 5. 验证
curl -sf http://localhost/health | jq .
```

### 13.4 回滚预案

- DB:`prisma migrate resolve --rolled-back` 撤销迁移
- 应用:镜像 tag 回退
- 附件:保留在 `./data/uploads/event-attachments/` 不删除,避免误删
- 附件清理:用单独脚本 `scripts/cleanup-orphan-attachments.ts`

---

## 14. 测试策略

### 14.1 单元测试 (Jest/Vitest)

| 测试点 | 覆盖 |
|--------|------|
| `allocateTeamCode` | 冲突重试、达到上限抛 503 |
| `encryptIdNumber` / `decryptIdNumber` | 加解密一致性、IV 唯一性 |
| 科目选择校验 | 2技术+1文化,总数≤3,学段匹配 |
| 提交校验 | 至少 1 学员、必填字段、附件非强制 |
| 乐观锁 | version 不一致返回 409 |
| 限频 | 超过阈值返回 429 |

### 14.2 集成测试 (Supertest)

| 场景 | 覆盖 |
|------|------|
| 创建 → 加载 → 添加学员 → 提交 | 完整 happy path |
| 驳回 → 修改 → 重新提交 | 状态机逆向 |
| 附件上传/替换/删除 | 路径一致 |
| Excel 导入 | 错误行返回,不污染事务 |
| 加密 | API 列表返回脱敏,后台返回完整 |

### 14.3 E2E (Playwright,可后续)

- 领队从创建到提交
- 管理员审核通过 / 驳回
- 6 位 ID 登录多端并发触发乐观锁 409

### 14.4 安全测试

- 暴力枚举 6 位 ID:Nginx 限频应触发
- 上传恶意脚本 (.svg):mimetype 校验应拒绝
- 越权访问他人单位 ID:应返回 404
- SQL 注入:Prisma 参数化天然防

---

## 15. 风险与权衡

### 15.1 已识别风险

| 风险 | 缓解 |
|------|------|
| 6 位空间 90 万,理论碰撞概率高 | 90 万 ID × (N/90 万) 期望碰撞数;实际赛事单位 ≤ 1000 时冲突概率极低 (约 0.55%);DB UNIQUE 兜底 |
| 弱凭证泄露后任何人可改 | 三重防护 + 状态机 (APPROVED 后学员锁定) + 审计 |
| 附件本地存储,VPS 故障即丢失 | 与数据库每日备份联动;后续可平滑迁移到腾讯云 COS |
| 领队忘记 ID | 提供基于手机号的重置流程 |
| 多人同时编辑同一 ID | 乐观锁 + lastSeenVersion + 409 提示 |
| 学员身份证 PII 泄露 | AES-256-GCM + 列表脱敏 + 后台完整查看需 admin 角色 |

### 15.2 设计权衡

- **不接短信**:减少一次性投入,后续 V2 可平滑接入
- **不接邮件**:复用站内信 (现有 notifications 表)
- **附件本地存储**:不增加云服务依赖,符合单机部署现实
- **多场赛事表结构**:虽然 V1 仅一场赛事,但表结构预留 event_id,后续开新赛事零迁移
- **异步导出仅 Redis list**:不引入 BullMQ,降低部署复杂度
- **Excel 用 exceljs**:成熟稳定,前后端类型一致

### 15.3 已知限制

- V1 仅支持一个 OPEN 赛事 + 一个 CLOSED 赛事 (按时间排序)
- 单参赛单位最多 100 名学员 (前端限制 + 后端校验)
- 附件文件名不含中文路径 (hash 化)

---

## 16. 附录：枚举字典初始值

### 16.1 组别 (EventAgeGroup)

```ts
const AGE_GROUPS = [
  { code: 'PRIMARY_M_U8_A', name: '小学男子U8甲组', segment: 'PRIMARY', gender: 'MALE' },
  { code: 'PRIMARY_M_U8_B', name: '小学男子U8乙组', segment: 'PRIMARY', gender: 'MALE' },
  { code: 'PRIMARY_F_U8_A', name: '小学女子U8甲组', segment: 'PRIMARY', gender: 'FEMALE' },
  { code: 'PRIMARY_F_U8_B', name: '小学女子U8乙组', segment: 'PRIMARY', gender: 'FEMALE' },
  { code: 'PRIMARY_M_A',    name: '小学男子甲组',   segment: 'PRIMARY', gender: 'MALE' },
  { code: 'PRIMARY_M_B',    name: '小学男子乙组',   segment: 'PRIMARY', gender: 'MALE' },
  { code: 'PRIMARY_F_A',    name: '小学女子甲组',   segment: 'PRIMARY', gender: 'FEMALE' },
  { code: 'PRIMARY_F_B',    name: '小学女子乙组',   segment: 'PRIMARY', gender: 'FEMALE' },
  { code: 'JUNIOR_A',       name: '初中甲组',       segment: 'JUNIOR',  gender: null },
  { code: 'JUNIOR_B',       name: '初中乙组',       segment: 'JUNIOR',  gender: null },
  { code: 'SENIOR_A',       name: '高中甲组',       segment: 'SENIOR',  gender: null },
  { code: 'SENIOR_B',       name: '高中乙组',       segment: 'SENIOR',  gender: null },
];
```

### 16.2 科目 (EventSubject)

```ts
const SUBJECTS = [
  { code: 'FLYING_REDBULL_LANGLEY',   name: '趣味竞速飞行（红牛朗利特）',   category: 'TECH',     allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
  { code: 'FLYING_YONGXINGDAO',       name: '趣味竞速飞行（永兴岛）',       category: 'TECH',     allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
  { code: 'Y_AEROBATIC_RACE',         name: 'Y-特技竞速',                   category: 'TECH',     allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
  { code: 'ISTANBUL_CHALLENGE',       name: '伊斯坦布尔之旅挑战赛',         category: 'TECH',     allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
  { code: 'TEMPELHOF_CHALLENGE',      name: '滕珀尔霍夫之旅挑战赛',         category: 'TECH',     allowedSegments: ['PRIMARY'] },
  { code: 'Z_TRAFFIC_PATTERN_BJ',     name: 'Z-本场五边争霸赛（北京首都机场）', category: 'TECH', allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
  { code: 'ENGINE_FAILURE_BJ',        name: '发动机失效返场着陆（北京首都机场）', category: 'TECH', allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
  { code: 'SU33_CARRIER_BASIC',       name: 'Su-33航母着舰2020 基础版',     category: 'TECH',     allowedSegments: ['PRIMARY'] },
  { code: 'SU33_CARRIER_ADVANCED',    name: 'Su-33航母着舰2020 高级版',     category: 'TECH',     allowedSegments: ['JUNIOR','SENIOR'] },
  { code: 'CJ6_TRAFFIC_PATTERN',      name: '初教六飞机起落航线',           category: 'TECH',     allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
  { code: 'J11_OBSTACLE',             name: '歼11飞机越障碍飞行',           category: 'TECH',     allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
  { code: 'COMMENTARY',               name: '解说口才',                     category: 'CULTURAL', allowedSegments: ['PRIMARY','JUNIOR','SENIOR'] },
];
```

### 16.3 附件类型 (EventAttachmentType)

```ts
const ATTACHMENT_TYPES = [
  { value: 'SAFETY_COMMITMENT', label: '参赛安全承诺书', required: false },
  { value: 'INSURANCE',         label: '赛事保险单',     required: false },
  { value: 'SUMMARY',           label: '报名信息汇总表', required: false },
  { value: 'OTHER',             label: '其他',           required: false },
];
```

### 16.4 状态机 (EventTeamStatus)

```ts
const TEAM_STATUS = {
  DRAFT:     { label: '草稿',     color: '#94a3b8' },
  SUBMITTED: { label: '待审核',   color: '#f59e0b' },
  APPROVED:  { label: '审核通过', color: '#10b981' },
  REJECTED:  { label: '已驳回',   color: '#ef4444' },
};
```

---

## 17. 文件清单 (实施时需新增/修改)

### 17.1 后端新增

```
backend/prisma/schema.prisma                                     [修改:新增 9 个 model + 5 个 enum]
backend/prisma/migrations/<timestamp>_add_event_registration/      [自动生成]
backend/prisma/seed.ts                                           [修改:新增 seedEventRegistration]
backend/src/config/env.ts                                        [修改:新增 EVENT_REGISTRATION_ENCRYPTION_KEY]
backend/src/services/eventRegistration/
  ├── idGenerator.ts          # 6 位 ID 颁发
  ├── encryption.ts           # AES-256-GCM
  ├── validators.ts           # 业务规则校验
  ├── teamService.ts          # 参赛单位 CRUD
  ├── memberService.ts        # 学员 CRUD + Excel 导入
  ├── instructorService.ts    # 教官 CRUD + 自动联想
  ├── attachmentService.ts    # 附件上传/删除
  ├── submissionService.ts    # 提交校验 + 状态机
  ├── reviewService.ts        # 后台审核
  ├── exportService.ts        # Excel 导出 (含异步任务)
  └── auditService.ts         # 审计写入
backend/src/routes/v1/eventRegistration.ts   [新增]
backend/src/routes/v1/admin/event.ts         [新增]
backend/src/middlewares/eventAuth.ts         [新增:6位ID验证中间件]
backend/src/middlewares/rateLimit.ts         [修改:加 event-registration 限频]
backend/src/validators/eventValidators.ts    [新增:zod schema]
backend/src/utils/crypto.ts                  [新增:AES-256-GCM 工具]
backend/src/scripts/exportWorker.ts          [新增:异步导出 worker (可选启动)]
```

### 17.2 前端新增

```
frontend/src/pages/
  Competitions.tsx                       [修改:在「赛事报名」tab 顶部嵌入 EventRegistrationCTA]
  EventRegistrationCreate.tsx            [新增]
  EventRegistrationLogin.tsx             [新增]
  EventRegistrationEdit.tsx              [新增]
frontend/src/pages/Admin.tsx             [修改:加 submenu]
frontend/src/pages/admin/EventTeams.tsx        [新增]
frontend/src/pages/admin/EventCompetitions.tsx [新增]
frontend/src/pages/admin/EventAudit.tsx        [新增]
frontend/src/services/api.ts             [修改:加 event-registration API]
frontend/src/services/eventExcel.ts              [新增:Excel 模板生成/解析]
frontend/src/hooks/useEventRegistration.ts       [新增:组合 hook]
frontend/src/hooks/useCountdown.ts              [新增:倒计时 hook]
frontend/src/components/event/
  ├── EventRegistrationCTA.tsx           [新增:嵌入 Competitions.tsx tab 顶部的横幅]
  ├── MemberFormDrawer.tsx
  ├── MemberTable.tsx
  ├── AttachmentUploader.tsx
  ├── StatusBadge.tsx
  └── IdCodeHighlight.tsx
frontend/src/utils/encryption-public.ts          [新增:不存,仅占位]
frontend/src/App.tsx                     [修改:加 /event-registration/* 子路由]
```

### 17.3 部署新增

```
nginx/nginx.conf                                    [修改:加限速 + body size]
scripts/deploy-event-registration.sh                [新增]
scripts/cleanup-orphan-attachments.ts               [新增:可选]
docs/赛事报名模块spec+.md                            [本文件]
```

### 17.4 package.json 新增依赖

**后端:**
- `exceljs` ^4.4.0 (Excel 生成/解析)

**前端:**
- `react-hook-form` ^7.54.0
- `@hookform/resolvers` ^3.10.0
- `exceljs` ^4.4.0 (前端模板下载)

---

## 18. 验收标准

### 18.1 功能验收

- [ ] 新建参赛单位 → 收到 6 位 ID
- [ ] 输入 6 位 ID 登录 → 加载完整报名单
- [ ] 添加学员 → 验证 2技术+1文化 + 学段限制
- [ ] 添加教官 → 同一单位教官自动联想
- [ ] 上传附件 (PDF/JPG/DOC/XLSX) → 列表显示
- [ ] 上传附件 (10MB+ 或 EXE) → 被拒
- [ ] 删除/替换附件 → 生效
- [ ] 提交报名 → 状态变 SUBMITTED
- [ ] 后台审核通过 → 学员锁定
- [ ] 后台驳回 + 备注 → 领队可见
- [ ] 领队修改被驳回内容 → 重新提交
- [ ] 批量导入学员 Excel → 返回错误行
- [ ] 批量导出 Excel → 一行一学员
- [ ] 重置 ID (管理员) → 旧 ID 失效,新 ID 生效,审计留痕
- [ ] 6 位 ID 错误超过 5 次/分 → 锁定 30 分钟
- [ ] 多端同时编辑 → 乐观锁 409

### 18.2 性能验收

- [ ] 创建参赛单位 P95 < 500ms
- [ ] 加载完整报名单 (含 30 学员) P95 < 800ms
- [ ] 提交报名 P95 < 1.5s
- [ ] Excel 导出 (100 行) 同步返回 < 3s
- [ ] Excel 导出 (1000 行) 异步任务 < 15s

### 18.3 安全验收

- [ ] 身份证号列表显示脱敏 (110101********1234)
- [ ] 后台可查看完整身份证号
- [ ] 暴力枚举 ID 被限频
- [ ] 附件 SVG 被拒绝
- [ ] 越权访问他人单位返回 404

---

## 19. 后续 V2 规划 (不在本次交付范围)

- 短信验证码登录 (领队手机)
- 邮件通知 (状态变更时)
- 比赛成绩录入与排名
- 学员报名多赛事支持
- 附件腾讯云 COS 存储
- 数据看板 (报名统计图表)

---

> 文档结束。如有疑问,请在 PR 中评论或联系模块负责人。
