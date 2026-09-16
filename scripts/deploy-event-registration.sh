#!/bin/bash
# ============================================================
# 赛事报名模块部署脚本（腾讯云 VPS / Ubuntu Server 24.04）
# 用法：bash scripts/deploy-event-registration.sh
# 前置：服务器已配置好 .env（含 EVENT_REGISTRATION_ENCRYPTION_KEY）
# ============================================================
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-/home/ubuntu/qifei}"
cd "$PROJECT_DIR"

echo "==> [1/6] 检查赛事报名加密密钥"
if [ -z "${EVENT_REGISTRATION_ENCRYPTION_KEY:-}" ] && ! grep -q "^EVENT_REGISTRATION_ENCRYPTION_KEY=.\+" .env; then
  echo "❌ .env 缺少 EVENT_REGISTRATION_ENCRYPTION_KEY"
  echo "   生成：openssl rand -base64 32"
  exit 1
fi

echo "==> [2/6] 拉取最新代码（如使用 git 部署）"
git pull --ff-only 2>/dev/null || echo "   （非 git 部署或本地已是最新，跳过）"

echo "==> [3/6] 数据库迁移（含赛事报名 9 张表）"
sudo docker compose run --rm backend npx prisma migrate deploy

echo "==> [4/6] 重新构建并启动 backend（新 schema + 导出 worker）"
sudo docker compose up -d --build backend

echo "==> [5/6] 重新构建 frontend（CTA 横幅 + 领队三页 + 后台子菜单）"
sudo docker compose up -d --build frontend

echo "==> [6/6] 健康检查"
sleep 8
curl -sf http://localhost:4000/health | python3 -m json.tool || {
  echo "❌ 健康检查失败，查看日志：docker compose logs -f backend"
  exit 1
}
echo
echo "✅ 部署完成。验证："
echo "   前台入口   http://<服务器IP>/competitions"
echo "   后台管理   http://<服务器IP>/admin-login → 侧边栏「赛事报名」"
echo "   示例赛事   docker compose exec -e SEED_EVENT_REGISTRATION=true backend npx ts-node-dev --transpile-only prisma/seed.ts"

# ------------------------------------------------------------
# 回滚预案（出问题时手动执行）：
#   DB:   npx prisma migrate resolve --rolled-back <migration_name>
#   应用: docker compose up -d --build （切回上一个 git commit 后重建）
#   附件: ./data/uploads/event-attachments/ 不随部署删除，见 cleanup 脚本
# ------------------------------------------------------------
