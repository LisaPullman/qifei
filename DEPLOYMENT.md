# Qifei 部署方案（Ubuntu 22.04，单机部署）

服务器信息：`43.143.108.114`

本方案为单机部署：前端静态资源 + 后端 Node 服务 + PostgreSQL 均部署在同一台服务器上。基于你提供的配置：4 核 / 4GB / 40GB SSD / 3Mbps。

---

## 1. 服务器基础准备

```bash
sudo apt update
sudo apt install -y git curl ufw
```

建议增加 Swap（内存 4GB 情况下提升稳定性）：

```bash
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## 2. 安装 Node.js、PM2

建议使用 Node 18/20 LTS。

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm i -g pm2
```

---

## 3. 安装 PostgreSQL（本机）

推荐 PostgreSQL 14/15（与 Prisma 兼容）。

```bash
sudo apt install -y postgresql postgresql-contrib
```

创建数据库与用户：

```bash
sudo -u postgres psql <<'SQL'
CREATE DATABASE aerospace;
CREATE USER qifei_user WITH ENCRYPTED PASSWORD 'YOUR_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE aerospace TO qifei_user;
\c aerospace
GRANT ALL ON SCHEMA public TO qifei_user;
SQL
```

> 注意：你也可以继续使用 `postgres` 超级用户，但生产环境不推荐。

### PostgreSQL 配置建议
编辑 `/etc/postgresql/14/main/postgresql.conf`（版本目录根据实际安装版本）：

```
listen_addresses = '127.0.0.1'
max_connections = 100
shared_buffers = 256MB
work_mem = 4MB
maintenance_work_mem = 64MB
```

编辑 `/etc/postgresql/14/main/pg_hba.conf`，确保只允许本机连接：

```
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
```

重启 PostgreSQL：

```bash
sudo systemctl restart postgresql
```

---

## 4. 获取项目代码

```bash
git clone <你的仓库地址> qifei
cd qifei
```

---

## 5. 后端部署（Node + PM2）

### 配置环境变量（`backend/.env`）

```env
DATABASE_URL=postgresql://qifei_user:YOUR_STRONG_PASSWORD@localhost:5432/aerospace?schema=public
JWT_SECRET=YOUR_JWT_SECRET
JWT_REFRESH_SECRET=YOUR_REFRESH_SECRET
PORT=4000
NODE_ENV=production
CORS_ORIGIN=http://43.143.108.114
```

### 安装依赖、构建、运行

```bash
cd backend
npm install
npm run build
pm2 start dist/server.js --name qifei-backend
pm2 save
pm2 startup
```

### 初始化数据库（Prisma）

```bash
npx prisma db push
```

---

## 6. 前端部署（Vite Build + Nginx）

### 构建前端

```bash
cd ../frontend
npm install
npm run build
```

### 安装 Nginx

```bash
sudo apt install -y nginx
```

### 配置 Nginx
创建 `/etc/nginx/sites-available/qifei`：

```nginx
server {
    listen 80;
    server_name 43.143.108.114;

    root /var/www/qifei;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:4000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location ~* \.(jpg|jpeg|png|gif|svg|webp|mp4|css|js)$ {
        expires 30d;
        add_header Cache-Control "public, max-age=2592000, immutable";
    }
}
```

发布前端构建产物：

```bash
sudo mkdir -p /var/www/qifei
sudo rsync -av --delete ./dist/ /var/www/qifei/
```

启用站点：

```bash
sudo ln -s /etc/nginx/sites-available/qifei /etc/nginx/sites-enabled/qifei
sudo nginx -t
sudo systemctl restart nginx
```

---

## 7. 防火墙设置

```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw enable
```

---

## 8. 验证

- 前端：`http://43.143.108.114`
- 后端：`http://43.143.108.114/api/v1/health`（或 `http://43.143.108.114/api/v1/students`）

---

## 9. 重要建议

- 数据库不要开放公网端口（保持 `listen_addresses` 为 `127.0.0.1`）。
- 建议配置日志切割（logrotate）与数据库备份（pg_dump）。
- 带宽只有 3Mbps，尽量启用静态缓存、压缩图片/视频或使用 CDN。

---

如需我继续补充：
- HTTPS 证书配置（Let's Encrypt）
- 自动化部署脚本
- PostgreSQL 备份与恢复脚本
