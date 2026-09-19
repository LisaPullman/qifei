# 部署记录 (Qifei + AirE)

最后更新: 2026-09-18（晚，airE /aire/ 子路径迁移）
服务器: 1.117.58.243 (Ubuntu Server 24.04 LTS)
用户: `ubuntu`
主域名: `jsqfhk.com` / `www.jsqfhk.com`（HTTPS，Let's Encrypt；`en.jsqfhk.com` 预留给 airE，证书待 DNS 生效后补签）

## SSH 登录方式

> ⚠️ **2026-07-19 更新**：原本文档中提到的 `SSH3/qifeinew2.pem` 私钥文件**不存在**，`ssh/foxai.pem` 密钥认证也被服务器拒绝（指纹 `SHA256:G88/ZHklc5...` 不匹配服务器授权列表）。当前唯一可行的登录方式是**密码认证**。

```bash
# 推荐方式（密码登录）
PASSWORD='<SSH_PASSWORD见本地记录>'
sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no ubuntu@1.117.58.243

# 在脚本中自动化执行（解决密码含特殊字符问题）
echo "$PASSWORD" | sudo -S <command>

# 旧式交互登录（会提示输入密码）
ssh ubuntu@1.117.58.243
# 提示 Password: 时输入: <SSH_PASSWORD见本地记录>
```

如需启用 SSH 公钥认证，请将本地公钥上传到服务器：
```bash
# 1. 生成新密钥（如本地无密钥）
ssh-keygen -t ed25519 -C "deploy@qifei" -f ~/.ssh/qifei_deploy

# 2. 上传公钥到服务器
sshpass -p '<SSH_PASSWORD见本地记录>' ssh-copy-id -o StrictHostKeyChecking=no ubuntu@1.117.58.243

# 3. 验证免密登录
ssh ubuntu@1.117.58.243 "echo ok"
```

## 服务概览

| 服务 | 入口 | 说明 |
|------|------|------|
| Qifei 前端 | https://jsqfhk.com (port 443) | 起飞航空主平台（主入口，HTTPS） |
| Qifei 前端(兜底) | http://1.117.58.243 (port 80) | IP 直连保留原 http 行为 |
| Qifei 后端 API | https://jsqfhk.com/api/v1 | Express + Prisma |
| Qifei Health | http://1.117.58.243/health | db + redis 状态检查 |
| 赛事报名前台 | https://jsqfhk.com/event-registration/create | 领队报名/登录/编辑三页 |
| 赛事报名前台 API | /api/v1/event-registration/* | nginx 单独限速 10r/m + burst 20 |
| 赛事报名后台 API | /api/v1/admin/event/* | 管理员 JWT，限速 burst 40 |
| AirE 前端 | https://jsqfhk.com/aire/ (主入口，子路径) | 航空英语学习平台（HTTPS 同源） |
| AirE 前端(兜底) | http://1.117.58.243/aire/ 、http://1.117.58.243:3000/ | IP/3000 端口入口，均 302/直通 /aire/ |
| AirE 后端 API | https://jsqfhk.com/aire/api | Express + PostgreSQL（同源反代） |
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

## 当前容器清单（2026-09-18 核对）

| 容器名 | 镜像 | 公开端口 | 归属 |
|--------|------|----------|------|
| aerospace-frontend | qifei-frontend (built) | `127.0.0.1:8080` | qifei |
| aerospace-backend | qifei-backend (built) | `127.0.0.1:4000` | qifei |
| aerospace-db | postgres:18-alpine | `127.0.0.1:5432` | qifei |
| aerospace-redis | redis:7-alpine | `127.0.0.1:6379` | qifei |
| aire-frontend | aire-frontend (built, base=/aire/) | `127.0.0.1:8082` | airE |
| aire-backend | aire-backend (built) | `127.0.0.1:3001` | airE |
| aire-postgres | **postgres:16-alpine** | `127.0.0.1:5433` | airE |

> ⚠️ 2026-09-18 核对更正：`aire-postgres` 实际运行 **PG16**（此前文档误记为 18，Up 4 个月）。airE 本地 docker 已升 PG18.4；服务器升级需 dump/restore（数据量极小：1 个用户 + 种子数据，备份见 `SQL/aire_backup_20260918.sql`），**待确认后执行**——注意 compose 已改为 `postgres:18-alpine` + `/var/lib/postgresql` 挂载（PG18 新约定），未来任何重建 postgres 容器的操作都会触发全新初始化（旧数据需从备份恢复）。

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
PASSWORD='<SSH_PASSWORD见本地记录>'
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
  /Users/foxai/Desktop/QF/qifei/airE/ $HOST:~/airE/
# 2026-09-18 起源路径为 qifei/airE/（airE 已作为 git submodule 并入主仓库）；
# 同步主仓库时须 --exclude='airE' 避免服务器 ~/qifei/airE 出现第二份 compose 项目（容器名冲突）
```

### 3) 配置环境变量

qifei `.env`（服务器 `/home/ubuntu/qifei/.env`，2026-09-15 实际内容）：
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
CORS_ORIGIN=https://jsqfhk.com,https://www.jsqfhk.com,http://1.117.58.243
DEFAULT_ADMIN_PHONE=admin
DEFAULT_ADMIN_PASSWORD=Admin@2026
FRONTEND_PORT=8080
VITE_API_BASE_URL=https://jsqfhk.com/api/v1
NGINX_PORT=80
NGINX_SSL_PORT=443
EVENT_REGISTRATION_ENCRYPTION_KEY=wW1tiAyDzo7rLGyiMSHqeoik7AUa14f5J/KX9vRZrio=
```

> ⚠️ **EVENT_REGISTRATION_ENCRYPTION_KEY 是赛事报名身份证 AES-256-GCM 加密密钥（2026-09-15 生成）**，必须与写入数据时保持一致，丢失/更换会导致历史密文无法解密。后端生产模式（`NODE_ENV=production`）下缺失该变量会**启动即崩溃**。

> **注意**: POSTGRES_PASSWORD 不要包含 `@` 等特殊字符，会导致 DATABASE_URL 解析错误。

airE `.env`（服务器 `/home/ubuntu/airE/.env`，2026-09-18 实际内容）：
```
VITE_BASE_PATH=/aire/
VITE_API_BASE_URL=
POSTGRES_PASSWORD=AirE@2026Secure
CORS_ORIGIN=http://1.117.58.243:3000,http://jsqfhk.com:3000,http://www.jsqfhk.com:3000,https://en.jsqfhk.com
```
> `VITE_API_BASE_URL` 留空 → 前端 `api.ts` 生产回退为相对路径 `/aire/api`（同源反代，任意入口通用）。**注意 compose 的 `${VAR:-default}` 把空值当未设置**——compose 默认值已同步改为空（坑 #15）。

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

## 宿主机 Nginx 配置（/etc/nginx/sites-available/qifei，2026-09-18 实际内容）

> 结构：① 域名 80 跳 HTTPS ｜ ② IP:80 兜底（qifei + /aire/）｜ ③ airE:3000（+/aire/，根路径 302）｜ ④ HTTPS qifei 主站（+ /aire/）｜ ⑤ HTTPS en.jsqfhk.com（airE，待补签证书，根路径 302 /aire/）。
> 赛事报名路由（2026-09-15）：②④ 两块中 `/api/v1/event-registration/`（burst 20）与 `/api/v1/admin/event/`（burst 40）单独限速 10r/m；上传限制 15M。
> airE 子路径路由（2026-09-18 新增）：②③④⑤ 全部增加 `/aire/api/` → `127.0.0.1:3001/api/` 与 `/aire/` → `127.0.0.1:8082/`（尾斜杠 strip 前缀），`/aire` 302 补斜杠；③⑤ 根路径 302 `/aire/`。备份：`/etc/nginx/sites-available/qifei.bak-20260918-aire`。

```nginx
# ── 赛事报名模块限速区：每 IP 10 r/m（spec 6.2 三重防护的第一层）──
# http 上下文声明一次，下方 ②(IP:80) 与 ④(HTTPS jsqfhk.com) 两个 qifei server 块共用
limit_req_zone $binary_remote_addr zone=event_reg:10m rate=10r/m;

# ── ① 域名 80:ACME 验证 + 跳 HTTPS ──
server {
    listen 80;
    server_name jsqfhk.com www.jsqfhk.com en.jsqfhk.com;

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# ── ② IP 直连 80 兜底(保留原 http 行为) ──
server {
    listen 80 default_server;
    server_name _;

    # 附件上传（赛事报名承诺书等，单文件 ≤10MB，留 15M 头部余量）
    client_max_body_size 15M;
    client_body_timeout 120s;
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;

    # 赛事报名前台 API（领队 6 位 ID 弱凭证，单独限速 + burst）
    location /api/v1/event-registration/ {
        limit_req zone=event_reg burst=20 nodelay;
        proxy_pass http://127.0.0.1:4000/api/v1/event-registration/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 赛事报名后台 API（管理员 JWT，限速适当放宽）
    location /api/v1/admin/event/ {
        limit_req zone=event_reg burst=40 nodelay;
        proxy_pass http://127.0.0.1:4000/api/v1/admin/event/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:4000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location ~ ^/(health|ready|live)$ {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # ── airE 航空英语子应用（/aire/ 子路径,HTTPS 同源,绕开 HSTS 对 :3000 的强制升级）──
    location /aire/api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    location = /aire {
        return 302 /aire/;
    }

    location /aire/ {
        proxy_pass http://127.0.0.1:8082/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# ── ③ 保留 3000 端口(airE http 兜底,原样) ──
server {
    listen 3000;
    server_name _;

    location /api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    location /health {
        proxy_pass http://127.0.0.1:3001/health;
        proxy_set_header Host $host;
    }

    # 子路径部署（与主域名 /aire/ 行为一致）；生产 bundle base=/aire/
    location /aire/api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 60s;
    }

    location = /aire {
        return 302 /aire/;
    }

    location /aire/ {
        proxy_pass http://127.0.0.1:8082/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location = / {
        return 302 /aire/;
    }

    location / {
        proxy_pass http://127.0.0.1:8082;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# ── ④ HTTPS: qifei 主站 ──
server {
    listen 443 ssl http2;
    server_name jsqfhk.com www.jsqfhk.com;

    ssl_certificate     /etc/letsencrypt/live/jsqfhk.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/jsqfhk.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;

    add_header Strict-Transport-Security "max-age=31536000" always;

    # 附件上传（赛事报名承诺书等，单文件 ≤10MB，留 15M 头部余量）
    client_max_body_size 15M;
    client_body_timeout 120s;
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;

    # 赛事报名前台 API（领队 6 位 ID 弱凭证，单独限速 + burst）
    location /api/v1/event-registration/ {
        limit_req zone=event_reg burst=20 nodelay;
        proxy_pass http://127.0.0.1:4000/api/v1/event-registration/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 赛事报名后台 API（管理员 JWT，限速适当放宽）
    location /api/v1/admin/event/ {
        limit_req zone=event_reg burst=40 nodelay;
        proxy_pass http://127.0.0.1:4000/api/v1/admin/event/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:4000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location ~ ^/(health|ready|live)$ {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # ── airE 航空英语子应用（/aire/ 子路径,HTTPS 同源,绕开 HSTS 对 :3000 的强制升级）──
    location /aire/api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    location = /aire {
        return 302 /aire/;
    }

    location /aire/ {
        proxy_pass http://127.0.0.1:8082/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# ── ⑤ HTTPS: airE(en.jsqfhk.com) ──
# 注:en.jsqfhk.com 证书待用户加 DNS 后补签(certbot 扩展 SAN)。补签前 en 不解析,此 server 暂无流量。
server {
    listen 443 ssl http2;
    server_name en.jsqfhk.com;

    ssl_certificate     /etc/letsencrypt/live/jsqfhk.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/jsqfhk.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;

    location /api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    location /health {
        proxy_pass http://127.0.0.1:3001/health;
        proxy_set_header Host $host;
    }

    # 子路径部署（生产 bundle base=/aire/，本域名根路径 302 进子路径）
    location /aire/api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 60s;
    }

    location = /aire {
        return 302 /aire/;
    }

    location /aire/ {
        proxy_pass http://127.0.0.1:8082/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location = / {
        return 302 /aire/;
    }

    location / {
        proxy_pass http://127.0.0.1:8082;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

> `/uploads/*`（学员照片、题目解析图、赛事附件）未在宿主机 nginx 单独配置——经 `location /` → 前端容器 nginx（其配置内有 `location /uploads/` 反代 backend:4000）二级转发，链路已验证可用。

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
PASSWORD='<SSH_PASSWORD见本地记录>'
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
CORS_ORIGIN=https://jsqfhk.com,https://www.jsqfhk.com,http://1.117.58.243
DEFAULT_ADMIN_PHONE=admin
DEFAULT_ADMIN_PASSWORD=Admin@2026
FRONTEND_PORT=8080
VITE_API_BASE_URL=https://jsqfhk.com/api/v1
NGINX_PORT=80
NGINX_SSL_PORT=443
EVENT_REGISTRATION_ENCRYPTION_KEY=wW1tiAyDzo7rLGyiMSHqeoik7AUa14f5J/KX9vRZrio=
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

### 2026-09-19: 增量部署「上帝之眼 GEV /geye/ 子应用 + 天地图底图 + 军航互动改版」（纯前端，零数据丢失）

**本次部署内容（纯前端，backend/数据库/宿主机 nginx 零改动）：**
- **上帝之眼（God's Eye View，GEV）**：开源 Cesium 1.124 实时 3D 地球态势台（实时航班 ADS-B/卫星轨道/船舶/地震等公开数据图层），以 **git submodule** 接入（`gods-eye-view/`，上游 `bilawalsidhu/gods-eye-view` 锁 commit），`/geye/` 子路径上线，入口在军航互动页。
- **构建方式**：`gods-eye-view/Dockerfile.build`（`node:24.14-alpine`，GEV engines 要求 Node ≥24.14；跳过 puppeteer Chromium 下载）→ 纯静态 dist 约 30MB → **compose 卷挂载** `./gods-eye-view/dist:/usr/share/nginx/html/geye:ro` 进 frontend 容器（不烤进镜像；GEV 更新无需重建镜像）。`build/vite.js` 支持 `GEV_BASE_PATH`（默认 `/geye/`）。
- **天地图底图（默认）**：`TIANDITU_TOKEN` 构建时注入（`--build-arg`），`img_w` 卫星 + `cia_w` 中文路名注记双层，key 为**浏览器端类型**（公开 key，设计如此，同 Cesium ion token 性质），域名白名单 `jsqfhk.com,www.jsqfhk.com,127.0.0.1`（申请入口 `cloudcenter.tianditu.gov.cn`；**旧教程的 console.tianditu.gov.cn 已废弃、DNS 无记录**；白名单不支持 `localhost` 文本只认域名/IP）。瓦片失败自动回退 Esri（threshold=4）。
- **军航互动页（`/games`）**：删除「军机连连看」「战机模拟射击」两个无内容占位模块，保留风洞测试 + 新增「上帝之眼」卡片（新标签打开 `/geye/`），双卡布局。
- **苏州视角**：GEV 启动飞行动画 Austin → 苏州金鸡湖东岸 900m 正视东方之门（heading 300°）；LOCATION 城市列表新增苏州（东方之门/金鸡湖/拙政园/虎丘塔/苏南硕放国际机场）；HUD 上下文正确识别 `NEAR GATE OF THE ORIENT (SUZHOU)`。
- **路由**：宿主机 nginx **无需改动**（`location /` 全量反代 127.0.0.1:8080 原样透传，同风洞先例）；frontend 容器 `try_files $uri $uri/` 已支持目录型 URL（坑 #12 的修复）；主站 PWA SW `navigateFallback: null` 不劫持子路径导航，GEV 不进 SW 预缓存（不经过 frontend 构建）。

**数据库处理：** 无 schema 变更。部署前惯例 dump `server_backup_20260919.sql`（2.1 MB / 46 COPY 块）；`--no-deps` 仅重建 frontend 容器，backend（Up 2 天）/db/redis（Up 8 周）全程未动。

**关键操作步骤（可复现）：**

```bash
PASSWORD='<SSH_PASSWORD见本地记录>'
HOST='ubuntu@1.117.58.243'
SSHE() { sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$HOST" "$1"; }

# 0) 本地构建
#    a) GEV（带天地图 token；无 token 时自动回退 Esri 行为不变）
docker build --build-arg TIANDITU_TOKEN=c0e53a9dd375971538983867464f242f \
  -f gods-eye-view/Dockerfile.build -t godeye:builder-full --target builder gods-eye-view
docker create --name godeye-extract godeye:builder-full sleep 1
docker cp godeye-extract:/build/dist /tmp/geye-dist-new && docker rm godeye-extract
rsync -a --delete /tmp/geye-dist-new/ gods-eye-view/dist/
#    b) 主站前端（坑 #10 空值覆盖 + 自检）
cd frontend && VITE_API_BASE_URL= npm run build && cd ..
grep -o 'http://localhost:4000[^"]' frontend/dist/assets/index-*.js   # 应为空

# 1) 备份服务器库
SSHE "docker exec aerospace-db pg_dump -U postgres -d aerospace --no-owner --clean --if-exists 2>/dev/null" > server_backup_20260919.sql

# 2) rsync（风洞清单 + 排除 airE/music/vedios；gods-eye-view/dist 必须上传——服务器容器卷挂载它）
rsync -az --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  --exclude='.claude' --exclude='.kiro' --exclude='.playwright-mcp' \
  --exclude='.env' --exclude='dev-dist' --exclude='backend/dist' \
  --exclude='backend/uploads' --exclude='data/uploads' \
  --exclude='pic' --exclude='SQL' --exclude='server_backup_*.sql' --exclude='deploy.md' \
  --exclude='airE' --exclude='music' --exclude='vedios' \
  --exclude='windtunnel-j35/dist' --exclude='windtunnel-j35/tests' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  ./ "$HOST:~/qifei/"

# 3) 重建 frontend 镜像（主站 dist）+ force-recreate 容器（使 geye 卷挂载生效）
SSHE "cd ~/qifei && sudo docker compose build frontend"
SSHE "cd ~/qifei && sudo docker compose up -d --no-deps --force-recreate frontend"

# 4) 验证
curl -sf https://jsqfhk.com/health
curl -s https://jsqfhk.com/geye/ | grep -o '<title>[^<]*</title>'    # → God's Eye View
curl -s http://1.117.58.243/geye/ | grep -o '<title>[^<]*</title>'   # IP 兜底同样生效
# 浏览器开 https://jsqfhk.com/geye/ → 默认天地图卫星+中文路名，飞入东方之门视角
```

**验证结果：**
- 7 容器全 healthy，backend/db/redis 未动；`/geye/` HTTPS 域名与 IP:80 两条入口均 200，Cesium 引擎（5.7 MB）200。
- 生产浏览器实测：`activeStack=tianditu`，183 张天地图瓦片 t0-t7 八子域全命中、零回退；HUD 识别苏州东方之门；中文路名注记显示。
- `/games` 双卡布局正常、`/windtunnel/` 与 `/aire/` 回归正常、主站 PWA 正常。
- **数据零丢失**：未动数据库（备份与 09-18 同规模 2.1 MB / 46 COPY）。

**注意事项 / 踩坑（本次新增）：**
- **坑 #17：vite-plugin-cesium 子路径双层嵌套。** `base:'/geye/'` 时插件把引擎拷到 `dist/geye/cesium/`（双层），而 index.html 引用 `/geye/cesium/`（单层）→ 404。Dockerfile.build 构建后拍平 `dist/<base>cesium → dist/cesium`。
- **坑 #18：bind mount 挂目录 inode，删目录重建后容器看到空目录。** 本地 `rm -rf gods-eye-view/dist && docker cp` 后 `/geye/` 403（且容器 nginx `try_files` 兜底返回 SPA shell 造成"假 200"）。修复：rsync 覆盖内容不动目录，或重建后 `docker restart aerospace-frontend`。服务器 rsync 增量更新 dist 无此问题（容器即见新文件，无需重启）。
- **坑 #19：GEV dev provider 端点静态部署必然 404。** GEV 的街道路网/交通流走 dev server 中间件（`/api/overpass`、`/api/tomtom/*`、`/api/google/nearby-places` 等），纯静态部署下全部 404、HUD 永远 "SYNCING ROAD NETWORK"——**这是无后端部署的预期形态**（GEV 官方演示跑在 dev 模式），非故障。街道显示已由天地图注记层（cia_w）解决。
- **坑 #20：旧版 PWA SW 劫持子路径。** 曾在 `http://127.0.0.1:8080` 源注册过风洞修复**之前**版本 SW 的浏览器，访问 `/geye/` 会被 SW 的 navigateFallback 返回 SPA shell → React 404。本地调试遇 404 时先清 SW（DevTools → Application → Service Workers → Unregister）。生产 jsqfhk.com 的 SW 已是新版（navigateFallback null）无此问题。
- **GEV 后续更新流程**：改 `gods-eye-view/` 源码 → 本地 docker build（带 token）→ extract+rsync 到 `gods-eye-view/dist/` → rsync 主仓库到服务器 → **无需重建 frontend 镜像**（卷挂载），服务器文件更新即生效。
- **天地图 key 管理**：`c0e53a9dd375971538983867464f242f`（浏览器端、公开、白名单限 jsqfhk.com/www.jsqfhk.com/127.0.0.1）；泄露自查：dist JS 中明文存在属设计预期，防护靠白名单。换 key 需重新 build（`--build-arg TIANDITU_TOKEN=新key`）。
- **本地看天地图**：用 `http://127.0.0.1:8080/geye/`（localhost 不在白名单会自动降级 Esri，属预期保护）。

### 2026-09-18（晚）: 课程页菜单改版 + airE 迁移至主域名 /aire/ 子路径（修 HSTS 跳转故障，零数据丢失）

**背景（线上故障）**：用户从 https://jsqfhk.com 点「航空英语」按钮 → Safari 报错。原按钮硬编码 `http://43.143.108.114:3000`（**旧 IP，早已失效**），且主站 HTTPS 带 `Strict-Transport-Security` 头，浏览器把任何 `http://jsqfhk.com:3000` **强制升级为 https**，而 3000 端口只跑明文 HTTP → TLS 握手必然失败（坑 #13）。

**本次部署内容：**
- **课程培训页菜单改版**（`frontend/src/pages/Courses.tsx`）：按钮顺序改为 全部课程 → 考试中心 → 航空英语 → 在线/线下/集训营；考试中心（橙色渐变）与航空英语（绿色渐变）用彩色按钮 + 绿点「已上线」徽标区分；航空英语按钮与课程卡片跳转 `/aire/`（相对路径，任意入口通用）。
- **airE 挂载主域名子路径 `/aire/`**：宿主机 nginx ②③④⑤ 四个 server 块全部增加 `/aire/api/` → `127.0.0.1:3001/api/` 与 `/aire/` → `127.0.0.1:8082/`（尾斜杠 strip 前缀，容器内无感知），`/aire` 302 补斜杠；③(:3000) 与 ⑤(en.jsqfhk.com) 根路径 302 `/aire/`。qifei 容器内 `frontend/nginx.conf` 同步加 `/aire/` 路由（8080 直连入口也可用）。备份 `/etc/nginx/sites-available/qifei.bak-20260918-aire`。
- **airE 前端构建改造**：`src/lib/api.ts` 生产回退改为相对路径 `${BASE_URL}api`（DEV 仍回退 localhost:3001）；compose `VITE_BASE_PATH` 由硬编码 `/` 改为 `${VITE_BASE_PATH:-/}` 插值（坑 #14），`VITE_API_BASE_URL` 默认值由硬编码旧 IP 改为空（坑 #15）；服务器 `~/airE/.env` 设 `VITE_BASE_PATH=/aire/`（此前该文件 `VITE_API_BASE_URL` 为空值属误配置，已修正）。
- **airE 代码同步**：服务器 aire-backend/aire-frontend 镜像重建，含本地未部署的 5 个提交（安全加固、API 收敛、Service Worker 子路径兼容、TTS 预生成语音等）。
- **本地工程**：airE 以 git submodule 并入主仓库（gitlink acb8d30，remote LisaPullman/airE）；本地 docker airE 数据库升级 **PG16 → PG18.4**（compose 改 `postgres:18-alpine` + 卷挂 `/var/lib/postgresql`，PG18 新约定）；本地 nginx（with-nginx profile）与容器 nginx 均加 /aire/ 路由，与服务器一致。

**数据库处理**：qifei 侧零触碰（仅重建 frontend）。airE 服务器库（PG16，1 user + 种子）未动，备份 `SQL/aire_backup_20260918.sql`（40 KB / 8 COPY 块）；服务器 aire-postgres 升级 PG18 **待用户确认后执行**（compose 已声明 18，未来重建 postgres 容器会全新初始化）。

**关键操作步骤（可复现）：**
```bash
PASSWORD='<SSH_PASSWORD见本地记录>'
HOST=ubuntu@1.117.58.243
SSHE() { sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$HOST" "$1"; }

# 0) 本地构建主站前端（坑 #10 空值覆盖 + 自检）
cd frontend && VITE_API_BASE_URL= npm run build && cd ..
grep -o 'http://localhost:4000[^"]' dist/assets/index-*.js   # 应为空

# 1) 备份 airE 服务器库（PG16 → PG18 迁移源/安全网）
SSHE "sudo docker exec aire-postgres pg_dump -U postgres -d aire_learning --no-owner --clean --if-exists 2>/dev/null" > SQL/aire_backup_20260918.sql

# 2) 修正服务器 airE .env（VITE_BASE_PATH=/aire/、VITE_API_BASE_URL 留空、CORS 多来源）
# 3) rsync airE（源路径已是 qifei/airE/）→ 重建 aire-backend/frontend（--no-deps 不碰 postgres）
SSHE "cd ~/airE && sudo docker compose build backend frontend && sudo docker compose up -d --no-deps --force-recreate backend frontend"
# 4) 宿主机 nginx：备份 → 上传含 /aire/ 路由的新配置 → nginx -t → reload
# 5) rsync 主仓库（--exclude='airE'）→ 重建 qifei frontend 容器
SSHE "cd ~/qifei && sudo docker compose build frontend && sudo docker compose up -d --no-deps --force-recreate frontend"
```

**验证结果：**
- 主站 bundle（Courses chunk）：`已上线`×2 + `"/aire/"`，无 hostname/:3000 残留；`https://jsqfhk.com/courses` 200。
- airE 四入口全通：`https://jsqfhk.com/aire/`、`http://1.117.58.243/aire/`、`http://1.117.58.243:3000/aire/`（:3000 根路径 302 → /aire/）、`/aire/sw.js`、深链接 `/aire/module/M1` 均 200。
- airE bundle：API 地址为相对 `/aire/api`（无 43.143.108.114 / localhost 残留）；`/aire/api/modules`、`/aire/api/quiz/questions?moduleCode=M1` 返回种子数据。
- CORS 预检 `Origin: http://jsqfhk.com:3000` → 204 + `Access-Control-Allow-Origin` 回显（多来源配置生效）。
- 本地 docker：`localhost:8080/courses`、`localhost:8080/aire/`、`localhost/aire/`、`localhost:3000`(302) 全部与服务器行为一致。
- qifei 4 容器 + airE 3 容器全部 healthy；aire-postgres 保持 PG16 运行（升级待确认）。

**注意事项 / 踩坑（本次新增）：**
- **坑 #13：HSTS 把 http://域名:3000 强制升级 https → TLS 握手失败。** 主站 HTTPS 响应带 `Strict-Transport-Security: max-age=31536000`（无 includeSubDomains，但 HSTS 对该主机**任意端口**的 http 请求生效）。任何「HTTPS 页面 → http://同域名:3000」链接都不可用。**解法**：子应用挂主域名子路径（/aire/），全程同源 HTTPS；3000 端口仅作为 IP 直连/收藏夹兜底。
- **坑 #14：airE compose 的 `VITE_BASE_PATH: /` 是硬编码而非 `${VITE_BASE_PATH:-/}` 插值**——.env 里设了 /aire/ 也会被无视，构建产物 base 仍是 /。排查要点：`docker compose config` 看 args 实际解析值，别信 .env 写了就生效。
- **坑 #15：compose 插值 `${VAR:-default}` 把空值当未设置**——`.env` 写 `VITE_API_BASE_URL=`（空）会落回默认值（此前默认是硬编码**旧 IP** `http://43.143.108.114:3000/api`，被烤进生产包）。解法：默认值也改成空，让前端 `api.ts` 的相对路径回退兜底。
- **坑 #16：aire-frontend 容器重建后 nginx 启动极慢（约 2 分钟）**，期间宿主机 nginx 反代 502——是启动瞬态非配置错误，等 healthcheck 通过即可；排障先 `docker logs` + `docker exec ps aux` 确认 nginx 进程再下结论。
- **airE 双份 compose 目录风险**：airE 现在同时在服务器 `~/airE`（权威）与主仓库 `qifei/airE`（submodule）。rsync 主仓库**必须 `--exclude='airE'`**，否则服务器出现第二份 compose 项目，容器名（aire-*）冲突。
- **PG18 挂载约定变更**：postgres 官方镜像 18+ 要求卷挂 `/var/lib/postgresql`（数据在版本子目录），不再是 `/var/lib/postgresql/data`；沿用旧挂载点 18 镜像会拒启。airE compose 已改；服务器 aire-postgres 卷仍是旧布局 + PG16，升级 = down → 删卷 → up（全新 init + seed）→ 恢复 dump。

### 2026-09-18: 增量部署「周边商城空状态动画 + 军航互动风洞测试子应用」（纯前端 + 容器 nginx 路由修复，零数据丢失）

**本次部署内容（纯前端，backend/数据库零改动）：**
- **周边商城**：`/shop` 页下架全部示例商品（商品网格/搜索/分类/购物车逻辑全删），替换为「货品在途」纯 CSS 动画（SVG 运输机横穿 + 航迹/云层/星光/信标），文案「我们准备的货品还在运输机上，稍后会上线」，中英双语。涉及 `frontend/src/pages/Shop.tsx`、`frontend/src/styles/global.css`（新增 `shop-*` 关键帧，含 prefers-reduced-motion 降级）。
- **军航互动**：`/games` 页「国防知识挑战」卡片替换为「风洞测试」，按钮「开始体验」→ 新标签打开 `/windtunnel/`（歼-35 Web 3D 数字风洞，根目录 `windtunnel-j35/` 项目）。
- **风洞子应用集成方式**：`windtunnel-j35/dist/`（Vite `base: './'` 相对路径构建）整体复制到 `frontend/public/windtunnel/`，随主站 `npm run build` 打进 `frontend/dist/windtunnel/`，由**容器内 nginx** 直接静态托管。主站 PWA（`vite.config.ts`）`globIgnores` 增加 `**/windtunnel/**`，避免 three.js 大包（650 KB）进主 SW 预缓存。涉及 `frontend/src/pages/Games.tsx`、`frontend/vite.config.ts`、`frontend/public/windtunnel/**`。
- **容器 nginx 路由修复（坑 #12）**：`frontend/nginx.conf` 的 `try_files $uri /index.html` 改为 `try_files $uri $uri/ /index.html`——原配置下目录型 URL `/windtunnel/`（非文件）直接落到 SPA 回退 `index.html`，React Router 渲染 404。宿主机 nginx 无需改动（`location /` 全量反代 127.0.0.1:8080，URI 原样透传）。
- 顺带修复本地构建阻塞：`frontend/package.json` 声明的 `read-excel-file`（Admin.tsx 依赖）此前未安装，`pnpm install` 补装。

**数据库处理：** 无 schema 变更、无迁移。部署前按惯例 dump 到本地项目根 `server_backup_20260918.sql`（2.1 MB / 46 COPY 块）作安全网；`--no-deps` 仅重建 frontend 容器，backend/db/redis 全程未动。

**关键操作步骤（可复现）：**

```bash
PASSWORD='<SSH_PASSWORD见本地记录>'
HOST=ubuntu@1.117.58.243
SSHE() { sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$HOST" "$1"; }

# 0) 本地构建前端（坑 #10 防御性空值覆盖 + 自检）
cd frontend && VITE_API_BASE_URL= npm run build && cd ..
grep -o 'http://localhost:4000[^"]' frontend/dist/assets/index-*.js   # 应为空

# 1) 备份服务器库到项目根
SSHE "docker exec aerospace-db pg_dump -U postgres -d aerospace --no-owner --clean --if-exists 2>/dev/null" \
  > server_backup_20260918.sql

# 2) rsync（在 2026-09-15 排除清单基础上追加 windtunnel-j35/dist 与 tests——dist 已嵌入 frontend/public/windtunnel）
rsync -az --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  --exclude='.claude' --exclude='.kiro' --exclude='.playwright-mcp' \
  --exclude='.env' --exclude='dev-dist' --exclude='backend/dist' \
  --exclude='backend/uploads' --exclude='data/uploads' \
  --exclude='pic' --exclude='SQL' --exclude='server_backup_*.sql' --exclude='deploy.md' \
  --exclude='windtunnel-j35/dist' --exclude='windtunnel-j35/tests' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  ./ $HOST:~/qifei/

# 3) 重建 frontend 镜像（nginx.conf + dist 均 COPY 进镜像）+ 仅重建 frontend 容器
SSHE "cd ~/qifei && sudo docker compose build frontend"
SSHE "cd ~/qifei && sudo docker compose up -d --no-deps --force-recreate frontend"

# 4) 验证
curl -sf https://jsqfhk.com/health
curl -s https://jsqfhk.com/windtunnel/ | grep -o '<title>[^<]*</title>'   # → 数字风洞 · 歼-35 舰载机
curl -s http://1.117.58.243/windtunnel/ | grep -o '<title>[^<]*</title>'  # IP 兜底同样生效
```

**验证结果：**
- 4 容器全 healthy；backend/db/redis 未动（backend uptime 连续 2 天+，db/redis Up 8 weeks）。
- `/windtunnel/` 经 HTTPS 域名与 IP:80 两条入口均返回风洞页（本地 Docker 曾复现 404，系坑 #12，修复后两环境一致）；风洞 JS（643 KB）与音频 mp3 均 200。
- 主 bundle 含商城动画新文案（`grep -c 运输机` = 1）；`/games`、`/shop` SPA 路由正常。
- **数据零丢失**：部署前后行数一致——users=3 / students=68 / exam_questions=181 / exam_results=35890 / exam_attempts=3646。

**注意事项 / 踩坑（本次新增）：**
- **坑 #12：容器 nginx `try_files` 缺 `$uri/`，目录型子应用 404。** `try_files $uri /index.html` 对目录 URL（如 `/windtunnel/`）判定 $uri 非文件后直接跳 SPA 回退，React Router 渲染 404。修复：`try_files $uri $uri/ /index.html`（`$uri/` 分支走 index 指令命中目录内 index.html）。**注意**：改 `frontend/nginx.conf` 或 `frontend/dist` 后必须 `docker compose build frontend` 重建镜像（两者都 COPY 进镜像，非卷挂载）。
- **风洞子应用后续更新流程**：改 `windtunnel-j35/` 源码 → 其目录内 `npm run build` → `cp -R windtunnel-j35/dist/* frontend/public/windtunnel/` → 主站 `frontend` 内 `npm run build` → 重新部署 frontend。风洞 `vite.config.js` 的 `base: './'` 保证其资源相对路径引用，挂任意子路径均可运行，勿改。
- **主站 PWA 与子应用隔离**：`**/windtunnel/**` 已在 `globIgnores`，风洞资源不进主 SW 预缓存（否则每次主站 SW 更新都要重下 650 KB three.js）；风洞页面自身不受主站 SW 影响（`navigateFallback: null`，导航请求不拦截）。
- rsync 追加排除 `windtunnel-j35/dist`、`windtunnel-j35/tests`：dist 已通过 `frontend/public/windtunnel` 通道进镜像，单独再传是冗余；`node_modules` 排除规则（按目录名匹配任意层级）已覆盖 `windtunnel-j35/node_modules`。

### 2026-09-15: 增量部署「赛事报名模块」全栈上线（schema 迁移 + 宿主机 nginx 路由/限流，零数据丢失）

**本次部署内容（全栈）：**
- **数据库**：新增 9 张 `event_*` 表 + 7 个枚举（赛事/年龄组/科目/参赛单位/成员/指导老师/附件/审计日志），4 个迁移（`20260916004959_add_event_registration_module` → `20260916021000_drop_dead_encrypted_unique`）。身份证号 AES-256-GCM 加密存储 + `id_number_hash` 唯一约束（team 内去重）。
- **后端**：新增 `/api/v1/event-registration/*`（领队三页 17 个路由，`routes/v1/eventRegistration.ts` + `middlewares/eventAuth.ts`）与 `/api/v1/admin/event/*`（后台 15+ 路由，`routes/v1/admin/event.ts` / `eventDictionary.ts`）；异步 Excel 导出 worker（`scripts/exportWorker.ts`，随 backend 进程启动）；新依赖 `exceljs`。
- **前端**：领队三页 `/event-registration/create|login|edit/:code`（antd 主题独立 Provider）、`/competitions` 页 CTA 横幅（`EventRegistrationCTA`）、后台「赛事报名」子菜单（`pages/admin/`）。
- **宿主机 nginx**：`/api/v1/event-registration/`（burst 20）与 `/api/v1/admin/event/`（burst 40）单独限速 `10r/m`；`client_max_body_size 15M`（附件上传 ≤10MB）；同时写入 ②(IP:80) 和 ④(HTTPS jsqfhk.com) 两个 server 块。备份 `/etc/nginx/sites-available/qifei.bak-20260915`。
- **.env**：新增 `EVENT_REGISTRATION_ENCRYPTION_KEY`（`openssl rand -base64 32` 生成）。生产模式缺失该变量后端**启动即崩溃**（`config/env.ts` 校验）。

**数据库处理（本次有 schema 变更，与以往纯代码增量不同）：**
- 部署前 dump 到本地项目根 `server_backup_20260915.sql`（2.1 MB / 37 COPY 块）。
- 服务器库历史上一直用 `db push`，无 migrations 记录，直接 `migrate deploy` 会因 `0_init` 撞已有表失败。本次采用 **baseline + migrate deploy**：
  1. `prisma migrate diff --from-url ... --to-schema-datamodel ... --script` 预检 → 确认 diff 100% 为 event 增量 DDL（9 表/7 枚举/18 索引/11 外键），零存量表变更；
  2. 删除 `_prisma_migrations` 中 2 条已被 `0_init` 取代的 `20260723_*` 旧记录；
  3. `prisma migrate resolve --applied 0_init` 打 baseline；
  4. `prisma migrate deploy` 应用 4 个赛事迁移 → `migrate status` = "Database schema is up to date!"。
- **不导入任何本地测试数据**（用户要求）：event 表全部为空，赛事需管理员在后台手动创建。

**关键操作步骤（可复现）：**

```bash
PASSWORD='<SSH_PASSWORD见本地记录>'
HOST=ubuntu@1.117.58.243
SSHE() { sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$HOST" "$1"; }

# 0) 本地构建前端（dist 由 Dockerfile.simple 直接 COPY）+ 备份服务器库到项目根
#    ⚠️ 本地 frontend/.env 存在（VITE_API_BASE_URL=http://localhost:4000/api/v1，本地开发用），
#    必须用空值覆盖，否则 localhost 地址会被烤进生产 bundle（见坑 #10）
cd frontend && VITE_API_BASE_URL= npm run build && cd ..
grep -o 'http://localhost:4000[^"]' dist/assets/index-*.js   # 应为空
SSHE "docker exec aerospace-db pg_dump -U postgres -d aerospace --no-owner --clean --if-exists 2>/dev/null" \
  > server_backup_20260915.sql

# 1) rsync 上传（关键：--exclude='.env' 保生产配置；排除本地测试 uploads/pic/SQL/备份）
rsync -az --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  --exclude='.claude' --exclude='.kiro' --exclude='.playwright-mcp' \
  --exclude='.env' --exclude='dev-dist' --exclude='backend/dist' \
  --exclude='backend/uploads' --exclude='data/uploads' \
  --exclude='pic' --exclude='SQL' --exclude='server_backup_*.sql' --exclude='deploy.md' \
  -e "sshpass -p '$PASSWORD' ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
  ./ $HOST:~/qifei/

# 2) 服务器 .env 追加加密密钥（幂等）
SSHE "grep -q '^EVENT_REGISTRATION_ENCRYPTION_KEY=' ~/qifei/.env || echo 'EVENT_REGISTRATION_ENCRYPTION_KEY=<openssl rand -base64 32>' >> ~/qifei/.env"
SSHE "mkdir -p ~/qifei/data/uploads/event-attachments"   # 附件卷挂载目录

# 3) 重建镜像（backend 新依赖 exceljs，源码 COPY 进镜像必须 --build）
SSHE "cd /home/ubuntu/qifei && sudo docker compose build backend frontend"

# 4) 迁移（预检 diff → 清旧记录 → baseline → deploy）
SSHE "cd /home/ubuntu/qifei && sudo docker compose run --rm backend sh -c 'npx prisma migrate diff --from-url \"\$DATABASE_URL\" --to-schema-datamodel prisma/schema.prisma --script'"
SSHE "docker exec aerospace-db psql -U postgres -d aerospace -c \"DELETE FROM _prisma_migrations WHERE migration_name LIKE '20260723%'\""
SSHE "cd /home/ubuntu/qifei && sudo docker compose run --rm backend npx prisma migrate resolve --applied 0_init"
SSHE "cd /home/ubuntu/qifei && sudo docker compose run --rm backend npx prisma migrate deploy"

# 5) 只重建 backend/frontend（--no-deps 不动 db/redis）
SSHE "cd /home/ubuntu/qifei && sudo docker compose up -d --no-deps --force-recreate backend frontend"

# 6) 宿主机 nginx：上传新配置 → 备份 → 替换 → 验证 → 热重载
SSHE "sudo cp /etc/nginx/sites-available/qifei /etc/nginx/sites-available/qifei.bak-20260915"
sshpass -p "$PASSWORD" scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null /tmp/qifei.nginx.new $HOST:/tmp/
SSHE "sudo cp /tmp/qifei.nginx.new /etc/nginx/sites-available/qifei && sudo nginx -t && sudo systemctl reload nginx"
```

**验证结果：**
- 7 容器全部 healthy；db/redis 未受影响（Up 7 weeks，`--no-deps` 生效）。`/health` 经 IP 与 HTTPS 域名均 200（database+redis healthy）。
- **数据零丢失**：部署前后行数完全一致——users=3 / students=68 / exam_questions=181 / exam_results=35890 / exam_attempts=3646；9 张 event 表创建成功且为空。
- `GET /api/v1/event-registration/event-meta` → `{"success":true,"data":{"event":null}}`（无赛事时的正确降级）；`GET /admin/event/competitions` 无 token → 401，带 admin token → `{"success":true,"data":[]}`。
- 前端 SPA 路由 `/event-registration/create` → 200；新 chunk（`EventRegistrationCreate-DL_Tr4eG.js` 等）已进 dist。
- **事故与修复（2026-09-15 当晚，用户报告后定位）**：首次部署的 bundle 把 `http://localhost:4000/api/v1` 烤了进去（本地 `frontend/.env` 当天 19:19 新建，Vite 构建时读取），导致**整站 API 请求指向访问者本机**——后台 admin/admin 登录失败（"登录失败，请检查用户名和密码"）、`/competitions` CTA 永远 loading。修复：`VITE_API_BASE_URL= npm run build`（空值覆盖，代码 `|| '/api/v1'` 兜底）→ rsync dist → `docker compose build frontend && up -d --no-deps --force-recreate frontend`。修复后浏览器实测：admin/admin 登录成功跳转 `/admin`，侧边栏「赛事报名」（赛事配置/参赛单位/审计日志）可见；`/competitions` CTA 正常降级显示"暂无报名中的赛事"。修复版主 bundle `index-BYwLVIN-.js`（相对 `/api/v1`）。
- **nginx 限流实测生效**：30 个并发请求 → 21×200（1+burst20）+ 9×503（超出被拒）。
- backend 日志：`赛事报名异步导出 worker 已启动`，无报错。
- 管理端登录（admin/admin，真实密码）→ 后台「赛事报名」菜单可见。

**注意事项 / 踩坑（本次新增）：**
- **坑 #10：本地 `frontend/.env` 会把绝对 API 地址烤进生产 bundle。** 2026-09-15 本地新增 `frontend/.env`（内容 `VITE_API_BASE_URL=http://localhost:4000/api/v1`，供本地开发），当天 `npm run build` 未加覆盖 → 生产 bundle 全部 API 请求指向访问者本机 → 登录/CTA 全挂。此前几次部署没踩坑纯属当时**没有** `frontend/.env`。**构建生产包必须**：`cd frontend && VITE_API_BASE_URL= npm run build`，并在构建后 `grep -o 'http://localhost:4000[^"]' dist/assets/index-*.js` 自检（输出必须为空）；服务端期望相对路径 `/api/v1`（HTTPS/HTTP/IP 三种入口通吃）。
- **坑 #11：PWA 旧 Service Worker 卡 waiting，用户刷新多少次都拿坏包。** 坏包（坑 #10）上线约 40 分钟后修复，但已访问用户的浏览器里旧 SW 仍从 CacheStorage 回放坏 bundle：workbox 产物只有 `clientsClaim` 没有 `skipWaiting`，新 SW 装好后须**等用户关掉所有站内标签页**才能激活；且前端 nginx 的 `Clear-Site-Data "cache"` 只清 HTTP 缓存，**清不掉 SW 的 CacheStorage**（那需要 `"storage"`，会连带清登录 token，勿用）。**修复**：`vite.config.ts` 的 VitePWA 增加 `workbox: { skipWaiting: true, clientsClaim: true }` 重新构建部署——此后新 SW 检测到更新即插即用，普通刷新 1-2 次自愈，无需关标签页。**应急话术**：用户侧立刻恢复 = 关闭所有 jsqfhk.com 标签页再重开 / Cmd+Shift+R 强刷 / 无痕窗口。
- **坑 #9：rsync 无 `--delete` 导致服务器残留已删除的迁移目录，`migrate deploy` 会重放。** 本地已删 `20260723_exam_student/`、`20260723_wrong_question_streak/`（被 `0_init` 取代），但服务器上旧目录仍在；清掉 `_prisma_migrations` 记录后执行 `migrate deploy`，这两个旧迁移被**重新执行**（幸好 SQL 全部 `IF NOT EXISTS` 幂等，零副作用）。事后已删服务器残留目录+记录。**教训**：结构变更加 `migrate deploy` 前先核对服务器 `backend/prisma/migrations/` 目录与本地一致，或 rsync 加 `--delete`（谨慎）。
- **deploy.md 此前严重滞后于服务器实际状态**：服务器已有域名 jsqfhk.com + HTTPS（Let's Encrypt）+ 5 个 nginx server 块，文档还停留在纯 IP:80 双块时代；`.env` 的 CORS/VITE 也已换域名。本次已按实际状态全面刷新本文档（用户要求「本地 deploy.md 与服务器保持一致并且最新」）。
- **管理员真实密码仍是 `admin`**（非 `Admin@2026`、非 `admin123`）。如需重置：管理端改密或 DB bcrypt 更新。
- **赛事报名 CTA 在无 OPEN 赛事时降级为提示条**（"暂无报名中的赛事"），没有任何可点击入口——需管理员后台「赛事报名」先创建报名中的赛事，CTA 才出现「新建参赛单位/已有 ID 登录/后台管理」三入口。`/competitions` 页「赛事报名」tab 是**默认激活**的，点击无视觉变化属正常。
- **当晚追加：已在服务器创建正式赛事（id=1）**，复刻本地库配置：`2026 全国青少年航空航天模拟飞行锦标赛`（OPEN，报名 2026-10-01~11-30 北京时间，比赛 12-15，北京；POST `/admin/event/competitions` 自动初始化 12 组别 + 12 科目）。此前"本地正常、服务器不行"的根源即本地库有此记录而服务器库没有。创建后浏览器实测：CTA 三入口出现（"报名中 · 还剩 76 天"），点「新建参赛单位」正确路由到 `/event-registration/create` 并渲染表单。
- `EVENT_REGISTRATION_ENCRYPTION_KEY` 必须永久保持一致，更换 = 历史密文作废；丢失需从本文件/服务器 .env 找回。
- 仓库内 `scripts/deploy-event-registration.sh` 假设 git 部署 + 无残留迁移目录，与本服务器 rsync 流程不完全匹配，实际操作以上述步骤为准。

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
PASSWORD='<SSH_PASSWORD见本地记录>'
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
PASSWORD='<SSH_PASSWORD见本地记录>'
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
- **新增坑 #8：SSH 密码含 `)` `{` `}` `?` 等元字符，跨 SSH+eval 嵌套引号会被 shell 误解析。** 早期 `eval "$SSHC '...'"` 写法因密码里的 `)` 报 `syntax error near unexpected token )`，且密集短连接偶发 `Permission denied (publickey,password)`（疑似 sshd/连接速率限制，等 10s+ 重试即恢复）。**解法**：放弃 `eval`/alias，用本地 `PASSWORD='<SSH_PASSWORD见本地记录>'`（单引号）+ 远端 `echo '$PASSWORD' | sudo -S`（单引号包住本地展开后的字面量），sudo 用 `-S` 从 stdin 读密码（远端无 TTY）。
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
PASSWORD='<SSH_PASSWORD见本地记录>'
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
PASSWORD='<SSH_PASSWORD见本地记录>'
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
