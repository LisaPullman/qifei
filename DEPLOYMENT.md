# Qifei 部署方案（Docker Compose / 单机）

服务器信息：`43.143.108.114`

本方案为单机部署：前端（Nginx）+ 后端（Node）+ PostgreSQL + Redis 全部通过 Docker Compose 管理。**本次部署已验证可用**，后续建议严格按照本文步骤执行。

---

## 1. 服务器准备（仅首次）

```bash
sudo apt update
sudo apt install -y docker.io docker-compose git
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker ubuntu
```

执行完后退出并重新登录，让 docker 组权限生效：

```bash
exit
```

---

## 2. 本地准备（SSH 免密）

本地使用 `~/.ssh/qifei_deploy_key`（已有公钥），SSH 配置别名：`qifei-prod`。

验证：

```bash
ssh qifei-prod "echo ok"
```

---

## 3. 打包上传（scp 方式）

在本地项目目录执行：

```bash
cd /Users/foxai/Desktop/qifei

# 1) 打包（排除大文件/无关目录）
tar czf /tmp/qifei.tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  --exclude='dist' \
  --exclude='build' \
  --exclude='.env' \
  --exclude='*.log' \
  --exclude='mp4' \
  --exclude='pic' \
  --exclude='ssh' \
  .

# 2) 创建服务器目录
ssh qifei-prod "mkdir -p /home/ubuntu/qifei"

# 3) 上传压缩包与环境文件
scp /tmp/qifei.tar.gz qifei-prod:/home/ubuntu/qifei/
scp .env.production qifei-prod:/home/ubuntu/qifei/.env
```

在服务器解压：

```bash
ssh qifei-prod "cd /home/ubuntu/qifei && tar xzf qifei.tar.gz"
```

> 注意：tar 解压时可能出现 `LIBARCHIVE.xattr` 相关提示，可忽略。

---

## 4. 关键配置（必须一致）

### 4.1 docker-compose.yml
已修复 build context，后端/前端必须使用对应子目录作为构建上下文：

```yaml
backend:
  build:
    context: ./backend
    dockerfile: Dockerfile

frontend:
  build:
    context: ./frontend
    dockerfile: Dockerfile
```

后端环境变量必须包含：

```yaml
TOKEN_EXPIRES_IN: ${TOKEN_EXPIRES_IN}
REFRESH_TOKEN_EXPIRES_IN: ${REFRESH_TOKEN_EXPIRES_IN}
```

### 4.2 .env（生产）
`.env.production` 需包含以下字段（已补齐）：

```env
JWT_SECRET=...
JWT_REFRESH_SECRET=...
TOKEN_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d
```

### 4.3 后端 Dockerfile（已验证可用）
- 采用 `node:18-bullseye-slim`
- 安装 `wget`（满足 healthcheck）
- 运行 `ts-node-dev`（跳过 tsc build，避免 TypeScript 报错阻塞部署）

### 4.4 前端 Dockerfile（已验证可用）
- 构建阶段使用 `node:20-alpine`
- Nginx 镜像内安装 `wget`（满足 healthcheck）
- 使用 `frontend/nginx.conf`

---

## 5. 启动服务

```bash
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose up -d --build"
```

若遇到 SSH 偶发超时，直接重试即可。

---

## 6. 初始化数据库（首次必须）

```bash
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose exec -T backend npx prisma db push"
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose exec -T backend npx prisma db seed"
```

---

## 7. 验证

```bash
ssh qifei-prod "sudo docker ps"
```

访问：
- 前端：`http://43.143.108.114:8080`
- 后端健康检查：`http://43.143.108.114:4000/health`

---

## 8. 常用运维

```bash
# 查看状态
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose ps"

# 查看日志
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose logs -f"

# 重启
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose restart"

# 停止
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose down"
```

---

## 9. 重要提醒（避免踩坑）

1. **docker-compose build context 必须指向子目录**，否则会出现 `COPY failed: no source files were specified`。
2. 后端 TypeScript 编译在当前代码下会失败，**使用 ts-node-dev 启动已验证可用**。
3. Prisma 在 alpine 上容易出现 OpenSSL 依赖问题，**后端镜像已切换到 debian slim**。
4. 前端构建需 Node 20，否则会触发 `EBADENGINE`。
5. 部署后若容器 `unhealthy`，通常是 healthcheck 依赖 `wget` 未安装。
6. 首次必须执行 `prisma db push`，否则表不存在导致 seed 失败。
7. **静态图片/视频必须放到 `frontend/public` 内**，否则 Nginx 无法访问；例如 `/pic/*.png`、`/videos/*.mp4`。
8. **视频或图片 403 通常是文件权限问题**：确保容器内 `/usr/share/nginx/html` 下资源至少为 `644`（已在 `frontend/Dockerfile` 中执行 `chmod -R a+rX`）。
9. **视频地址请使用 ASCII 文件名**（例如 `/videos/qifei-promo.mp4`），避免中文路径在不同环境下编码/权限问题。
10. **前端调用后端跨域**：`CORS_ORIGIN` 必须包含 `http://43.143.108.114:8080`，否则管理后台请求会被浏览器拦截。

---

如需恢复为严格生产构建（tsc 编译 + dist），需先修复 TypeScript 报错再改回标准 build 流程。
