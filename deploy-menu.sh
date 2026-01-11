#!/bin/bash

# 简化的分步部署脚本

echo "======================================"
echo "奇飞航空项目部署"
echo "======================================"
echo ""

# 显示菜单
echo "请选择要执行的步骤："
echo "1. 检查服务器状态"
echo "2. 安装Docker环境"
echo "3. 上传项目文件（打包+scp）"
echo "4. 启动服务"
echo "5. 初始化数据库"
echo "6. 一键完整部署"
echo "0. 退出"
echo ""
read -p "请输入选项 [0-6]: " choice

case $choice in
    1)
        echo "检查服务器状态..."
        ssh qifei-prod << 'EOF'
echo "=== 系统信息 ==="
uname -a
echo ""
echo "=== Docker状态 ==="
docker --version 2>&1 || echo "Docker未安装"
docker-compose --version 2>&1 || echo "Docker Compose未安装"
echo ""
echo "=== 磁盘空间 ==="
df -h /
echo ""
echo "=== 内存使用 ==="
free -h
EOF
        ;;
    
    2)
        echo "安装Docker环境..."
        ssh qifei-prod << 'EOF'
sudo apt update
sudo apt install -y docker.io docker-compose git
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu
echo "Docker安装完成，请重新登录服务器以应用权限"
EOF
        ;;
    
    3)
        echo "上传项目文件..."
        ssh qifei-prod "mkdir -p /home/ubuntu/qifei"
        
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
        scp .env.production qifei-prod:/home/ubuntu/qifei/.env
        echo "文件上传完成"
        ;;
    
    4)
        echo "启动服务..."
        ssh qifei-prod << 'EOF'
cd /home/ubuntu/qifei
sudo docker-compose down || true
sudo docker-compose up -d --build
sleep 10
sudo docker-compose ps
echo ""
echo "服务已启动"
echo "前端: http://43.143.108.114:8080"
echo "后端: http://43.143.108.114:4000"
EOF
        ;;
    
    5)
        echo "初始化数据库..."
        ssh qifei-prod << 'EOF'
cd /home/ubuntu/qifei
sudo docker-compose exec -T backend npx prisma db push || echo "db push 失败"
sudo docker-compose exec -T backend npx prisma db seed || echo "种子数据失败"
echo "数据库初始化完成"
EOF
        ;;
    
    6)
        echo "执行完整部署..."
        echo ""
        echo "步骤1/4: 上传文件..."
        ssh qifei-prod "mkdir -p /home/ubuntu/qifei"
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
        scp .env.production qifei-prod:/home/ubuntu/qifei/.env
        
        echo "步骤2/4: 启动服务..."
        ssh qifei-prod << 'EOF'
cd /home/ubuntu/qifei
sudo docker-compose down || true
sudo docker-compose up -d --build
EOF
        
        echo "步骤3/4: 等待服务就绪..."
        sleep 30
        
        echo "步骤4/4: 初始化数据库..."
        ssh qifei-prod << 'EOF'
cd /home/ubuntu/qifei
sudo docker-compose exec -T backend npx prisma db push || echo "db push 可能已完成"
sudo docker-compose exec -T backend npx prisma db seed || echo "种子数据可能已存在"
sudo docker-compose ps
EOF
        
        echo ""
        echo "======================================"
        echo "部署完成！"
        echo "======================================"
        echo "前端地址: http://43.143.108.114:8080"
        echo "后端API: http://43.143.108.114:4000"
        echo ""
        ;;
    
    0)
        echo "退出"
        exit 0
        ;;
    
    *)
        echo "无效选项"
        exit 1
        ;;
esac
