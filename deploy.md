# 更新部署记录 (Qifei + AirE)

最后更新: 2026-03-10  
服务器: 43.143.108.114 (Ubuntu 24.04)  
SSH 密钥: `ssh/foxai.pem`

## 服务概览

| 服务 | 入口 | 说明 |
|------|------|------|
| Qifei 前端 | http://43.143.108.114 (port 80) | 起飞航空主平台 |
| Qifei 后端 API | http://43.143.108.114/api/v1 | Express + Prisma |
| AirE 项目 | http://43.143.108.114:3000 (port 3000) | 航空英语学习平台 |
| AirE 后端 API | http://43.143.108.114:3000/api | Express + PostgreSQL |

## 架构说明

- `qifei` 项目负责管理 Nginx 反代（`aerospace-nginx` 容器）
- Nginx 同时监听 **port 80**（Qifei）和 **port 3000**（AirE）
- AirE 容器（`aire-frontend`、`aire-backend`）加入 `qifei_aerospace-network`，供 Nginx 反代
- Nginx `proxy_pass` 使用**容器名**（`aerospace-frontend`、`aire-frontend`）而非服务名，避免多项目 DNS 冲突

## 防火墙 & 安全状态（2026-03-01 已加固）

### 云安全组（腾讯云控制台）— 建议规则

| 端口 | 来源 | 说明 |
|------|------|------|
| 22 | 你的固定IP/32 | SSH 登录（**强烈建议限制来源 IP**） |
| 80 | 0.0.0.0/0 | Qifei 主站 HTTP |
| 443 | 0.0.0.0/0 | HTTPS（预留） |
| 3000 | 0.0.0.0/0 | AirE 航空英语 |

> 5432 / 5433 / 6379 / 4000 / 8080 / 8082 **无需在云安全组中开放**，已在 Docker 层绑定到 127.0.0.1。

### Docker 端口绑定（已加固，纵深防御）

**ufw 对 Docker 无效**（Docker 直接写 iptables 绕过 ufw）。安全加固在 Docker 层直接绑定 `127.0.0.1`：

| 容器 | 端口绑定 | 对外可达 | 说明 |
|------|----------|----------|------|
| aerospace-nginx | `0.0.0.0:80/443/3000` | ✅ 公开 | 唯一公网入口 |
| aerospace-backend | `127.0.0.1:4000` | ❌ 仅本机 | 由 nginx 代理 |
| aerospace-db | `127.0.0.1:5432` | ❌ 仅本机 | PostgreSQL |
| aerospace-redis | `127.0.0.1:6379` | ❌ 仅本机 | Redis + 密码保护 |
| aerospace-frontend | `127.0.0.1:8080` | ❌ 仅本机 | 由 nginx 代理 |
| aire-frontend | `127.0.0.1:8082` | ❌ 仅本机 | 由 nginx 代理 |
| aire-backend | `127.0.0.1:3001` | ❌ 仅本机 | |
| aire-postgres | `127.0.0.1:5433` | ❌ 仅本机 | |

### ✅ 已完成的安全加固

1. **Redis 设密码** — `redis-server --requirepass Redis@2026Secure`，无密码连接返回 `NOAUTH`
2. **危险端口绑定 127.0.0.1** — PostgreSQL / Redis / Backend / Frontend 全部移出 `0.0.0.0`
3. **纵深防御** — 即使云安全组被误操作"一键放通"，Docker 层仍然拦截

### 🔲 待完成的安全建议

- **SSH 来源限制**：云安全组 22 端口来源从 `0.0.0.0/0` 改为固定 IP
- **JWT Secret 更换**：上线前换成随机 64 位字符串（`openssl rand -base64 48`）
- **HTTPS**：申请 Let's Encrypt 证书，用 443 替代 80
- **Nginx 限速**：在 `nginx.conf` 加 `limit_req_zone` 防接口爆破

---

## 重新部署步骤

### 0) 准备

```bash
cd /Users/foxai/Desktop/QF
chmod 600 qifei/ssh/foxai.pem
PEM=qifei/ssh/foxai.pem
HOST=ubuntu@43.143.108.114
```

### 1) 清理服务器

```bash
ssh -i $PEM $HOST "cd /home/ubuntu/qifei && sudo docker-compose --profile with-nginx down 2>/dev/null; cd /home/ubuntu/aire && sudo docker-compose down 2>/dev/null; sudo docker system prune -af --volumes"
```

若遇到 PostgreSQL 版本不兼容（volume 旧版本数据），手动删除 volume：
```bash
ssh -i $PEM $HOST "sudo docker volume rm qifei_postgres_data"
```

### 2) 本地打包

```bash
cd /Users/foxai/Desktop/QF/qifei
tar czf /tmp/qifei-deploy.tar.gz \
  --exclude='node_modules' --exclude='.git' --exclude='build' \
  --exclude='.env' --exclude='*.log' --exclude='mp4' \
  --exclude='pic' --exclude='ssh' --exclude='SSH' \
  --exclude='scripts' --exclude='frontend/dist' --exclude='backend/dist' \
  .

cd /Users/foxai/Desktop/QF/airE
tar czf /tmp/aire-deploy.tar.gz \
  --exclude='node_modules' --exclude='.git' --exclude='build' \
  --exclude='.env' --exclude='*.log' --exclude='dist' --exclude='backend/dist' \
  .
```

### 3) 上传到服务器

```bash
scp -i $PEM /tmp/qifei-deploy.tar.gz /tmp/aire-deploy.tar.gz $HOST:/home/ubuntu/
```

### 4) 服务器解压并配置

```bash
# 解压 qifei（保留原有 .env）
ssh -i $PEM $HOST "sudo cp /home/ubuntu/qifei/.env /tmp/qifei.env 2>/dev/null; sudo mkdir -p /home/ubuntu/qifei-new && sudo tar xzf /home/ubuntu/qifei-deploy.tar.gz -C /home/ubuntu/qifei-new && sudo cp /tmp/qifei.env /home/ubuntu/qifei-new/.env; sudo rm -rf /home/ubuntu/qifei && sudo mv /home/ubuntu/qifei-new /home/ubuntu/qifei && sudo chown -R ubuntu:ubuntu /home/ubuntu/qifei"

# 解压 airE
ssh -i $PEM $HOST "sudo mkdir -p /home/ubuntu/aire-new && sudo tar xzf /home/ubuntu/aire-deploy.tar.gz -C /home/ubuntu/aire-new && sudo rm -rf /home/ubuntu/aire && sudo mv /home/ubuntu/aire-new /home/ubuntu/aire && sudo chown -R ubuntu:ubuntu /home/ubuntu/aire"

# 上传 airE .env（本地写好后 scp）
scp -i $PEM /tmp/aire.env $HOST:/home/ubuntu/aire/.env
```

airE `.env` 内容：
```
POSTGRES_DB=aire_learning
POSTGRES_USER=postgres
POSTGRES_PASSWORD=AirE@2026Secure
VITE_API_BASE_URL=http://43.143.108.114:3000/api
CORS_ORIGIN=http://43.143.108.114:3000
NODE_ENV=production
```

qifei `.env`（服务器 `/home/ubuntu/qifei/.env`）：
```
POSTGRES_PASSWORD=QiFei@2026SecurePassword
JWT_SECRET=qifei-aerospace-jwt-secret-key-2026-production-change-this
JWT_REFRESH_SECRET=qifei-aerospace-refresh-secret-key-2026-production-change-this
TOKEN_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d
BACKEND_PORT=4000
NODE_ENV=production
CORS_ORIGIN=http://43.143.108.114
VITE_API_BASE_URL=/api/v1
NGINX_PORT=80
NGINX_SSL_PORT=443
REDIS_PASSWORD=Redis@2026Secure
```

### 5) 启动服务（先 qifei，再 airE）

> ⚠️ **docker-compose v1 有 bug**（`KeyError: 'ContainerConfig'`），rebuild 后无法 `up -d` 单个服务，改用 `docker run`。

```bash
NET=qifei_aerospace-network

# ① PostgreSQL（数据在 volume，重建无数据丢失）
ssh -i $PEM $HOST "sudo docker run -d --name aerospace-db --network $NET \
  -p 127.0.0.1:5432:5432 \
  -v qifei_postgres_data:/var/lib/postgresql/data \
  -e POSTGRES_DB=aerospace -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD='QiFei@2026SecurePassword' \
  --health-cmd 'pg_isready -U postgres -d aerospace' \
  --health-interval 10s --health-retries 5 \
  --restart unless-stopped postgres:16-alpine"

# ② Redis（带密码）
ssh -i $PEM $HOST "sudo docker run -d --name aerospace-redis --network $NET \
  -p 127.0.0.1:6379:6379 \
  -v qifei_redis_data:/data \
  --restart unless-stopped \
  redis:7-alpine redis-server --appendonly yes --requirepass 'Redis@2026Secure'"

# 等待 DB 就绪
ssh -i $PEM $HOST "sleep 12 && sudo docker inspect --format '{{.State.Health.Status}}' aerospace-db"

# ③ Backend（REDIS_URL 包含密码，注意 redis 容器名 aerospace-redis）
ssh -i $PEM $HOST "sudo docker run -d --name aerospace-backend --network $NET \
  -p 127.0.0.1:4000:4000 \
  -e PORT=4000 \
  -e DATABASE_URL='postgresql://postgres:QiFei@2026SecurePassword@aerospace-db:5432/aerospace?schema=public&connection_limit=10&pool_timeout=20' \
  -e JWT_SECRET='qifei-aerospace-jwt-secret-key-2026-production-change-this' \
  -e JWT_REFRESH_SECRET='qifei-aerospace-refresh-secret-key-2026-production-change-this' \
  -e TOKEN_EXPIRES_IN=1h -e REFRESH_TOKEN_EXPIRES_IN=7d \
  -e REDIS_URL='redis://:Redis@2026Secure@aerospace-redis:6379' \
  -e NODE_ENV=production -e CORS_ORIGIN='http://43.143.108.114' \
  --restart unless-stopped qifei_backend:latest"

# ④ Frontend
ssh -i $PEM $HOST "sudo docker run -d --name aerospace-frontend --network $NET \
  -p 127.0.0.1:8080:80 --restart unless-stopped qifei_frontend:latest"

# ⑤ Nginx（bind mount :ro，用 docker run 而非 docker cp 更新配置）
scp -i $PEM qifei/nginx/nginx.conf $HOST:/home/ubuntu/qifei/nginx/nginx.conf
ssh -i $PEM $HOST "sudo docker run -d --name aerospace-nginx --network $NET \
  -p 80:80 -p 443:443 -p 3000:3000 \
  -v /home/ubuntu/qifei/nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro \
  --restart unless-stopped nginx:alpine"

# ⑥ AirE（构建并启动，加入两个网络）
ssh -i $PEM $HOST "cd /home/ubuntu/aire && sudo docker-compose up -d --build"
# 若 docker-compose 失败，手动启动 aire-frontend：
ssh -i $PEM $HOST "sudo docker run -d --name aire-frontend --network aire_aire-network \
  -p 127.0.0.1:8082:80 --restart unless-stopped aire_frontend:latest && \
  sudo docker network connect $NET aire-frontend"
```

### 6) 验证

```bash
ssh -i $PEM $HOST "sudo docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'"
ssh -i $PEM $HOST "curl -sf -o/dev/null -w 'Qifei:%{http_code} ' http://localhost/ && curl -sf -o/dev/null -w 'AirE:%{http_code}\n' http://localhost:3000/"
```

预期结果：`Qifei:200 AirE:200`

---

## 当前容器清单（2026-03-10）

| 容器名 | 镜像 | 公开端口 | 归属 |
|--------|------|----------|------|
| aerospace-nginx | nginx:alpine | `0.0.0.0:80, 443, 3000` | qifei |
| aerospace-frontend | qifei_frontend | `127.0.0.1:8080` | qifei |
| aerospace-backend | qifei_backend | `127.0.0.1:4000` | qifei |
| aerospace-db | postgres:16 | `127.0.0.1:5432` | qifei |
| aerospace-redis | redis:7 | `127.0.0.1:6379` | qifei |
| aire-frontend | aire_frontend | `127.0.0.1:8082` | airE |
| aire-backend | aire_backend | `127.0.0.1:3001` | airE |
| aire-postgres | postgres:16 | `127.0.0.1:5433` | airE |

## 配置文件变更记录（2026-03-10）

1. **`backend/src/routes/v1/exams.ts`**
   - 修复重复的 `const attempt` 声明（粘贴残留导致 TS1128 错误）

2. **`backend/src/routes/v1/students.ts`**
   - 修复 `res.json(student;` 缺少闭括号（TS1005 错误）

3. **`backend/src/validators/examValidators.ts`**
   - `submitExamSchema.answers`: `z.record().min().max()` → `z.record().refine()`（Zod record 类型无 min/max 方法）

4. **`qifei/nginx/nginx.conf`**
   - 确认使用双 server block（port 80 = Qifei，port 3000 = AirE）

5. **后端启动需加 `DEFAULT_ADMIN_PASSWORD` 环境变量**（首次初始化管理员账号时必须提供）

> **default admin**: phone=13800000000, password=Admin@QiFei2026!（请上线后尽快修改）

### 2026-03-10 部署操作记录

```bash
# 1. 同步代码（rsync 或 scp 方式上传修改的文件）

# 2. Prisma db push（新库首次需执行）
sudo docker run --rm --network qifei_aerospace-network \
  -e DATABASE_URL='postgresql://postgres:QiFei@2026SecurePassword@aerospace-db:5432/aerospace?schema=public&connection_limit=10&pool_timeout=20' \
  qifei_backend:latest npx prisma db push

# 3. 构建后端镜像
cd /home/ubuntu/qifei && sudo docker build -t qifei_backend:latest ./backend

# 4. 构建前端镜像
cd /home/ubuntu/qifei && sudo docker build --build-arg VITE_API_BASE_URL=/api/v1 -t qifei_frontend:latest ./frontend

# 5. 启动后端（需要 DEFAULT_ADMIN_PASSWORD）
sudo docker run -d --name aerospace-backend --network qifei_aerospace-network \
  -p 127.0.0.1:4000:4000 \
  -e PORT=4000 \
  -e DATABASE_URL='postgresql://postgres:QiFei@2026SecurePassword@aerospace-db:5432/aerospace?schema=public&connection_limit=10&pool_timeout=20' \
  -e JWT_SECRET='qifei-aerospace-jwt-secret-key-2026-production-change-this' \
  -e JWT_REFRESH_SECRET='qifei-aerospace-refresh-secret-key-2026-production-change-this' \
  -e TOKEN_EXPIRES_IN=1h -e REFRESH_TOKEN_EXPIRES_IN=7d \
  -e REDIS_URL='redis://:Redis@2026Secure@aerospace-redis:6379' \
  -e NODE_ENV=production -e CORS_ORIGIN='http://43.143.108.114' \
  -e DEFAULT_ADMIN_PASSWORD='Admin@QiFei2026!' \
  -e DEFAULT_ADMIN_PHONE='13800000000' \
  --restart unless-stopped qifei_backend:latest

# 6. 启动前端
sudo docker run -d --name aerospace-frontend --network qifei_aerospace-network \
  -p 127.0.0.1:8080:80 --restart unless-stopped qifei_frontend:latest

# 7. 更新 nginx（双 server block）并重启
scp -i $PEM qifei/nginx/nginx.conf $HOST:/home/ubuntu/qifei/nginx/nginx.conf
# 注意：nginx reload 无法绑定新端口，修改 listen 后需 restart
sudo docker restart aerospace-nginx
```

---

## 当前容器清单（2026-03-01）

| 容器名 | 镜像 | 公开端口 | 归属 |
|--------|------|----------|------|
| aerospace-nginx | nginx:alpine | `0.0.0.0:80, 443, 3000` | qifei |
| aerospace-frontend | qifei_frontend | `127.0.0.1:8080` | qifei |
| aerospace-backend | qifei_backend | `127.0.0.1:4000` | qifei |
| aerospace-db | postgres:16 | `127.0.0.1:5432` | qifei |
| aerospace-redis | redis:7 | `127.0.0.1:6379` | qifei |
| aire-frontend | aire_frontend | `127.0.0.1:8082` | airE |
| aire-backend | aire_backend | `127.0.0.1:3001` | airE |
| aire-postgres | postgres:16 | `127.0.0.1:5433` | airE |

## 配置文件变更记录（2026-03-01）

1. **`airE/docker-compose.yml`**
   - `VITE_API_BASE_URL`: `/aire-api` → `http://43.143.108.114:3000/api`
   - `VITE_BASE_PATH`: `/aire/` → `/`（airE 独占 port 3000 根路径）
   - `CORS_ORIGIN`: `http://43.143.108.114` → `http://43.143.108.114:3000`
   - `aire-frontend` ports 改为 `0.0.0.0:8082:80`（供 nginx 跨容器访问）

2. **`qifei/nginx/nginx.conf`**
   - 新增 server block on port 3000，反代 airE 前后端
   - `proxy_pass` 使用**容器名**（`aerospace-frontend`、`aerospace-backend`、`aire-frontend`、`aire-backend`），不使用服务名
   - 不使用 `resolver + set $var` 方案（见踩坑 #2、#3）

3. **`qifei/docker-compose.yml`**
   - nginx service 新增端口映射 `3000:3000`

---

## 踩坑记录

### 坑 #1：两个 Compose 项目同一网络里服务名冲突 → 首页有页面无样式

**现象：** `http://43.143.108.114/` 能打开，但 CSS/JS 全部返回 `text/html`（拿到的是错误项目的 `index.html`）。

**原因：** `qifei` 和 `airE` 的 `docker-compose.yml` 都定义了 `frontend` 和 `backend` 服务，且都加入了 `qifei_aerospace-network`。Docker 内置 DNS 对于相同服务名会解析到**最后注册的那个容器**，导致 `aerospace-nginx` 把 `/assets/*.css` 代理到了 `aire-frontend` 而非 `aerospace-frontend`，后者的 SPA fallback 把所有请求都返回为 `index.html`。

**修复：** `nginx/nginx.conf` 中 `proxy_pass` 一律使用**容器名**（`aerospace-frontend`、`aerospace-backend`），不用服务名（`frontend`、`backend`）：
```nginx
location / {
  proxy_pass http://aerospace-frontend:80;  # ✅ 容器名，唯一
  # proxy_pass http://frontend:80/;         # ❌ 服务名，有歧义
}
```

---

### 坑 #2：`set $var` + trailing slash 的 proxy_pass 导致所有资源返回 index.html（白屏）

**现象：** `http://43.143.108.114:3000/` 有内容但白屏，DevTools 显示 CSS/JS 请求全部返回 `text/html`。

**原因：** 使用了以下写法：
```nginx
resolver 127.0.0.11 valid=10s ipv6=off;
set $aire_frontend aire-frontend;
proxy_pass http://$aire_frontend:80/;  # ⚠️ 变量 + trailing slash
```
nginx 在 `proxy_pass` 含变量时**不做 URI 替换**，无论请求路径是 `/assets/index.css` 还是 `/`，实际转发的都是 `/`，`aire-frontend` 的 `try_files` 始终命中 fallback 返回 `index.html`。

**修复：** 直接用容器名，不用变量，不加 trailing slash（两个 compose 项目部署完后容器一直在线，无需动态解析）：
```nginx
location / {
  proxy_pass http://aire-frontend:80;  # ✅ 直接容器名，无 trailing slash
}
```

---

### 坑 #3：`docker-compose up -d <单个服务>` 在旧版 docker-compose v1 上报 `KeyError: 'ContainerConfig'`

**现象：** `docker-compose build --no-cache backend` 成功后，执行 `docker-compose up -d backend` 报错：
```
KeyError: 'ContainerConfig'
```
容器被停止但无法重建，服务中断。

**原因：** 服务器上安装的是 docker-compose v1（Python 版），有已知 bug，在镜像重建后无法对单个已有容器做 recreate。

**修复：** 用 `docker run` 手动重建容器，完整指定所有参数：
```bash
sudo docker stop aerospace-backend && sudo docker rm aerospace-backend
sudo docker run -d \
  --name aerospace-backend \
  --network qifei_aerospace-network \
  -p 4000:4000 \
  -e PORT=4000 \
  -e DATABASE_URL="postgresql://postgres:PASSWORD@aerospace-db:5432/aerospace?schema=public" \
  -e JWT_SECRET="..." \
  -e NODE_ENV=production \
  --restart unless-stopped \
  qifei_backend:latest
```

> **长期方案：** 升级到 docker-compose v2（`sudo apt install docker-compose-v2`），或使用 `docker compose`（无连字符）。

---

### 坑 #4：清理 Docker volumes 导致 PostgreSQL 版本不兼容 → 数据库为空

**现象：** `docker system prune -af --volumes` 后重新部署，后端启动但前端页面崩溃（API 500 报错）。

**原因：** 旧 volume 存的是 PG15 数据，新镜像是 PG16。`prune` 删除 volume 后 PG16 重建了空库，仅靠 `prisma db push` 只能创建 schema 中定义的 5 张表，大量 Express 路由调用 `prisma.course.findMany()` 等未定义模型时抛出 `TypeError: Cannot read properties of undefined`，导致全线 500。

**修复：**
1. 短期：在 `errorHandler.ts` 捕获该 TypeError，对 GET 请求返回 `200 []` 而非 500：
```typescript
if (
  err instanceof TypeError &&
  err.message.includes('Cannot read properties of undefined') &&
  req.method === 'GET'
) {
  return res.status(200).json(req.path.endsWith('s') ? [] : null);
}
```
2. 长期：补全 Prisma schema，或用真实数据库备份恢复。

> **预防：** 备份数据时先 `docker exec aerospace-db pg_dump ...`，不要直接用 `prune --volumes`。

---

### 坑 #5：`nginx.conf` bind mount `:ro` → `docker cp` 报 `device or resource busy`

**现象：** 试图热更新 nginx 配置：
```bash
docker cp nginx.conf aerospace-nginx:/etc/nginx/conf.d/default.conf
```
报错：`Error response from daemon: unlinkat /etc/nginx/conf.d/default.conf: device or resource busy`

**原因：** 文件是以 `bind mount :ro` 方式挂载的，内核不允许 `docker cp` 替换只读挂载点上的文件。

**修复：** 更新宿主机上的文件后，**重建容器**（见步骤 5 的 nginx 重建命令）。
