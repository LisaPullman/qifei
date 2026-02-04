# 更新部署记录 (Qifei)

日期: 2026-02-04
服务器: 43.143.108.114 (Ubuntu 24.04)

## 目标
- 使用 scp 打包上传代码
- 清空服务器 Docker 数据并同步本地 Docker 数据
- 使用 docker-compose 重建服务
- 按防火墙规则配置 Nginx 反代

## 1) 本地打包并上传
```
# 本地打包（排除大文件/无关目录）
 tar czf /tmp/qifei-deploy.tar.gz \
   --exclude 'node_modules' \
   --exclude '.git' \
   --exclude 'build' \
   --exclude '.env' \
   --exclude '*.log' \
   --exclude 'mp4' \
   --exclude 'pic' \
   --exclude 'SSH' \
   --exclude 'scripts' \
   --exclude 'frontend/dist' \
   --exclude 'backend/dist' \
   --exclude 'mobile-clone/ios' \
   --exclude 'mobile-clone/android' \
   --exclude 'mobile-clone/dev_tools' \
   --exclude 'mobile-clone/screenshots' \
   --exclude 'mobile-clone/*.pdf' \
   .

# 上传（先传到 /home/ubuntu，再 sudo 移动）
scp -i SSH/foxai.pem /tmp/qifei-deploy.tar.gz ubuntu@43.143.108.114:/home/ubuntu/
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "sudo mkdir -p /home/ubuntu/qifei && sudo mv /home/ubuntu/qifei-deploy.tar.gz /home/ubuntu/qifei/"
```

## 2) 备份并同步本地 Docker 数据
本地导出：
```
# 导出本地 volume 数据
 docker run --rm -v qifei_postgres_data:/data -v /tmp:/backup alpine sh -c 'cd /data && tar czf /backup/qifei_postgres_data.tar.gz .'
 docker run --rm -v qifei_redis_data:/data -v /tmp:/backup alpine sh -c 'cd /data && tar czf /backup/qifei_redis_data.tar.gz .'

# 上传到服务器
scp -i SSH/foxai.pem /tmp/qifei_postgres_data.tar.gz /tmp/qifei_redis_data.tar.gz root@43.143.108.114:/home/ubuntu/qifei/
```

服务器清空并恢复：
```
# 停服并删除旧 volume（如需保留数据可去掉 -v）
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "cd /home/ubuntu/qifei && sudo docker-compose down -v"

# 解压代码
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "cd /home/ubuntu/qifei && sudo tar xzf qifei-deploy.tar.gz"

# 恢复 volume 数据
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "sudo docker run --rm -v qifei_postgres_data:/data -v /home/ubuntu/qifei:/backup alpine sh -c 'cd /data && tar xzf /backup/qifei_postgres_data.tar.gz'"
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "sudo docker run --rm -v qifei_redis_data:/data -v /home/ubuntu/qifei:/backup alpine sh -c 'cd /data && tar xzf /backup/qifei_redis_data.tar.gz'"
```

## 3) 环境变量与数据库密码
服务器 `.env` 使用：
```
POSTGRES_PASSWORD=QiFei@2026SecurePassword
```
由于本地 volume 的数据库密码为 `postgres`，在服务器上执行一次密码更新：
```
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 \
  "docker exec -e PGPASSWORD=postgres aerospace-db psql -U postgres -d aerospace -c \"ALTER USER postgres WITH PASSWORD 'QiFei@2026SecurePassword';\""
```

同时根据防火墙仅开放 `80/443`，调整前后端地址：
```
CORS_ORIGIN=http://43.143.108.114
VITE_API_BASE_URL=http://43.143.108.114/api/v1
```
更新后重建 backend/fronted 容器。

## 4) Nginx 反代配置
根据防火墙仅开放 `80/443`，使用 Nginx 统一对外入口：
- `/` -> 前端静态站点
- `/api/` -> 后端 API
- `/health|/ready|/live` -> 后端健康检查

`nginx/nginx.conf` 已移除对不存在的 `mobile-clone-web` 上游。

## 5) 启动服务
```
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "cd /home/ubuntu/qifei && sudo docker-compose up -d --build"
# 防火墙仅放行 80/443，启动带 Nginx 反代的 profile
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "cd /home/ubuntu/qifei && sudo docker-compose --profile with-nginx up -d"
```

## 6) 验证
```
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "cd /home/ubuntu/qifei && sudo docker-compose ps"
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "curl -I http://localhost/"
ssh -i SSH/foxai.pem ubuntu@43.143.108.114 "curl -I http://localhost:4000/health"
```

## 访问地址
- Web (Nginx): http://43.143.108.114
- 后端 API: http://43.143.108.114/api/v1

说明：防火墙仅放行 `80/443/22`（`5432` 为本地回环），因此外网只能访问 Nginx 入口。
