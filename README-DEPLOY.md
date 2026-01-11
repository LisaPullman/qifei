# 奇飞航空项目部署指南

## 服务器配置完成 ✓

- **服务器IP**: 43.143.108.114
- **SSH别名**: qifei-prod
- **免密登录**: 已配置 ✓

## 快速部署（推荐）

### 方式一：使用交互式菜单

```bash
cd /Users/foxai/Desktop/qifei
./deploy-menu.sh
```

选择 `6` 进行一键完整部署

### 方式二：手动执行命令

#### 1. 首次部署 - 安装Docker（仅需一次）

打开新的终端窗口，执行：

```bash
ssh qifei-prod
```

登录后执行：

```bash
# 安装Docker和必要工具
sudo apt update
sudo apt install -y docker.io docker-compose git

# 启动Docker
sudo systemctl start docker
sudo systemctl enable docker

# 添加用户到docker组
sudo usermod -aG docker ubuntu

# 退出并重新登录
exit
```

重新登录验证：

```bash
ssh qifei-prod
docker --version
docker-compose --version
exit
```

#### 2. 上传项目文件（scp 打包方式）

在本地执行：

```bash
cd /Users/foxai/Desktop/qifei

# 创建部署目录
ssh qifei-prod "mkdir -p /home/ubuntu/qifei"

# 打包（排除无关目录）
tar czf /tmp/qifei.tar.gz \
    --exclude 'node_modules' \
    --exclude '.git' \
    --exclude 'dist' \
    --exclude 'build' \
    --exclude '.env' \
    --exclude '*.log' \
    --exclude 'mp4' \
    --exclude 'pic' \
    --exclude 'ssh' \
    .

# 上传压缩包与环境配置
scp /tmp/qifei.tar.gz qifei-prod:/home/ubuntu/qifei/
scp .env.production qifei-prod:/home/ubuntu/qifei/.env

# 服务器解压
ssh qifei-prod "cd /home/ubuntu/qifei && tar xzf qifei.tar.gz"
```

#### 3. 启动服务

```bash
# 登录到服务器
ssh qifei-prod

# 进入项目目录
cd /home/ubuntu/qifei

# 启动所有服务（首次启动会自动构建镜像，需要等待几分钟）
sudo docker-compose up -d --build

# 查看启动状态
sudo docker-compose ps

# 查看实时日志
sudo docker-compose logs -f
```

按 `Ctrl+C` 退出日志查看

#### 4. 初始化数据库（首次部署必须）

```bash
# 在服务器上执行（确保还在 /home/ubuntu/qifei 目录）
sudo docker-compose exec -T backend npx prisma db push
sudo docker-compose exec -T backend npx prisma db seed
```

## 访问应用

部署成功后，可以通过以下地址访问：

- **前端页面**: http://43.143.108.114:8080
- **后端API**: http://43.143.108.114:4000
- **API文档**: http://43.143.108.114:4000/api-docs

## 常用运维命令

### 查看服务状态

```bash
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose ps"
```

### 查看日志

```bash
# 查看所有服务日志
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose logs -f"

# 查看特定服务日志
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose logs -f backend"
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose logs -f frontend"
```

### 重启服务

```bash
# 重启所有服务
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose restart"

# 重启特定服务
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose restart backend"
```

### 停止服务

```bash
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose down"
```

### 更新代码并重新部署

```bash
cd /Users/foxai/Desktop/qifei

# 重新打包上传
tar czf /tmp/qifei.tar.gz \
    --exclude 'node_modules' \
    --exclude '.git' \
    --exclude 'dist' \
    --exclude 'build' \
    --exclude '.env' \
    --exclude '*.log' \
    --exclude 'mp4' \
    --exclude 'pic' \
    --exclude 'ssh' \
    .
scp /tmp/qifei.tar.gz qifei-prod:/home/ubuntu/qifei/
ssh qifei-prod "cd /home/ubuntu/qifei && tar xzf qifei.tar.gz"

# 重新构建并启动
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose up -d --build"
```

## 故障排查

### 1. 服务无法启动

```bash
# 查看详细日志
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose logs"

# 检查端口占用
ssh qifei-prod "sudo netstat -tulpn | grep -E ':(80|443|4000|8080|5432|6379)'"
```

### 2. 数据库连接失败

```bash
# 检查数据库容器状态
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose ps db"

# 查看数据库日志
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose logs db"
```

### 3. 前端无法访问后端

```bash
# 检查后端是否运行
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose ps backend"

# 测试后端API
ssh qifei-prod "curl http://localhost:4000/health"
```

### 4. 完全重置（慎用，会删除所有数据）

```bash
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose down -v"
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose up -d --build"
```

## 安全建议

### 1. 修改默认密码

编辑 `.env.production` 文件，修改：
- `POSTGRES_PASSWORD`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`

### 2. 配置防火墙

```bash
ssh qifei-prod << 'EOF'
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 4000/tcp
sudo ufw allow 8080/tcp
sudo ufw enable
EOF
```

### 3. 定期备份

```bash
# 备份数据库
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose exec -T db pg_dump -U postgres aerospace > backup_$(date +%Y%m%d_%H%M%S).sql"

# 下载备份到本地
scp qifei-prod:/home/ubuntu/qifei/backup_*.sql ~/backups/
```

## 监控建议

### 查看资源使用

```bash
# 查看容器资源使用
ssh qifei-prod "docker stats --no-stream"

# 查看磁盘空间
ssh qifei-prod "df -h"

# 查看内存使用
ssh qifei-prod "free -h"
```

## 项目文件说明

- `deploy.sh` - 自动化部署脚本
- `deploy-menu.sh` - 交互式部署菜单
- `.env.production` - 生产环境配置
- `docker-compose.yml` - Docker编排配置
- `DEPLOYMENT.md` - 详细部署文档
- `ssh/ssh.md` - SSH配置文档

## 获取帮助

如遇问题，请：
1. 查看日志文件
2. 检查服务器资源
3. 参考 `DEPLOYMENT.md` 详细文档
4. 查看 `ssh/ssh.md` SSH配置说明
