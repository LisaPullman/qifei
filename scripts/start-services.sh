#!/bin/bash

# 步骤3: 在服务器上启动服务

SERVER="qifei-prod"
DEPLOY_DIR="/home/ubuntu/qifei"

echo "======================================"
echo "启动Docker服务"
echo "======================================"

ssh $SERVER "cd $DEPLOY_DIR && bash -s" <<'EOF'
set -e

echo "停止现有服务..."
docker-compose down || true

echo "拉取基础镜像..."
docker-compose pull || true

echo "构建并启动服务..."
docker-compose up -d --build

echo "等待服务启动..."
sleep 20

echo "显示运行状态..."
docker-compose ps

echo ""
echo "======================================"
echo "部署完成！"
echo "======================================"
echo "前端地址: http://43.143.108.114:8080"
echo "后端API: http://43.143.108.114:4000"
echo ""
echo "查看日志: ssh qifei-prod 'cd /home/ubuntu/qifei && docker-compose logs -f'"
EOF
