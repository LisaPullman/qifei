# Qifei 单机部署记录（含 mobile-clone）

日期：2026-01-22
服务器：`43.143.108.114`
部署目录：`/opt/qifei`

## 环境链接规则（本地/服务器）

为避免线上指向本地地址，必须按环境区分链接：

- 本地环境（开发/测试）：使用本地链接（`localhost`/`127.0.0.1`），便于调试。
- 服务器环境（生产）：使用公网链接（本机公网 IP 或域名）。

建议统一用环境变量控制（示例）：

- 本地 `.env` / `frontend/.env`  
  - `VITE_API_BASE_URL=http://localhost:4000/api/v1`  
  - `VITE_QIFEIBAO_URL=http://localhost:3001`
- 服务器 `/opt/qifei/.env`（或 `.env.production`）  
  - `VITE_API_BASE_URL=http://43.143.108.114:4000/api/v1`  
  - `VITE_QIFEIBAO_URL=http://43.143.108.114:3001`

如需本地测试线上环境，显式替换为公网地址即可；但**发布前务必恢复为上述规则**。

## 1. SSH 免密登录（root）

本地准备私钥（来自 `SSH/qifei.pem`）：

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
cp /Users/foxai/Desktop/qifei/SSH/qifei.pem ~/.ssh/qifei.pem
chmod 600 ~/.ssh/qifei.pem
```

本地 SSH 配置（可选）：

```ssh-config
Host qifei-root
  HostName 43.143.108.114
  User root
  IdentityFile ~/.ssh/qifei.pem
  IdentitiesOnly yes
```

给 root 添加公钥（来源 `SSH/ssh.md` 里的公钥）：

```bash
ssh qifei-ubuntu "sudo mkdir -p /root/.ssh && sudo chmod 700 /root/.ssh"
ssh qifei-ubuntu "echo 'ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQCiPJYHvPf5So9tNNvPzJy4LdUlJq8ftOt/QeHoonS4Zf5l3ERPKl3psGSrvNzGltBZc5fbcAb9kI0FBGrClVAuzo7ZVeH+sLRiXc6SizXtf3ryMFoAK5A6nC6fKy0/+TNrcpTzZz6o6BeTzbHC+R7/oqJo0m3bhKnT9yLej7/DnvNkvzxAExE5jX6UqWFFTzgw7MGCE3Zol9XpG3ZISdWdLBzStdr7ZKPk4z+r3h6j5d9SiVtZNGTOj7bda0wWew6YzeXXI2LkxMA0kWpfuP/nkIr0BRU/k4vp2RPDSYHXjWpBRACxZYkLe4YOgy1LlUWd6U8tHumyOy6R+4pi9pyd skey-huthi2b9' | sudo tee -a /root/.ssh/authorized_keys >/dev/null"
ssh qifei-ubuntu "sudo chmod 600 /root/.ssh/authorized_keys"
```

验证：

```bash
ssh qifei-root "whoami"
```

## 2. 服务器安装依赖（Docker + Compose + Git）

```bash
ssh qifei-root "apt update && apt install -y docker.io docker-compose git && systemctl enable docker && systemctl start docker"
```

如 Docker Hub 访问慢，配置镜像源：

```bash
ssh qifei-root "mkdir -p /etc/docker && cat > /etc/docker/daemon.json <<'JSON'
{\"registry-mirrors\":[\"https://mirror.ccs.tencentyun.com\"]}
JSON
systemctl restart docker"
```

## 3. 打包上传代码

本地打包：

```bash
cd /Users/foxai/Desktop/qifei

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
```

上传并解压：

```bash
ssh qifei-root "mkdir -p /opt/qifei"
rsync -av /tmp/qifei.tar.gz qifei-root:/opt/qifei/qifei.tar.gz
scp /Users/foxai/Desktop/qifei/.env.production qifei-root:/opt/qifei/.env
ssh qifei-root "cd /opt/qifei && tar xzf qifei.tar.gz"
```

## 4. 启动主项目（后端 + 前端 + DB + Redis）

```bash
ssh qifei-root "cd /opt/qifei && docker-compose up -d --build"
```

初始化数据库：

```bash
ssh qifei-root "cd /opt/qifei && docker-compose exec -T backend npx prisma db push"
ssh qifei-root "cd /opt/qifei && docker-compose exec -T backend npx prisma db seed"
```

## 5. Nginx 反向代理

本项目 `nginx/nginx.conf` 是 server 配置块，需挂载到 `/etc/nginx/conf.d/default.conf`。
由于 docker-compose v1 在重建 nginx 时偶发 `ContainerConfig` 报错，最终使用手动容器方式：

```bash
ssh qifei-root "docker rm -f aerospace-nginx >/dev/null 2>&1 || true"
ssh qifei-root "docker run -d --name aerospace-nginx --restart unless-stopped \
  --network qifei_aerospace-network -p 80:80 \
  -v /opt/qifei/nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro nginx:alpine"
```

## 6. 部署 mobile-clone（Web）

使用 Docker 的 Node 镜像进行构建：

```bash
ssh qifei-root "docker run --rm -v /opt/qifei/mobile-clone:/app -w /app node:20-alpine sh -c 'npm install'"
ssh qifei-root "docker run --rm -v /opt/qifei/mobile-clone:/app -w /app node:20-alpine sh -c 'npm run web:build'"
```

启动静态服务（端口 3001）：

```bash
ssh qifei-root "docker rm -f mobile-clone-web >/dev/null 2>&1 || true"
ssh qifei-root "docker run -d --name mobile-clone-web --restart unless-stopped -p 3001:80 \
  -v /opt/qifei/mobile-clone/dist:/usr/share/nginx/html:ro nginx:alpine"
```

## 7. 验证

```bash
ssh qifei-root "docker ps"
ssh qifei-root "curl -s -o /dev/null -w '%{http_code}\n' http://localhost/"
ssh qifei-root "curl -s -o /dev/null -w '%{http_code}\n' http://localhost:4000/health"
ssh qifei-root "curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3001/"
```

访问：
- 前端（经 Nginx）：`http://43.143.108.114/`
- 前端直连：`http://43.143.108.114:8080/`
- 后端 API：`http://43.143.108.114:4000/`
- mobile-clone Web：`http://43.143.108.114:3001/`

## 8. 更新部署流程（后续）

```bash
cd /Users/foxai/Desktop/qifei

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

rsync -av /tmp/qifei.tar.gz qifei-root:/opt/qifei/qifei.tar.gz
scp /Users/foxai/Desktop/qifei/.env.production qifei-root:/opt/qifei/.env
ssh qifei-root "cd /opt/qifei && tar xzf qifei.tar.gz"

ssh qifei-root "cd /opt/qifei && docker-compose up -d --build"

# 如 mobile-clone 有更新
ssh qifei-root "docker run --rm -v /opt/qifei/mobile-clone:/app -w /app node:20-alpine sh -c 'npm run web:build'"
ssh qifei-root "docker rm -f mobile-clone-web >/dev/null 2>&1 || true"
ssh qifei-root "docker run -d --name mobile-clone-web --restart unless-stopped -p 3001:80 \
  -v /opt/qifei/mobile-clone/dist:/usr/share/nginx/html:ro nginx:alpine"
```
