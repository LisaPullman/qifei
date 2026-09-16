-- migrate:disable-transaction
-- 原因：PostgreSQL 不允许 ALTER TYPE ... ADD VALUE 在事务块内执行。
-- Prisma 默认将迁移包在事务中，需要在迁移文件第一行标记 -- migrate:disable-transaction。
-- 赛事报名模块审计：增加 EXPORT_REQUESTED 枚举值。
-- 背景：之前 exportService 复用 STATUS_CHANGED + teamId=0 + payload.action='EXPORT'
-- 写审计造成语义错配（前台查"status changed"的 team 会污染、且 action 字段不在 enum 内）。
-- 方案：新增 EXPORT_REQUESTED 值，导出请求/完成/失败都用它（payload 区分阶段）。

ALTER TYPE "EventAuditAction" ADD VALUE IF NOT EXISTS 'EXPORT_REQUESTED';
