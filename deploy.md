# 部署记录 (Qifei + AirE)

最后更新: 2026-05-28
服务器: 1.117.58.243 (Ubuntu Server 24.04 LTS)
SSH 密钥: `SSH3/qifeinew2.pem`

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
| aerospace-db | postgres:16-alpine | `127.0.0.1:5432` | qifei |
| aerospace-redis | redis:7-alpine | `127.0.0.1:6379` | qifei |
| aire-frontend | aire-frontend (built) | `127.0.0.1:8082` | airE |
| aire-backend | aire-backend (built) | `127.0.0.1:3001` | airE |
| aire-postgres | postgres:16-alpine | `127.0.0.1:5433` | airE |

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

```bash
cd /Users/foxai/Desktop/QF
chmod 600 SSH3/qifeinew2.pem
PEM=SSH3/qifeinew2.pem
HOST=ubuntu@1.117.58.243
```

### 1) 清理服务器

```bash
ssh -i $PEM $HOST "cd /home/ubuntu/qifei && sudo docker compose down 2>/dev/null; cd /home/ubuntu/airE && sudo docker compose down 2>/dev/null; sudo docker system prune -af --volumes"
```

若遇到 PostgreSQL 版本不兼容（volume 旧版本数据），手动删除 volume：
```bash
ssh -i $PEM $HOST "sudo docker volume rm qifei_postgres_data"
```

### 2) 上传项目到服务器

```bash
rsync -avz --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  -e "ssh -i $PEM" /Users/foxai/Desktop/QF/qifei/ $HOST:~/qifei/

rsync -avz --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' \
  -e "ssh -i $PEM" /Users/foxai/Desktop/QF/airE/ $HOST:~/airE/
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

```bash
PEM=/Users/foxai/Desktop/QF/SSH3/qifeinew2.pem
HOST=ubuntu@1.117.58.243
```

### 1) 上传代码

```bash
rsync -avz --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' --exclude='.claude' \
  -e "ssh -i $PEM" /Users/foxai/Desktop/QF/qifei/ $HOST:~/qifei/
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

检查 docker-compose.yml 中 postgres 镜像版本是否与现有数据卷兼容（当前为 `postgres:16-alpine`）：

```bash
ssh -i $PEM $HOST "grep 'image: postgres' /home/ubuntu/qifei/docker-compose.yml"
```

若版本不一致（如本地改为 17 而服务器数据卷是 16），需改回：
```bash
ssh -i $PEM $HOST "sed -i 's/postgres:17-alpine/postgres:16-alpine/g' /home/ubuntu/qifei/docker-compose.yml"
```

### 4) 重建并重启容器

```bash
ssh -i $PEM $HOST "cd /home/ubuntu/qifei && sudo docker compose up -d --build --force-recreate"
```

若只改了前端：
```bash
ssh -i $PEM $HOST "cd /home/ubuntu/qifei && sudo docker compose up -d --build --force-recreate frontend"
```

### 5) 验证

```bash
ssh -i $PEM $HOST "sudo docker ps --format 'table {{.Names}}\t{{.Status}}'"
curl -sf http://1.117.58.243/health
curl -sf http://1.117.58.243:3000/health
```

---

## 更新记录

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
3. 修复 docker-compose.yml 中 postgres 版本不兼容问题（17→16）
4. 重建并重启 frontend、backend 容器
5. 验证所有 7 个容器健康

**注意事项：**
- rsync 会覆盖服务器 `.env` 文件，部署后必须恢复生产配置
- PostgreSQL 镜像版本必须与现有数据卷一致（当前为 16-alpine）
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
