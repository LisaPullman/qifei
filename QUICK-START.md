# 奇飞航空 - 快速部署步骤（Docker Compose）

## ✅ 已完成的配置

1. **SSH免密登录已配置**
   - SSH别名: `qifei-prod`
   - 可直接使用: `ssh qifei-prod`

2. **部署脚本已准备**
   - `deploy.sh` - 一键部署
   - `deploy-menu.sh` - 交互式菜单
   - `scripts/upload-files.sh` - 仅上传文件

3. **环境配置已创建**
   - `.env.production` - 生产环境变量

---

## 🚀 立即开始部署

### 第一步：安装 Docker（仅首次）

```bash
ssh qifei-prod
```

```bash
sudo apt update && \
sudo apt install -y docker.io docker-compose git && \
sudo systemctl start docker && \
sudo systemctl enable docker && \
sudo usermod -aG docker ubuntu && \
echo "Docker安装完成！请退出并重新登录"
```

```bash
exit
```

### 第二步：验证安装

```bash
ssh qifei-prod

docker --version
docker-compose --version

exit
```

### 第三步：打包上传

```bash
cd /Users/foxai/Desktop/qifei

# 创建服务器目录
ssh qifei-prod "mkdir -p /home/ubuntu/qifei"

# 打包上传（这一步可能需要几分钟）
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
scp .env.production qifei-prod:/home/ubuntu/qifei/.env

# 服务器解压
ssh qifei-prod "cd /home/ubuntu/qifei && tar xzf qifei.tar.gz"

echo "文件上传完成！"
```

### 第四步：启动服务

```bash
ssh qifei-prod
cd /home/ubuntu/qifei
sudo docker-compose up -d --build
```

**注意**: 首次构建需要几分钟，请耐心等待。

### 第五步：检查服务状态

```bash
sudo docker-compose ps
sudo docker-compose logs -f
```

按 `Ctrl+C` 可退出日志查看。

### 第六步：初始化数据库（首次必须）

```bash
sudo docker-compose exec -T backend npx prisma db push
sudo docker-compose exec -T backend npx prisma db seed
```

---

## 🎉 完成！

- **前端**: http://43.143.108.114:8080
- **后端健康检查**: http://43.143.108.114:4000/health

---

## 📝 常用命令

```bash
# 查看服务状态
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose ps"

# 查看日志
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose logs -f"

# 重启服务
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose restart"

# 停止服务
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose down"
```

---

## 🔄 更新代码

```bash
cd /Users/foxai/Desktop/qifei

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
ssh qifei-prod "cd /home/ubuntu/qifei && sudo docker-compose up -d --build"
```

---

## 📞 需要帮助？

查看详细文档：
- `README-DEPLOY.md`
- `DEPLOYMENT.md`
- `ssh/ssh.md`
