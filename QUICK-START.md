# 奇飞航空 - 手动部署步骤

## ✅ 已完成的配置

1. **SSH免密登录已配置**
   - SSH别名: `qifei-prod`
   - 可以直接使用: `ssh qifei-prod` 登录服务器

2. **部署脚本已准备**
   - `deploy.sh` - 完整自动部署
   - `deploy-menu.sh` - 交互式菜单
   - `test-server.sh` - 服务器状态检查

3. **环境配置已创建**
   - `.env.production` - 生产环境变量

## 🚀 立即开始部署

### 第一步：安装Docker（在服务器上执行一次即可）

打开新终端，执行以下命令：

```bash
ssh qifei-prod
```

登录后，复制粘贴以下命令：

```bash
sudo apt update && \
sudo apt install -y docker.io docker-compose git && \
sudo systemctl start docker && \
sudo systemctl enable docker && \
sudo usermod -aG docker ubuntu && \
echo "Docker安装完成！请退出并重新登录"
```

然后执行：
```bash
exit
```

### 第二步：验证Docker安装

重新登录并检查：

```bash
ssh qifei-prod
docker --version
docker-compose --version
exit
```

如果看到版本号，说明安装成功！

### 第三步：上传项目并部署

在本地Mac终端执行：

```bash
cd /Users/foxai/Desktop/qifei

# 创建服务器目录
ssh qifei-prod "mkdir -p /home/ubuntu/qifei"

# 上传文件（这一步可能需要几分钟）
rsync -avz --progress \
    --exclude 'node_modules' \
    --exclude '.git' \
    --exclude 'dist' \
    --exclude 'build' \
    --exclude '*.log' \
    --exclude 'mp4' \
    --exclude 'pic' \
    ./ qifei-prod:/home/ubuntu/qifei/

# 上传环境配置
scp .env.production qifei-prod:/home/ubuntu/qifei/.env

echo "文件上传完成！"
```

### 第四步：启动服务

登录服务器并启动：

```bash
ssh qifei-prod
cd /home/ubuntu/qifei
docker-compose up -d --build
```

**注意**: 首次构建需要5-10分钟，请耐心等待

### 第五步：检查服务状态

```bash
# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

按 `Ctrl+C` 可以退出日志查看

### 第六步：初始化数据库

```bash
# 运行数据库迁移
docker-compose exec backend npx prisma migrate deploy

# 添加种子数据
docker-compose exec backend npx prisma db seed

# 创建管理员账户
docker-compose exec backend npm run create-admin
```

## 🎉 完成！

访问以下地址：

- **前端**: http://43.143.108.114:8080
- **后端API**: http://43.143.108.114:4000
- **API文档**: http://43.143.108.114:4000/api-docs

## 📝 常用命令速查

```bash
# 查看服务状态
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose ps"

# 查看日志
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose logs -f"

# 重启服务
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose restart"

# 停止服务
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose down"
```

## 🔄 更新代码

当需要更新代码时：

```bash
cd /Users/foxai/Desktop/qifei

# 上传新代码
rsync -avz --progress \
    --exclude 'node_modules' \
    ./ qifei-prod:/home/ubuntu/qifei/

# 重新构建
ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose up -d --build"
```

## ⚠️ 故障处理

如果遇到问题：

1. **查看完整日志**
   ```bash
   ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose logs"
   ```

2. **重启所有服务**
   ```bash
   ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose restart"
   ```

3. **完全重新部署**
   ```bash
   ssh qifei-prod "cd /home/ubuntu/qifei && docker-compose down && docker-compose up -d --build"
   ```

## 📞 需要帮助？

查看详细文档：
- `README-DEPLOY.md` - 完整部署指南
- `ssh/ssh.md` - SSH配置说明
- `DEPLOYMENT.md` - 架构说明
