#!/bin/bash

# 步骤1: 检查服务器Docker安装状态

echo "======================================"
echo "检查服务器Docker状态"
echo "======================================"

ssh qifei-prod 'bash -s' <<'EOF'
if command -v docker &> /dev/null; then
    echo "✓ Docker已安装: $(docker --version)"
else
    echo "✗ Docker未安装"
fi

if command -v docker-compose &> /dev/null; then
    echo "✓ Docker Compose已安装: $(docker-compose --version)"
else
    echo "✗ Docker Compose未安装"
fi

if command -v git &> /dev/null; then
    echo "✓ Git已安装: $(git --version)"
else
    echo "✗ Git未安装"
fi
EOF
