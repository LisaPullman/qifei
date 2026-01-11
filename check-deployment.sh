#!/bin/bash

echo "======================================"
echo "检查部署状态"
echo "======================================"
echo ""

# 检查服务器连接
echo "1. 检查SSH连接..."
if ssh -o ConnectTimeout=5 qifei-prod 'echo OK' > /dev/null 2>&1; then
    echo "✓ SSH连接正常"
else
    echo "✗ SSH连接失败"
    exit 1
fi

# 检查Docker
echo ""
echo "2. 检查Docker..."
ssh qifei-prod 'docker --version && docker-compose --version' 2>/dev/null | head -2

# 检查文件
echo ""
echo "3. 检查项目文件..."
ssh qifei-prod 'ls /home/ubuntu/qifei/docker-compose.yml /home/ubuntu/qifei/.env 2>&1 | grep -v "cannot access"'

# 检查容器状态
echo ""
echo "4. 检查Docker容器状态..."
ssh qifei-prod 'cd /home/ubuntu/qifei && docker-compose ps 2>/dev/null || echo "容器未启动"'

# 检查日志
echo ""
echo "5. 查看最近日志..."
ssh qifei-prod 'cd /home/ubuntu/qifei && docker-compose logs --tail=10 2>/dev/null || echo "无日志"'

echo ""
echo "======================================"
echo "检查完成"
echo "======================================"
echo ""
echo "如需启动服务，请运行:"
echo "  ssh qifei-prod 'cd /home/ubuntu/qifei && docker-compose up -d --build'"
echo ""
echo "查看实时日志:"
echo "  ssh qifei-prod 'cd /home/ubuntu/qifei && docker-compose logs -f'"
echo ""
