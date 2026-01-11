# 奇飞航空项目部署文档

## 服务器信息
- **IP地址**: 43.143.108.114
- **用户名**: ubuntu
- **SSH配置**: qifei-prod (已配置免密登录)

## SSH公钥
```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIF2OaHygnPsdVRM+n9dEraIydjaZuBITPOOKXOKRBvfy qifei-deploy-key
```

## 快速部署步骤

### 1. 首次部署 - 安装Docker环境

```bash
# SSH连接到服务器
ssh qifei-prod

# 更新系统并安装Docker
sudo apt update
sudo apt install -y docker.io docker-compose git

# 启动Docker服务
sudo systemctl start docker
sudo systemctl enable docker

# 添加当前用户到docker组（需要重新登录才能生效）
sudo usermod -aG docker ubuntu

# 验证安装
docker --version
docker-compose --version

# 退出后重新登录以应用docker组权限
exit
```

### 2. 上传项目文件

```bash
# 在本地项目目录执行
cd /Users/foxai/Desktop/qifei

# 创建服务器部署目录
ssh qifei-prod "mkdir -p /home/ubuntu/qifei"

# 同步项目文件
rsync -avz --delete \
    --exclude 'node_modules' \
    --exclude '.git' \
    --exclude 'dist' \
    --exclude 'build' \
    --exclude '.env' \
    --exclude '*.log' \
    --exclude 'mp4' \
    --exclude 'pic' \
    --exclude 'ssh' \
    -e "ssh" \
    ./ qifei-prod:/home/ubuntu/qifei/

# 上传环境配置
scp .env.production qifei-prod:/home/ubuntu/qifei/.env
```

### 3. 启动服务

```bash
# SSH到服务器
ssh qifei-prod

# 进入项目目录
cd /home/ubuntu/qifei

# 启动所有服务
docker-compose up -d --build

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

### 4. 初始化数据库（首次部署）

```bash
# 在服务器上执行
cd /home/ubuntu/qifei

# 运行数据库迁移
docker-compose exec backend npx prisma migrate deploy

# 运行数据库种子（创建初始数据）
docker-compose exec backend npx prisma db seed

# 创建管理员账户（如果需要）
docker-compose exec backend npm run create-admin
```

## 访问地址

- **前端**: http://43.143.108.114:8080
- **后端API**: http://43.143.108.114:4000
- **API文档**: http://43.143.108.114:4000/api-docs

## 常用命令

```bash
# 查看运行状态
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose ps"

# 查看日志
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose logs -f"

# 重启服务
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose restart"

# 停止服务
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose down"

# 更新代码并重新部署
cd /Users/foxai/Desktop/qifei
rsync -avz --delete --exclude 'node_modules' --exclude '.git' -e "ssh" ./ qifei-prod:/home/ubuntu/qifei/
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose up -d --build"
```

## 一键部署脚本

使用项目根目录的 `deploy.sh` 脚本：

```bash
cd /Users/foxai/Desktop/qifei
./deploy.sh
```

## 故障排查

### 检查服务状态
```bash
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose ps"
```

### 查看特定服务日志
```bash
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose logs backend"
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose logs frontend"
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose logs db"
```

### 进入容器调试
```bash
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose exec backend sh"
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose exec frontend sh"
```

### 清理并重新构建
```bash
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose down -v && docker-compose up -d --build"
```

## 安全建议

1. **修改.env文件中的密钥**
   - JWT_SECRET
   - JWT_REFRESH_SECRET
   - POSTGRES_PASSWORD

2. **配置防火墙**
   ```bash
   ssh qifei-prod
   sudo ufw allow 22
   sudo ufw allow 80
   sudo ufw allow 443
   sudo ufw allow 4000
   sudo ufw allow 8080
   sudo ufw enable
   ```

3. **配置SSL证书（推荐）**
   - 使用Let's Encrypt免费证书
   - 配置Nginx反向代理

## 备份建议

```bash
# 备份数据库
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose exec -T db pg_dump -U postgres aerospace > backup_$(date +%Y%m%d).sql"

# 下载备份到本地
scp qifei-prod:/home/ubuntu/qifei/backup_*.sql ./backups/
```