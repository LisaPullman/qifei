-- 赛事报名模块：清理冗余唯一索引
-- 背景：原迁移创建了 (team_id, id_number_encrypted) UNIQUE，但 AES-256-GCM 随机 IV
--       让同一明文产生不同密文，该 UNIQUE 索引永远不会触发，仅占空间。
--       现在 id_number_hash 列上已有真正起作用的 UNIQUE 索引，故可清理原索引。
--
-- 注意：原迁移名 `20260916004959_add_event_registration_module` 不动——已有部署一旦跑过
--       就重复跳过。我们仅补充一次清理迁移，新部署会依次跑完本清理。

DROP INDEX IF EXISTS "event_team_members_team_id_id_number_encrypted_key";
DROP INDEX IF EXISTS "event_instructors_team_id_id_number_encrypted_key";
