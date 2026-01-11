#!/bin/bash

# 步骤2: 上传项目文件到服务器

SERVER="qifei-prod"
DEPLOY_DIR="/home/ubuntu/qifei"

echo "======================================"
echo "上传项目文件到服务器"
echo "======================================"

# 创建部署目录
ssh $SERVER "mkdir -p $DEPLOY_DIR"

# 上传项目文件（排除不必要的文件）
echo "正在同步文件..."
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
    --exclude 'scripts' \
    -e "ssh" \
    ./ $SERVER:$DEPLOY_DIR/

# 复制环境变量文件
echo "上传环境配置..."
scp .env.production $SERVER:$DEPLOY_DIR/.env

echo "文件上传完成！"
ssh $SERVER "ls -la $DEPLOY_DIR"
