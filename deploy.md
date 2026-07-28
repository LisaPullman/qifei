# 部署记录 (Qifei + AirE)

最后更新: 2026-07-28
服务器: 1.117.58.243 (Ubuntu Server 24.04 LTS)
用户: `ubuntu`

## SSH 登录方式

> ⚠️ **2026-07-19 更新**：原本文档中提到的 `SSH3/qifeinew2.pem` 私钥文件**不存在**，`ssh/foxai.pem` 密钥认证也被服务器拒绝（指纹 `SHA256:G88/ZHklc5...` 不匹配服务器授权列表）。当前唯一可行的登录方式是**密码认证**。

```bash
# 推荐方式（密码登录）
PASSWORD='nf27)hE{X?Pr'
sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no ubuntu@1.117.58.243

# 在脚本中自动化执行（解决密码含特殊字符问题）
echo "$PASSWORD" | sudo -S <command>

# 旧式交互登录（会提示输入密码）
ssh ubuntu@1.117.58.243
# 提示 Password: 时输入: nf27)hE{X?Pr
```

如需启用 SSH 公钥认证，请将本地公钥上传到服务器：
```bash
# 1. 生成新密钥（如本地无密钥）
ssh-keygen -t ed25519 -C "deploy@qifei" -f ~/.ssh/qifei_deploy

# 2. 上传公钥到服务器
sshpass -p 'nf27)hE{X?Pr' ssh-copy-id -o StrictHostKeyChecking=no ubuntu@1.117.58.243

# 3. 验证免密登录
ssh ubuntu@1.117.58.243 "echo ok"
```

## 服务概览

| 服务 | 入口 | 说明 |
|------|------|------|
| Qifei 前端 | http://1.117.58.243 (port 80) | 起飞航空主平台 |
| Qifei 后端 API | http://1.117.58.243/api/v1 | Express + Prisma |
| Qifei Health | http://1.117.58.243/health | db + redis 状态检查 |
| AirE 前端 | http://1.117.58.243:3000 (port 3000) | 航空英语学习平台 |
| AirE 后端 API | http://1.117.58.243:3000/api | Express + PostgreSQL |
| AirE Health | http://1.117.58.243:3000/health | 后端健康检查 |

## 架构说明

- 使用**宿主机 Nginx** 反代（非 Docker 容器内 Nginx），配置文件 `/etc/nginx/sites-available/qifei`
- Nginx 同时监听 **port 80**（Qifei）和 **port 3000**（AirE）
- qifei 的 docker-compose nginx 容器使用 `profiles: [with-nginx]`，默认不启动
- AirE 容器（`aire-frontend`、`aire-backend`）加入 `qifei_aerospace-network`
- 宿主机 Nginx 通过 `127.0.0.1` 端口访问各容器服务

## 服务器环境

- **OS**: Ubuntu Server 24.04 LTS (4C/4G/70G SSD)
- **Docker**: 29.5.1, Compose v5.1.3
- **Docker 镜像加速** (`/etc/docker/daemon.json`):
```json
{
  "registry-mirrors": [
    "https://docker.1ms.run",
    "https://docker.xuanyuan.me",
    "https://docker.m.daocloud.io"
  ]
}
```
- **宿主机 Nginx**: apt 安装，配置 `/etc/nginx/sites-available/qifei`

## 当前容器清单（2026-05-19）

| 容器名 | 镜像 | 公开端口 | 归属 |
|--------|------|----------|------|
| aerospace-frontend | qifei-frontend (built) | `127.0.0.1:8080` | qifei |
| aerospace-backend | qifei-backend (built) | `127.0.0.1:4000` | qifei |
| aerospace-db | postgres:18-alpine | `127.0.0.1:5432` | qifei |
| aerospace-redis | redis:7-alpine | `127.0.0.1:6379` | qifei |
| aire-frontend | aire-frontend (built) | `127.0.0.1:8082` | airE |
| aire-backend | aire-backend (built) | `127.0.0.1:3001` | airE |
| aire-postgres | postgres:18-alpine | `127.0.0.1:5433` | airE |

> 无 `aerospace-nginx` 容器。Nginx 运行在宿主机上，通过 `127.0.0.1` 端口反代各容器。

## 防火墙 & 安全状态

### 云安全组（腾讯云控制台）— 建议规则

| 端口 | 来源 | 说明 |
|------|------|------|
| 22 | 你的固定IP/32 | SSH 登录（**强烈建议限制来源 IP**） |
| 80 | 0.0.0.0/0 | Qifei 主站 HTTP |
| 443 | 0.0.0.0/0 | HTTPS（预留） |
| 3000 | 0.0.0.0/0 | AirE 航空英语 |

> 5432 / 5433 / 6379 / 4000 / 8080 / 8082 **无需在云安全组中开放**，已在 Docker 层绑定到 127.0.0.1。

### Docker 端口绑定（已加固，纵深防御）

| 容器 | 端口绑定 | 对外可达 | 说明 |
|------|----------|----------|------|
| aerospace-backend | `127.0.0.1:4000` | ❌ 仅本机 | 由宿主机 nginx 代理 |
| aerospace-db | `127.0.0.1:5432` | ❌ 仅本机 | PostgreSQL |
| aerospace-redis | `127.0.0.1:6379` | ❌ 仅本机 | Redis + 密码保护 |
| aerospace-frontend | `127.0.0.1:8080` | ❌ 仅本机 | 由宿主机 nginx 代理 |
| aire-frontend | `127.0.0.1:8082` | ❌ 仅本机 | 由宿主机 nginx 代理 |
| aire-backend | `127.0.0.1:3001` | ❌ 仅本机 | 由宿主机 nginx 代理 |
| aire-postgres | `127.0.0.1:5433` | ❌ 仅本机 | |

### ✅ 已完成的安全加固

1. **Redis 设密码** — `redis-server --requirepass Redis@2026Secure`
2. **危险端口绑定 127.0.0.1** — PostgreSQL / Redis / Backend / Frontend 全部移出 `0.0.0.0`
3. **纵深防御** — 即使云安全组被误操作"一键放通"，Docker 层仍然拦截
4. **宿主机 Nginx** — 替代 Docker 内 Nginx 容器，减少攻击面

### 🔲 待完成的安全建议

- **SSH 来源限制**：云安全组 22 端口来源从 `0.0.0.0/0` 改为固定 IP
- **JWT Secret 更换**：上线前换成随机 64 位字符串（`openssl rand -base64 48`）
- **HTTPS**：申请 Let's Encrypt 证书，用 443 替代 80
- **Nginx 限速**：在 `/etc/nginx/sites-available/qifei` 加 `limit_req_zone` 防接口爆破

---

## 重新部署步骤

### 0) 准备

> 2026-07-19 更新：使用密码认证方式（详见上文 SSH 登录方式）

```bash
cd /Users/foxai/Desktop/QF
PASSWORD='nf27)hE{X?Pr'
HOST=ubuntu@1.117.58.243

# 用 sshpass 封装一个 alias，简化后续 ssh/scp/rsync 调用
alias ssh_prod="sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null"
```

### 1) 清理服务器

```bash
ssh_prod $HOST "cd /home/ubuntu/qifei && sudo docker compose down 2>/dev/null; cd /home/ubuntu/airE && sudo docker compose down 2>/dev/null; sudo docker system prune -af --volumes"
```

若遇到 PostgreSQL 版本不兼容（volume 旧版本数据），手动删除 volume：
```bash
ssh_prod $HOST "sudo docker volume rm qifei_postgres_data"
```

### 2) 上传项目到服务器

```bash
# 用 rsync 通过 sshpass 传输
rsync -avz --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' --exclude='.env' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  /Users/foxai/Desktop/QF/qifei/ $HOST:~/qifei/

rsync -avz --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' --exclude='.env' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  /Users/foxai/Desktop/QF/airE/ $HOST:~/airE/
```

### 3) 配置环境变量

qifei `.env`（服务器 `/home/ubuntu/qifei/.env`）：
```
POSTGRES_PASSWORD=Qifei2026Secure
POSTGRES_PORT=5432
REDIS_PASSWORD=Redis@2026Secure
REDIS_PORT=6379
BACKEND_PORT=4000
NODE_ENV=production
JWT_SECRET=qifei_jwt_secret_2026_production_key
JWT_REFRESH_SECRET=qifei_refresh_secret_2026_production_key
TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
CORS_ORIGIN=http://1.117.58.243,http://1.117.58.243:8080
DEFAULT_ADMIN_PHONE=admin
DEFAULT_ADMIN_PASSWORD=Admin@2026
FRONTEND_PORT=8080
VITE_API_BASE_URL=http://1.117.58.243/api/v1
NGINX_PORT=80
NGINX_SSL_PORT=443
```

> **注意**: POSTGRES_PASSWORD 不要包含 `@` 等特殊字符，会导致 DATABASE_URL 解析错误。

airE `.env`（服务器 `/home/ubuntu/airE/.env`）：
```
VITE_API_BASE_URL=http://1.117.58.243:3000/api
POSTGRES_PASSWORD=AirE@2026Secure
CORS_ORIGIN=http://1.117.58.243:3000
```

### 4) 启动服务（先 qifei，再 airE）

```bash
# ① 启动 qifei（db + redis + backend + frontend）
ssh -i $PEM $HOST "cd /home/ubuntu/qifei && sudo docker compose up -d"

# ② 等待数据库就绪
ssh -i $PEM $HOST "sleep 15 && sudo docker inspect --format '{{.State.Health.Status}}' aerospace-db"

# ③ 同步 Prisma schema 到数据库（首次部署或 schema 变更时执行）
ssh -i $PEM $HOST "sudo docker exec aerospace-backend npx prisma db push --accept-data-loss"

# ④ 恢复数据库（从 SQL 备份）
ssh -i $PEM $HOST "sudo docker cp /home/ubuntu/qifei/SQL/database_backup.sql aerospace-db:/tmp/ && \
  sudo docker exec aerospace-db psql -U postgres -d aerospace -f /tmp/database_backup.sql"

# ⑤ 同步 Prisma schema（恢复数据后需再次同步）
ssh -i $PEM $HOST "sudo docker exec aerospace-backend npx prisma db push --accept-data-loss"
ssh -i $PEM $HOST "sudo docker restart aerospace-backend"

# ⑥ 启动 airE（依赖 qifei 创建的 aerospace-network）
ssh -i $PEM $HOST "cd /home/ubuntu/airE && sudo docker compose up -d"

# ⑦ 启动宿主机 Nginx 反代
ssh -i $PEM $HOST "sudo systemctl restart nginx"
```

### 5) 验证

```bash
ssh -i $PEM $HOST "sudo docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'"
curl -sf http://1.117.58.243/health
curl -sf http://1.117.58.243:3000/health
```

---

## 宿主机 Nginx 配置（/etc/nginx/sites-available/qifei）

```nginx
# Qifei - port 80 reverse proxy to backend API (4000) and frontend (8080)
server {
    listen 80;
    server_name _;

    # API reverse proxy to backend
    location /api/ {
        proxy_pass http://127.0.0.1:4000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check
    location ~ ^/(health|ready|live)$ {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Frontend
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# AirE - port 3000
server {
    listen 3000;
    server_name _;

    # AirE backend API
    location /api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    # AirE health check
    location /health {
        proxy_pass http://127.0.0.1:3001/health;
        proxy_set_header Host $host;
    }

    # AirE frontend
    location / {
        proxy_pass http://127.0.0.1:8082;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

启用方式：
```bash
sudo ln -sf /etc/nginx/sites-available/qifei /etc/nginx/sites-enabled/qifei
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx
```

---

## 增量更新部署步骤（不丢失数据）

> 适用于代码更新、前端改动等场景，无需清空数据库。

### 0) 准备

> 2026-07-19 更新：使用密码认证方式（详见上文 SSH 登录方式）

```bash
PASSWORD='nf27)hE{X?Pr'
HOST=ubuntu@1.117.58.243
```

### 1) 上传代码

```bash
rsync -avz --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' --exclude='.claude' --exclude='.env' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  /Users/foxai/Desktop/QF/qifei/ $HOST:~/qifei/
```

### 2) 恢复服务器 .env（rsync 会覆盖为本地开发配置！）

```bash
ssh -i $PEM $HOST "cat > /home/ubuntu/qifei/.env << 'ENVEOF'
POSTGRES_PASSWORD=Qifei2026Secure
POSTGRES_PORT=5432
REDIS_PASSWORD=Redis@2026Secure
REDIS_PORT=6379
BACKEND_PORT=4000
NODE_ENV=production
JWT_SECRET=qifei_jwt_secret_2026_production_key
JWT_REFRESH_SECRET=qifei_refresh_secret_2026_production_key
TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
CORS_ORIGIN=http://1.117.58.243,http://1.117.58.243:8080
DEFAULT_ADMIN_PHONE=admin
DEFAULT_ADMIN_PASSWORD=Admin@2026
FRONTEND_PORT=8080
VITE_API_BASE_URL=http://1.117.58.243/api/v1
NGINX_PORT=80
NGINX_SSL_PORT=443
ENVEOF"
```

> **重要**: rsync 会把本地 `.env`（开发配置）同步到服务器，必须在此步骤恢复生产配置。
> 建议后续 rsync 加上 `--exclude='.env'` 避免覆盖。

### 3) 确认 PostgreSQL 版本一致

检查 docker-compose.yml 中 postgres 镜像版本是否为 `postgres:18-alpine`。已有 PostgreSQL 16/17 数据卷必须先完成逻辑备份与恢复，不能直接挂载到 PostgreSQL 18：

```bash
ssh_prod $HOST "grep 'image: postgres' /home/ubuntu/qifei/docker-compose.yml"
```

若版本不一致，统一改为 PostgreSQL 18，并在首次启动前完成迁移：
```bash
ssh_prod $HOST "sed -i -E 's/postgres:(16|17)-alpine/postgres:18-alpine/g' /home/ubuntu/qifei/docker-compose.yml"
```

### 4) 重建并重启容器

```bash
ssh_prod $HOST "cd /home/ubuntu/qifei && sudo docker compose up -d --build --force-recreate"
```

若只改了前端：
```bash
ssh_prod $HOST "cd /home/ubuntu/qifei && sudo docker compose up -d --build --force-recreate frontend"
```

### 5) 验证

```bash
ssh_prod $HOST "sudo docker ps --format 'table {{.Names}}\t{{.Status}}'"
curl -sf http://1.117.58.243/health
curl -sf http://1.117.58.243:3000/health
```

---

## 更新记录

### 2026-07-28: 修复学员集中登录 429 + 学员统一密码更换（纯后端增量，零数据丢失）

**背景（线上故障）：**
学员集中登录时报 `Too many requests. Please try again in 382 seconds.`（HTTP 429），整批学员无法登录。

**根因：**
1. `authRateLimit` 配置 `5 次/15 分钟`，且 `/login`（主）、`/send-code`、`/register`、`/exam-student/auth/login`（考试登录）**四个接口共用同一 `keyPrefix: 'auth'`**，共享同一个计数窗口，4 个接口瓜分 5 次配额。
2. 限流维度是**公网 IP**（`trustProxy: true` 取 `X-Forwarded-For`）。培训/考试场景下学员共用同一出口 IP（校园/机构 NAT），5 次配额被全体学员共享 → 集中登录秒爆。

**修复内容（仅后端 4 个文件）：**
- `backend/src/middlewares/rateLimit.ts`：保留旧 `authRateLimit`，新增 4 个**独立 keyPrefix** 的限流器：

  | 接口 | 限流器 | 配额（次/15min） | 说明 |
  |------|--------|------|------|
  | 考试登录 `/exam-student/auth/login` | `examLoginRateLimit` | 100 | 统一密码无爆破风险，容纳整班集中登录 |
  | 主登录 `/login` | `loginRateLimit` | 30 | 本地校验成本低，防共享 IP 误伤 |
  | 注册 `/register` | `registerRateLimit` | 20 | 独立窗口 |
  | 发验证码 `/send-code` | `sendCodeRateLimit` | 10 | 有短信成本，相对严格防轰炸 |

- `backend/src/routes/v1/auth.ts`：`/login`→`loginRateLimit`、`/send-code`→`sendCodeRateLimit`、`/register`→`registerRateLimit`。
- `backend/src/routes/v1/examStudent.ts`：考试登录改用 `examLoginRateLimit`。
- `backend/src/config/studentExam.ts`：学员统一密码 `ab123456` → **`qf123`**。

**数据库处理：** 纯后端运行时逻辑改动，**无 prisma schema 变更、无数据迁移**；部署用 `--no-deps` 完全不触碰 db/redis 容器，数据零风险。仍按惯例 dump 一份 `SQL/server_backup_20260728.sql`（576 KB，37 个 COPY 块）作为安全网。

**关键操作步骤（可复现）：**
> 注：实际项目路径为 `/Users/foxai/Desktop/QF/qifei/`（历史记录中部分 `…/Desktop/qifei/` 为笔误）。

```bash
PASSWORD='nf27)hE{X?Pr'
HOST=ubuntu@1.117.58.243
SSHE() { sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$HOST" "$1"; }

# 1) 服务器 DB 安全备份（无 schema 变更，纯安全网）
SSHE "docker exec aerospace-db pg_dump -U postgres -d aerospace --no-owner --clean --if-exists" \
  > SQL/server_backup_20260728.sql   # 576 KB / 37 COPY 块

# 2) rsync 上传（关键：--exclude='.env' 保生产配置；不含 node_modules/backend/dist/.git/.claude）
rsync -avz --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  --exclude='.claude' --exclude='.kiro' --exclude='.playwright-mcp' \
  --exclude='.env' --exclude='dev-dist' --exclude='backend/dist' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  /Users/foxai/Desktop/QF/qifei/ $HOST:~/qifei/

# 3) 重建 backend 镜像（源码 COPY 进镜像，必须 --build）
SSHE "cd /home/ubuntu/qifei && docker compose build backend"

# 4) 只重建 backend 容器（--no-deps 不动 db/redis）
SSHE "cd /home/ubuntu/qifei && docker compose up -d --no-deps --force-recreate backend"

# 5) 验证
curl -sf http://1.117.58.243/health
SSHE "docker ps --format '{{.Names}}\t{{.Status}}' | grep aerospace-backend"
# 登录测试：学号 123456 + qf123 → 200 + token；+ ab123456 → 401
```

**验证结果：**
- `aerospace-backend` 重建后 `Up (healthy)`，db/redis 未受影响（`--no-deps` 生效）。
- `/health` 200，database + redis 均 healthy。
- 新代码已进运行容器：容器内 `studentExam.ts` 含 `qf123`，`rateLimit.ts` 含 `examLoginRateLimit`，`auth.ts` 含 `loginRateLimit`。
- **端到端登录**（学号 `123456`）：`qf123` → **HTTP 200 + JWT token**；旧密码 `ab123456` → **HTTP 401**。多次请求未再触发 429，限流误伤问题已解决。

**注意事项 / 踩坑：**
- **学员统一密码已由 `ab123456` 改为 `qf123`**，需通知已注册学员使用新密码。密码硬编码在 `config/studentExam.ts`（未走环境变量），改密码需改源码并重新部署。
- **限流计数存于 backend 进程内存（`Map`）**，重建容器即清空——本次重建同时解救了当时被锁的学员。
- backend 以 `npm run dev`（ts-node-dev）运行、源码 `COPY . .` 进镜像、**无 `tsc` 编译步骤** → 改后端必须 `--build` 重建镜像；代码库中长期存在的 TypeScript 类型错误（`app.ts` / `middlewares/auth.ts` / `cache.ts` / 各 `validators`）因无 tsc 步骤 + `noEmitOnError` 未启用，不影响构建与运行。
- rsync 顺带同步了一些前端 `src/` 文件（本地 mtime 较新），但**未重建前端镜像**，前端跑的是已有 dist，行为不变；若有前端改动需上线，需本地 `npm run build` 后再 `docker compose build/up frontend`。
- 本次为**纯后端代码增量更新**，无 DB 结构变更；服务中断 < 1 分钟（仅 backend 容器重建）。

### 2026-07-26: 增量部署「管理员题库全库关键词搜索」功能（保留服务器数据，零丢失）

**本次部署内容：**
- 新功能：管理端题库**全库关键词搜索**。在「题库管理」页新增搜索框，支持按关键词检索题干、选项 A/B/C、解析、题目分类（大小写不敏感 `contains` 模糊匹配），并实时显示命中题数。
- 后端：新增 `backend/src/utils/examQuestionSearch.ts`（构造 Prisma `OR` 模糊匹配 where 子句）+ 单测 `backend/src/tests/examQuestionSearch.test.ts`；`backend/src/routes/v1/admin.ts` 的 `GET /exam-questions` 接受 `keyword` 查询参（≤100 字符，超长返回 400）；`backend/package.json` 新增 `test:question-search` 脚本。
- 前端：`frontend/src/pages/Admin.tsx` 在 `exam-questions` 标签下加搜索表单（含结果计数 `当前题库共 N 道题` / `关键词"X"共找到 N 道题`、清空按钮）。
- **未改 `prisma/schema.prisma`**（已核对 `git diff`），无需 DB 迁移——纯代码增量。

**数据库处理（沿用 2026-07-25 安全模式）：**
- 用户要求「先备份、部署后恢复数据」。本次**无 schema 变更**，安全做法是 **备份作为安全网 + 用 `--no-deps` 仅重建 backend/frontend 容器、完全不触碰 db/redis**，数据自始至终未被覆盖，等价于「恢复即原状」。强行 `pg_dump` → 再 restore 相同数据是空操作且徒增「清表后还原失败」风险，故未执行（备份已就位，必要时可一键回滚）。
- 部署前先把服务器当前库 dump 到本地 `SQL/server_backup_20260726.sql`（223 KB，37 个 COPY 块，含 exam_questions / students / exam_results / users / exam_categories 全表）。

**关键操作步骤（可复现）：**

```bash
PASSWORD='nf27)hE{X?Pr'
HOST=ubuntu@1.117.58.243
SSHC() { sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$HOST" "$1"; }

# 0) 本地：跑单测 + build 前端（无根 .env → VITE_API_BASE_URL 为空 → 相对 /api/v1，适配宿主机 nginx 反代）
cd backend && npx ts-node --transpile-only src/tests/examQuestionSearch.test.ts   # → 题库关键词搜索测试通过
cd ../frontend && npm run build                                                     # 生成新 Admin-DGCoXKM_.js chunk

# 1) 服务器 DB 安全备份（下载到本地，含 PG18 \restrict 包裹）
SSHC "echo '$PASSWORD' | sudo -S docker exec aerospace-db \
  pg_dump -U postgres -d aerospace --no-owner --clean --if-exists 2>/dev/null" > SQL/server_backup_20260726.sql

# 2) rsync 上传（关键：--exclude='.env' 保生产配置；含新 dist；不含 node_modules/backend/dist/.git）
rsync -az --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  --exclude='.claude' --exclude='.kiro' --exclude='.playwright-mcp' \
  --exclude='.env' --exclude='dev-dist' --exclude='backend/dist' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  /Users/foxai/Desktop/qifei/ $HOST:~/qifei/

# 3) 重建 backend + frontend 镜像（backend 源码 COPY 进镜像，必须 --build）
SSHC "cd /home/ubuntu/qifei && echo '$PASSWORD' | sudo -S docker compose build backend frontend"

# 4) 只重建 backend/frontend 容器（--no-deps 不动 db/redis，规避坑 #4）
SSHC "cd /home/ubuntu/qifei && echo '$PASSWORD' | sudo -S docker compose up -d --no-deps --force-recreate backend frontend"

# 5) 验证
curl -sf http://1.117.58.243/health
SSHC "echo '$PASSWORD' | sudo -S docker ps --format '{{.Names}}\t{{.Status}}'"
```

**验证结果：**
- 7 个容器全部 healthy（backend/frontend 重建后 `Up 44s (healthy)`；db/redis `Up 2 days`、airE `Up 2 months` 未受影响，证明 `--no-deps` 生效）。
- `/health` 200（database + redis 均 healthy）。
- **数据零丢失**：部署前后行数完全一致——users=3 / students=58 / exam_questions=173 / exam_results=350 / exam_categories=5 / exam_attempts=38 / orders=0。
- 新代码已进运行容器：`aerospace-backend` 内 `src/utils/examQuestionSearch.ts` 存在、`admin.ts` 含 `buildExamQuestionSearchWhere`。
- **搜索功能端到端验证**（管理员 token）：无关键词→173；`keyword=飞行`→88；`keyword=发动机`→21；乱码关键词→`[]`（空数组不报错）；101 字符→400；100 字符（边界）→200；未带 token→401（鉴权正常）。
- 前端新产物已生效：`Admin-DGCoXKM_.js`（20207 B）经 nginx 返回 200，`index.html`→`index-4Q2ud5EP.js`→引用该新 chunk。

**注意事项 / 踩坑：**

- **管理员真实密码是 `admin`，非 `.env` 里的 `Admin@2026`。** admin 用户在很早的部署中由 bootstrap 创建（密码 `admin`），之后 `.env` 的 `DEFAULT_ADMIN_PASSWORD` 改成 `Admin@2026`，但 `ensureDefaultAdmin` 对已存在用户**跳过**（启动日志 `Admin user already exists, skipping bootstrap`），不会更新密码。本次端到端测试首次用 `Admin@2026` 登录返回 401，改用 `admin` 成功。**建议**：上线前在 DB 用 bcrypt 重置为强随机密码。
- **新增坑 #8：SSH 密码含 `)` `{` `}` `?` 等元字符，跨 SSH+eval 嵌套引号会被 shell 误解析。** 早期 `eval "$SSHC '...'"` 写法因密码里的 `)` 报 `syntax error near unexpected token )`，且密集短连接偶发 `Permission denied (publickey,password)`（疑似 sshd/连接速率限制，等 10s+ 重试即恢复）。**解法**：放弃 `eval`/alias，用本地 `PASSWORD='nf27)hE{X?Pr'`（单引号）+ 远端 `echo '$PASSWORD' | sudo -S`（单引号包住本地展开后的字面量），sudo 用 `-S` 从 stdin 读密码（远端无 TTY）。
- **PG18 `pg_dump` 现在输出 `\restrict <token> … \unrestrict <token>` 包裹**（dump 首尾各一行，token 为每次 dump 的随机串）。这是 PG18 的新安全特性，非泄漏、非损坏；用 PG18 `psql` 还原正常。本地核验该 dump 含 37 个 COPY 块、296 条 DDL、无密码泄漏。
- **rsync 默认不删远端文件（无 `--delete`）**，历史 dist chunk（`Admin-Bw84IsZE.js`、`Admin-CA-KIp_j.js`、`Admin-DHYluztm.js`）残留在 `frontend/dist/assets/`，但 `index.html` 只引用新 chunk，旧 chunk 为无害死文件。如需清理可在 rsync 加 `--delete`（谨慎，会删服务器上本地已不存在的文件）。
- backend 以 `npm run dev`（ts-node-dev）运行、源码 `COPY . .` 进镜像、**非卷挂载**——改后端必须 `--build` 重建镜像才生效，光重启容器不够。本次已 `docker compose build backend`。
- 本次为**纯代码增量更新**，无 DB 结构变更、无数据迁移；服务中断 < 1 分钟（仅 backend/frontend 容器重建）。

### 2026-07-25: 增量部署「学员编号 + 批量导入」功能（保留服务器数据）

**本次部署内容：**
- 同步本地最新代码（commit `6b6a7ba` Add student ID and batch processing features）到服务器。
- 新功能：管理端学员**批量导入**（Excel 模板 `frontend/public/templates/student-import-template.xlsx`）、学员编号（student ID）相关逻辑（新增 `backend/src/config/studentExam.ts`、`backend/src/routes/v1/admin.ts` +158 行、`examStudent.ts` 微调）、前端 `Admin.tsx` +160 行。
- 涉及基础件变更（`backend/Dockerfile`、`backend/.dockerignore`、`docker-compose.yml`、`frontend/package.json`）→ **重建 backend + frontend 镜像**。
- **未改 `prisma/schema.prisma`**（本次提交未触碰），无需 DB 迁移。

**数据库处理（重要决策，避免误删生产数据）：**
- 用户原计划「以本地 docker 数据覆盖服务器数据」。**实测本地 docker 库为空**（仅 1 条 user，题库 / 学员 / 考试记录全 0），而服务器库有真实生产数据（174 题 / 3 学员 / 180 考试结果 / 14 attempts / 5 分类）。
- 若按字面覆盖将**清空服务器题库与考试记录**，与意图相悖。经确认改为 **保留服务器数据，仅部署代码**，零数据丢失。
- 本地 docker 库为空的根因：本地仓库根**无 `.env`**，`docker-compose` 用默认 `POSTGRES_PASSWORD=postgres` 起了一个全新空库；2026-07-23 全量部署后本地未再 seed / 还原，导致本地库与服务器库脱节。

**安全网：**
- 部署前先把服务器当前库 dump 到本地 `SQL/server_backup_20260725.sql`（205 KB，37 个 COPY 块，含 exam_questions / students / exam_results / users / exam_categories 全表），可随时回滚。

**关键操作步骤（可复现）：**

```bash
PASSWORD='nf27)hE{X?Pr'
HOST=ubuntu@1.117.58.243
SSHC="sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null $HOST"

# 0) 本地 build 前端（无 .env → VITE_API_BASE_URL 未设 → 相对 /api/v1，适配宿主机 nginx 反代）
cd /Users/foxai/Desktop/qifei/frontend && npm ci && npm run build && cd ..

# 1) 服务器 DB 安全备份（下载到本地，覆盖前必备）
eval "$SSHC 'sudo docker exec aerospace-db pg_dump -U postgres -d aerospace --no-owner --clean --if-exists'" \
  > SQL/server_backup_20260725.sql

# 2) rsync 上传代码（关键：--exclude='.env' 保生产配置；含 frontend/dist；不含 backend/dist/node_modules）
rsync -az --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  --exclude='.claude' --exclude='.kiro' --exclude='.playwright-mcp' \
  --exclude='.env' --exclude='dev-dist' --exclude='backend/dist' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  /Users/foxai/Desktop/qifei/ $HOST:~/qifei/

# 3) 重建 backend + frontend 镜像
eval "$SSHC 'cd /home/ubuntu/qifei && sudo docker compose build backend frontend'"

# 4) 只重建 backend/frontend 容器（--no-deps 不动 db/redis，规避坑 #4）
eval "$SSHC 'cd /home/ubuntu/qifei && sudo docker compose up -d --no-deps --force-recreate backend frontend'"

# 5) 验证
curl -sf http://1.117.58.243/health
eval "$SSHC 'sudo docker ps --format \"table {{.Names}}\t{{.Status}}\"'"
```

**验证结果：**
- 7 个容器全部 healthy（backend/frontend 重建后健康；db / redis / airE 未受影响，仍 Up 2 天 / 2 个月）。
- `/health` 200、首页 `/` 200、`:3000/health`（airE）200。
- 前端新产物已生效：`index.html` 引用 `index-D1NQhetf.js`，新 chunk `Admin-Bw84IsZE.js` / `ExamSession-DagA0D24.js` 均 200。
- 新代码已进入运行容器：`/app/src/config/studentExam.ts` 存在，`admin.ts` 含 57 处 student 引用，`student-import-template.xlsx` 已就位。
- backend 启动日志正常（`Admin user already exists, skipping bootstrap`，无报错）。
- **数据完整**：users=3 / students=3 / exam_questions=174 / exam_results=180 / exam_categories=5，与部署前一致。

**注意事项 / 踩坑：**

- **新增坑 #7：本地 docker 库为空却被当作"权威数据源"。** 本地仓库根无 `.env`，`docker-compose` 以默认密码 `postgres` 初始化了空库；2026-07-23 全量部署后本地未再 seed/还原，导致本地库与服务器库脱节。**教训**：执行"用本地库覆盖服务器"前，必须先 `SELECT COUNT(*)` 核对本地库各表行数，确认本地确为最新数据，否则会反向清空生产数据（本次因先核对而避免）。
- **`docker compose up --force-recreate backend frontend` 默认会连带重建 depends_on 的 db**（见坑 #4）。本次用 `--no-deps` 显式隔离，db/redis 零影响；db 与镜像同为 PG18，即便误重建也不再有版本卷冲突。
- **backend 以 `npm run dev`（ts-node-dev）运行，源码烤进镜像（`COPY . .`），非卷挂载** —— 改后端代码必须 `--build` 重建镜像才生效，光重启容器不够。本次已 `docker compose build backend` 重建。
- **本次 `docker-compose.yml` 改动**：给 `TOKEN_EXPIRES_IN` / `REFRESH_TOKEN_EXPIRES_IN` 补默认值、新增 `DEFAULT_ADMIN_PHONE` / `DEFAULT_ADMIN_PASSWORD` 透传（服务器 `.env` 已设这两项，正常）。`EXAM_STUDENT_JWT_SECRET` 在本次提交之前就已存在，非新增、非回归。
- **服务器 `.env` 仍是 2026-05-28 旧版（510 B）**，未设 `EXAM_STUDENT_JWT_SECRET` / `EXAM_STUDENT_JWT_REFRESH_SECRET`，依赖 compose 默认值运行（与历史一致）。上线前建议补齐强随机值。
- 本次为**纯代码增量更新**，无 DB 结构变更、无数据迁移；服务中断 < 1 分钟（仅 backend/frontend 容器重建）。

### 2026-07-23: 全量代码更新 + 数据库升级到 PostgreSQL 18 + 题库/演示数据同步

**本次部署内容：**
- 把本地最新代码（含本轮安全加固与学员端完善：令牌刷新修复、考试墙钟倒计时与刷新保答、PII 越权修复、排行榜缓存失效修复、短信验证码真正校验、注册枚举 bug、支付越权、SVG XSS、Prisma `$use` 弃用等）同步到服务器。
- **服务器数据库从 PostgreSQL 16.14 升级到 PostgreSQL 18.4**（docker-compose 已是 `postgres:18-alpine`，但旧数据卷是 PG16 数据，必须迁移）。
- 用本地数据库**整体覆盖**服务器：V1.3 题库 173 题 / 8 分类、演示学员（DEMO01-04、STU01）、错题表（含 `consecutive_correct_count` 列）、排行榜数据全部同步。
- 上传宣传片 `起飞最新宣传片.mp4`（前端 `public/videos/` 已打进 dist，根 `vedios/` 一并上传）与 12 张题目解析图片（`data/uploads/exam-questions/v1.3/`）。
- 验证 **nginx:80 反代**正常：`/health` 200、首页 200、`/api/v1/exam-student/*` 登录/`/me`/排行榜正常、`/uploads/exam-questions/v1.3/image*.png` 200、`/videos/起飞最新宣传片.mp4` 206。

**关键操作步骤（可复现）：**

```bash
PASSWORD='nf27)hE{X?Pr'
HOST=ubuntu@1.117.58.243
SSHC="sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null $HOST"

# 0) 本地先 build 前端（确保 dist 最新，使用相对 /api/v1），再导出本地库
cd frontend && npm run build && cd ..
docker compose exec -T db pg_dump -U postgres -d aerospace --no-owner --clean --if-exists \
  | grep -v transaction_timeout > /tmp/aerospace_local_clean.sql

# 1) rsync 上传代码（排除 .git/node_modules/.env/.claude；保留 dist/vedios/data/uploads）
rsync -az --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  --exclude='.claude' --exclude='.env' --exclude='dev-dist' --exclude='backend/dist' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  ./ $HOST:~/qifei/

# 2) PG16→18 迁移：停服 → 删旧 PG16 数据卷 → 起 PG18 db → 还原 dump
eval "$SSHC 'cd /home/ubuntu/qifei && sudo docker compose down'"
eval "$SSHC 'sudo docker volume rm qifei_postgres_data'"
eval "$SSHC 'cd /home/ubuntu/qifei && sudo docker compose up -d db redis'"
# 等 db healthy 后还原（dump 已剔除 transaction_timeout）
cat /tmp/aerospace_local_clean.sql | eval "$SSHC 'sudo docker exec -i aerospace-db psql -U postgres -d aerospace -v ON_ERROR_STOP=1'"

# 3) 重建 backend + frontend（**不要**重建 db/redis，避免再次触发版本卷冲突）
eval "$SSHC 'cd /home/ubuntu/qifei && sudo docker compose up -d --build --force-recreate backend frontend'"

# 4) 验证
curl -sf http://1.117.58.243/health
eval "$SSHC 'sudo docker ps --format \"table {{.Names}}\t{{.Status}}\"'"
```

**踩坑（本次新增）：**

- **坑 #4：`docker compose up --force-recreate backend frontend` 会连带重建 db。** 因为 `backend` 的 `depends_on: db (service_healthy)`，compose 会把依赖的 db 一并 recreate。若 db 镜像是 `postgres:18-alpine` 而数据卷是 PG16，PG18 进程无法读 PG16 数据文件 → `aerospace-db is unhealthy` → backend 起不来。**解法**：先单独把 db 卷迁移到 PG18（删旧卷→PG18 重新 init→还原 dump），再重建 backend/frontend；日常增量更新若只动代码，建议显式指定服务名，避免误伤 db。
- **坑 #5：PG18 的 `pg_dump` 输出含 `SET transaction_timeout`，PG16 不识别。** 本地是 PG18、服务器旧库是 PG16 时，直接还原会 `ERROR: unrecognized configuration parameter "transaction_timeout"` 并因 `ON_ERROR_STOP=1` 中止，导致库被清空却没数据。**解法**：还原前 `grep -v transaction_timeout` 剔除该行（升级到 PG18 后该参数原生支持，可不再剔除）。
- **坑 #6：服务器实际运行的 db 是 PG16.14，与 docker-compose 声明的 `postgres:18-alpine` 不一致。** 历史部署时数据卷在 PG16 下创建，后续未真正迁移。本次已统一为 PG18.4。

**注意事项：**
- rsync 必须带 `--exclude='.env'`：本地 `.env` 是开发配置（`NODE_ENV=development`、弱密钥），绝不能覆盖服务器生产 `.env`（`NODE_ENV=production`、`VITE_API_BASE_URL=http://1.117.58.243/api/v1`、`POSTGRES_PASSWORD=Qifei2026Secure`）。本次部署后已核对服务器 `.env` 未被改动。
- 前端 dist 是本地 `npm run build` 产物（`VITE_API_BASE_URL` 为空 → 走相对 `/api/v1`），由 `Dockerfile.simple` 直接 COPY，不在容器内重建；**改动前端后必须本地重新 build 再 rsync**。
- 本次为**全量数据覆盖**：服务器原有考试记录/学员数据已被本地库替换。本地库含一条测试痕迹（演示学员 `S26000001` 密码被改为 `test1234`、一条测试考试记录），如需清理可在管理端重置。
- 部署期间有约 2-3 分钟服务中断（db 迁移 + 容器重建）。

### 2026-07-19: 修复考试功能 + SSH 认证信息更新

**问题描述：**
1. 用户在前端点击"开始考试"，提示"获取题目失败，请稍后再试"
2. SSH 文档中的密钥 `SSH3/qifeinew2.pem` 不存在，本地 `foxai.pem` 指纹不匹配服务器
3. 实际可用登录方式为密码认证
4. （修复1后又发现）点击"提交答案"提示"提交失败，请稍后再试"

**根本原因：**
- 前端 Docker 镜像在最初构建时使用了 docker-compose.yml 中的默认值 `VITE_API_BASE_URL=http://localhost:4000/api/v1`
- 浏览器加载前端 JS 后，axios 的 baseURL 被硬编码为 `http://localhost:4000/api/v1`
- 用户从远程访问时，浏览器访问 `localhost:4000` 指向**用户本机**，导致连接失败
- 后端 `backend/src/validators/examValidators.ts` 中 `submitExamSchema` 的 `answers` 字段定义为 `z.record()`（对象），但前端发送的是数组，后端 `exams.ts` 也按数组处理。Zod 校验一直失败，返回 400 错误

**修复操作：**
1. 确认服务器 `/home/ubuntu/qifei/.env` 中 `VITE_API_BASE_URL=http://1.117.58.243/api/v1` 已正确
2. `docker compose build --no-cache frontend` 强制重新构建前端镜像（JS hash 从 `ExamDetail-Dzo5CEky.js` 变为 `ExamDetail-CTKCn5Ol.js`）
3. `docker compose up -d --force-recreate frontend` 重启前端容器
4. 修改 `backend/src/validators/examValidators.ts`：`answers` 改为 `z.array(z.object({ questionId, option }))`，与前后端实际数据格式一致
5. `docker cp` 把修改后的 validators 复制到容器内 `/app/src/validators/`，然后 `docker restart aerospace-backend`
6. 端到端验证：`POST /api/v1/exams/asfc/start` → 提交答案 → 数据库 `exam_results` 正确写入 10 条记录
7. 创建本地 `/.env` 文件（按生产配置），与服务器 `.env` 一致
8. 更新本文档 SSH 认证信息为密码方式

**代码一致性检查：**
- 服务器 `/home/ubuntu/qifei/frontend/src/services/api.ts` 与本地完全一致
- 服务器 `/home/ubuntu/qifei/backend/src/routes/v1/exams.ts` 与本地完全一致
- 服务器 `/home/ubuntu/qifei/backend/src/validators/examValidators.ts` 已同步本地修改
- 服务器 `/.env` 中所有配置项已在本地 `/.env` 同步
- 清理服务器上的冗余文件 `CONTRIBUTING.md` 和 `README_EN.md`（2026-05-28 计划删除，本地早已删除）
- 同步本地 `docker-compose.yml` 的 PostgreSQL 镜像版本为 `postgres:18-alpine`；旧版本数据卷须通过 `pg_dump`/`pg_restore` 迁移后再使用。

**部署注意事项：**
- 修复完成后用户需在浏览器**强制刷新**（Cmd+Shift+R / Ctrl+Shift+R）或用无痕模式访问
- 旧版 JS 可能被浏览器/CDN 缓存，新版 hash 名称已变化，可避免缓存问题
- **后端修改源文件后必须**：`docker cp` 到容器内 + `docker restart` 才会生效（容器内 src 是构建时复制的，不挂载主机目录）
- 后续部署若再次遇到考试/业务接口问题，应优先检查前端镜像构建时 `VITE_API_BASE_URL` 是否正确传递
- 若后端代码改动较大（涉及多个文件或新增依赖），建议 `docker compose build --no-cache backend` 重建镜像而非 cp 单文件

### 2026-05-28: 前端全面更新

**变更内容：**
- 起飞宝页面 (Qifeibao.tsx) 大幅重构，增加风采展示功能
- 新增 `frontend/src/assets/qifei-fengcai/` 图片资源（14张风采照片）
- 更新 Header、Footer 组件文案
- 更新 aircraftData 数据
- 更新全局样式 (global.css)
- 更新 SQL 脚本 (add_exam_content_tables.sql)
- 删除冗余文档 (CONTRIBUTING.md, README_EN.md)
- 更新 README.md

**部署操作：**
1. rsync 上传代码到服务器
2. 恢复生产 .env 配置（被 rsync 覆盖）
3. 迁移旧 PostgreSQL 数据并统一 docker-compose.yml 使用 PostgreSQL 18
4. 重建并重启 frontend、backend 容器
5. 验证所有 7 个容器健康

**注意事项：**
- rsync 会覆盖服务器 `.env` 文件，部署后必须恢复生产配置
- PostgreSQL 运行镜像统一为 `postgres:18-alpine`；16/17 数据卷不得直接复用，须先逻辑迁移。
- 本次更新不影响数据库数据

---

## 踩坑记录

### 坑 #1：DATABASE_URL 中 `@` 字符导致连接失败

**现象：** 后端启动报 `Authentication failed against database server` 或 `table does not exist`。

**原因：** POSTGRES_PASSWORD 包含 `@`（如 `Qifei@2026Secure`），Docker Compose 将其拼入 `DATABASE_URL` 后，`@` 被误认为用户名/密码与主机的分隔符，导致 URL 解析错误。

**修复：** 密码改用不含特殊字符的值（如 `Qifei2026Secure`），并在数据库中同步修改：
```sql
ALTER USER postgres PASSWORD 'Qifei2026Secure';
```

### 坑 #2：Docker Hub 国内无法直接访问

**现象：** `docker compose up -d` 拉取镜像时超时：`dial tcp registry-1.docker.io:443: i/o timeout`。

**修复：** 配置 `/etc/docker/daemon.json` 镜像加速后重启 Docker：
```bash
sudo systemctl daemon-reload && sudo systemctl restart docker
```

### 坑 #3：Prisma schema 与 SQL 备份的 UserRole 枚举不一致

**现象：** `prisma db push` 报 `invalid input value for enum "UserRole_new": "PARENT"`。

**原因：** SQL 备份中 `UserRole` 枚举值为 `PARENT`/`ADMIN`，而 Prisma schema 期望 `USER`/`ADMIN`。Prisma 尝试将 `PARENT` 映射到 `USER` 时，`USER` 在旧枚举中不存在。

**修复：** 先手动添加 `USER` 枚举值并迁移数据，再执行 `prisma db push`：
```sql
ALTER TYPE "UserRole" ADD VALUE 'USER';
UPDATE users SET role = 'USER' WHERE role = 'PARENT';
```
