-- 赛事报名模块：身份证 HMAC 指纹列 + 唯一索引
-- 背景：AES-256-GCM 随机 IV 让同一明文产生不同密文，
--       原 (team_id, id_number_encrypted) UNIQUE 永远不触发，
--       去重靠手动 decrypt+compare，存在并发竞态。
-- 方案：另存 HMAC-SHA256(id_number, key)，deterministic，加 UNIQUE。
--       服务层在做写入前用 hash 查重（O(1) 索引），并 SELECT ... FOR UPDATE
--       锁住 team 行，杜绝并发插入。

ALTER TABLE "event_team_members"
  ADD COLUMN "id_number_hash" TEXT;

ALTER TABLE "event_instructors"
  ADD COLUMN "id_number_hash" TEXT;

-- 既存数据兜底：旧记录 id_number_encrypted 可能用旧 key 加密，hash 列暂填 NULL，
-- 后续查询统一走"hash 列存在 + 查重"路径；NULL 不参与 UNIQUE，重复遗留数据靠后续
-- 重写脚本 / 人工清理。生产部署若已存在数据，需另写一次性脚本补齐 hash 列。

-- 同单位去重
CREATE UNIQUE INDEX "event_team_members_team_id_id_number_hash_key"
  ON "event_team_members"("team_id", "id_number_hash")
  WHERE "id_number_hash" IS NOT NULL;

CREATE UNIQUE INDEX "event_instructors_team_id_id_number_hash_key"
  ON "event_instructors"("team_id", "id_number_hash")
  WHERE "id_number_hash" IS NOT NULL;

-- 旧 (team_id, id_number_encrypted) UNIQUE 已无法实现去重（密文不重复 ⇒ 永不触发），
-- 保留它不消耗额外空间也没坏处，但已失去业务意义。如需清理可后续单独发迁移。
