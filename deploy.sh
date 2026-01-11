#!/bin/bash

# 部署奇飞航空项目到生产服务器
# 服务器: 43.143.108.114

set -e

SERVER="qifei-prod"
DEPLOY_DIR="/home/ubuntu/qifei"

echo "======================================"
echo "开始部署奇飞航空项目"
echo "======================================"

# 1. 检查SSH连接
echo "1. 检查SSH连接..."
ssh $SERVER "echo 'SSH连接正常'"

# 2. 在服务器上安装必要的依赖
echo "2. 安装Docker和依赖..."
ssh $SERVER 'bash -s' <<'ENDSSH'
set -e

# 更新包管理器
sudo apt update

# 安装Docker
if ! command -v docker &> /dev/null; then
    echo "安装Docker..."
    sudo apt install -y docker.io
    sudo systemctl start docker
    sudo systemctl enable docker
    sudo usermod -aG docker ubuntu
fi

# 安装Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "安装Docker Compose..."
    sudo apt install -y docker-compose
fi

# 安装Git
if ! command -v git &> /dev/null; then
    sudo apt install -y git
fi

echo "Docker版本: $(docker --version)"
echo "Docker Compose版本: $(docker-compose --version)"
ENDSSH

# 3. 创建部署目录
echo "3. 创建部署目录..."
ssh $SERVER "mkdir -p $DEPLOY_DIR"

# 4. 上传项目文件（排除不必要的文件）
echo "4. 上传项目文件..."
rsync -avz --delete \
    --exclude 'node_modules' \
    --exclude '.git' \
    --exclude 'dist' \
    --exclude 'build' \
    --exclude '.env' \
    --exclude '*.log' \
    --exclude 'mp4' \
    --exclude 'pic' \
    -e "ssh" \
    ./ $SERVER:$DEPLOY_DIR/

# 5. 创建环境变量文件
echo "5. 配置环境变量..."
ssh $SERVER "cat > $DEPLOY_DIR/.env" <<'ENV'
# 数据库配置
DATABASE_URL=postgresql://qifei:qifei123@postgres:5432/qifei_db

# Redis配置
REDIS_HOST=redis
REDIS_PORT=6379

# JWT密钥
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# 后端配置
PORT=3000
NODE_ENV=production

# 前端配置
VITE_API_URL=http://43.143.108.114:3000/api/v1

# Nginx配置
NGINX_PORT=80
ENV

# 6. 在服务器上构建和启动服务
echo "6. 启动Docker服务..."
ssh $SERVER "cd $DEPLOY_DIR && bash -s" <<'ENDSSH'
set -e

# 停止现有服务
docker-compose down || true

# 构建并启动服务
docker-compose up -d --build

# 等待服务启动
echo "等待服务启动..."
sleep 10

# 运行数据库迁移
echo "运行数据库迁移..."
docker-compose exec -T backend npx prisma migrate deploy || echo "迁移失败，可能需要手动运行"

# 运行数据库种子
echo "运行数据库种子..."
docker-compose exec -T backend npx prisma db seed || echo "种子数据失败，可能已经存在"

# 显示运行状态
docker-compose ps

echo "======================================"
echo "部署完成！"
echo "======================================"
echo "前端地址: http://43.143.108.114"
echo "后端API: http://43.143.108.114:3000"
echo ""
echo "查看日志: docker-compose logs -f"
echo "重启服务: docker-compose restart"
echo "停止服务: docker-compose down"
ENDSSH

echo ""
echo "======================================"
echo "部署成功完成！"
echo "======================================"
echo "访问地址: http://43.143.108.114"
echo ""
