#!/bin/bash

# 部署奇飞航空项目到生产服务器（Docker Compose）
# 服务器: 43.143.108.114

set -e

SERVER="qifei-prod"
DEPLOY_DIR="/home/ubuntu/qifei"
ARCHIVE="/tmp/qifei.tar.gz"

echo "======================================"
echo "开始部署奇飞航空项目"
echo "======================================"

# 1. 检查SSH连接
echo "1. 检查SSH连接..."
ssh $SERVER "echo 'SSH连接正常'"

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

# 3. 打包并上传项目文件
echo "3. 打包并上传项目文件..."
tar czf "$ARCHIVE" \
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

ssh $SERVER "mkdir -p $DEPLOY_DIR"
scp "$ARCHIVE" $SERVER:$DEPLOY_DIR/
scp .env.production $SERVER:$DEPLOY_DIR/.env

echo "4. 解压项目文件..."
ssh $SERVER "cd $DEPLOY_DIR && tar xzf qifei.tar.gz"

# 5. 在服务器上构建和启动服务
echo "5. 启动Docker服务..."
ssh $SERVER "cd $DEPLOY_DIR && bash -s" <<'ENDSSH'
set -e

# 停止现有服务
sudo docker-compose down || true

# 构建并启动服务
sudo docker-compose up -d --build

# 等待服务启动
echo "等待服务启动..."
sleep 10

# 初始化数据库（首次必须）
echo "初始化数据库..."
sudo docker-compose exec -T backend npx prisma db push || echo "db push 失败，请手动检查"
sudo docker-compose exec -T backend npx prisma db seed || echo "seed 失败，可能已存在"

# 显示运行状态
sudo docker-compose ps

echo "======================================"
echo "部署完成！"
echo "======================================"
echo "前端地址: http://43.143.108.114:8080"
echo "后端API: http://43.143.108.114:4000"
echo ""
echo "查看日志: sudo docker-compose logs -f"
echo "重启服务: sudo docker-compose restart"
echo "停止服务: sudo docker-compose down"
ENDSSH

echo ""
echo "======================================"
echo "部署成功完成！"
echo "======================================"
echo "访问地址: http://43.143.108.114"
echo ""
