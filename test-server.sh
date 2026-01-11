#!/bin/bash

# 快速验证脚本 - 测试SSH和服务器状态

echo "======================================"
echo "测试SSH连接和服务器状态"
echo "======================================"
echo ""

echo "1. 测试SSH免密登录..."
if ssh -o ConnectTimeout=5 qifei-prod 'echo "✓ SSH连接成功"'; then
    echo ""
else
    echo "✗ SSH连接失败"
    exit 1
fi

echo "2. 检查服务器基本信息..."
ssh qifei-prod << 'EOF'
echo "主机名: $(hostname)"
echo "系统: $(lsb_release -ds)"
echo "内核: $(uname -r)"
echo ""
EOF

echo "3. 检查Docker安装..."
ssh qifei-prod << 'EOF'
if command -v docker &> /dev/null; then
    echo "✓ Docker已安装: $(docker --version)"
else
    echo "✗ Docker未安装 - 请运行部署脚本安装"
fi

if command -v docker-compose &> /dev/null; then
    echo "✓ Docker Compose已安装: $(docker-compose --version)"
else
    echo "✗ Docker Compose未安装 - 请运行部署脚本安装"
fi
EOF

echo ""
echo "4. 检查磁盘空间..."
ssh qifei-prod 'df -h / | tail -n 1'

echo ""
echo "5. 检查内存..."
ssh qifei-prod 'free -h | grep Mem'

echo ""
echo "======================================"
echo "检查完成！"
echo "======================================"
echo ""
echo "下一步："
echo "  如果Docker未安装，请运行: ./deploy-menu.sh 然后选择 2"
echo "  如果一切就绪，请运行: ./deploy-menu.sh 然后选择 6"
echo ""
