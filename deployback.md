# 部署记录 (Qifei)

日期: 2026-01-24
服务器: 43.143.108.114 (Ubuntu 24.04)

## 目标
- 配置 SSH 免密登录 (root)
- 服务器安装 Docker + Compose
- 配置 Docker 镜像加速 (Tencent)
- 同步代码到服务器并使用 docker-compose 部署
- 启用 Nginx 反向代理

## 1) SSH 免密登录 (root)
本地使用私钥: `SSH/foxai.pem`

已执行:
- 将公钥写入服务器 `/root/.ssh/authorized_keys`
- 开启 SSH root key 登录:
  - `PermitRootLogin prohibit-password`
  - `PubkeyAuthentication yes`

本地 SSH 配置已更新 (满足 `ssh root@43.143.108.114` 直接连接):
```
Host 43.143.108.114
  HostName 43.143.108.114
  User root
  IdentityFile /Users/foxai/Desktop/qifei/SSH/foxai.pem
  IdentitiesOnly yes
  StrictHostKeyChecking no
  ServerAliveInterval 60
  ServerAliveCountMax 3
```

验证:
```
ssh root@43.143.108.114 'whoami'  # 返回 root
```

## 2) 安装项目依赖 (本地)
```
cd backend  && npm install
cd ../frontend && npm install
cd ../mobile-clone && npm install
```

备注: mobile-clone 存在 ESLint peer dependency 警告 (React Native 相关)，不影响安装。

## 3) 服务器安装 Docker / Compose + 镜像加速
由于 Docker 官方源握手失败，改用 Ubuntu 源安装:
```
apt-get update
apt-get install -y docker.io docker-compose
systemctl enable --now docker
```

配置 Tencent 镜像加速:
```
cat > /etc/docker/daemon.json <<'JSON'
{
  "registry-mirrors": [
    "https://mirror.ccs.tencentyun.com"
  ]
}
JSON
systemctl restart docker
```

## 4) 同步代码到服务器
目标目录: `/home/ubuntu/qifei`

打包并上传 (为保证可用性，排除体积巨大的移动端平台目录):
```
# 本地打包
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

# 上传
scp /tmp/qifei-deploy.tar.gz root@43.143.108.114:/home/ubuntu/qifei/

# 解压并拷贝生产环境变量
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && tar xzf qifei-deploy.tar.gz"
ssh root@43.143.108.114 "cp /home/ubuntu/qifei/.env.production /home/ubuntu/qifei/.env"
```

说明:
- mobile-clone 的 `ios/`, `android/`, `dev_tools/` 体积非常大，和服务器部署无关，因此排除。
- 如需移动端打包，请在本地或专用构建机准备完整目录。

## 5) 启动服务 (docker-compose)
```
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose down || true"
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose pull || true"
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose up -d --build"
```

## 6) 启用 Nginx 反向代理
```
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose --profile with-nginx up -d"
```

## 7) 服务检查
```
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose ps"
ssh root@43.143.108.114 "curl -I http://localhost/"          # 200
ssh root@43.143.108.114 "curl -I http://localhost:4000/health" # 200
```

## 访问地址
- Web (Nginx): http://43.143.108.114
- 前端: http://43.143.108.114:8080
- 后端 API: http://43.143.108.114:4000/api/v1
- mobile-clone (Web): http://43.143.108.114/qifeibao (主站同域)
- mobile-clone (直连): http://43.143.108.114:8081

## 后续更新部署
```
# 重新打包并上传 (同上 exclude)
scp /tmp/qifei-deploy.tar.gz root@43.143.108.114:/home/ubuntu/qifei/
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && tar xzf qifei-deploy.tar.gz"

# 重新构建并启动
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose up -d --build"
```

## mobile-clone (Web) 部署说明
由于仓库内缺少 `src/` 源码，无法在服务器上编译 Web 产物；改为直接使用 `mobile-clone/dist` 静态产物，通过 Nginx 容器托管。

服务名: `mobile-clone-web` (端口 8081 -> 容器 80)

启动/重建:
```
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose build --no-cache mobile-clone-web"
ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose up -d mobile-clone-web"
```

## mobile-clone iOS 蓝屏问题复盘与修复 (2026-01-24)
现象:
- iPhone Safari/Chrome 访问 `http://43.143.108.114:8081/` 时只有蓝色背景，需缩小页面才看到登录页。

根因分析:
- WebContainer 在 RN Web 中针对“大屏”会启用“桌面预览模式”（手机壳 + 居中容器）。在 iOS 上 `useWindowDimensions()` 可能误判视口尺寸为大屏，导致进入该模式。
- 同时 `#root` / 容器层级存在 `overflow: hidden` 与 `100vh`/`100dvh` 视口差异，导致内容被裁剪在可视区外。
- bundle 已加载但渲染内容被剪裁，因此表现为“蓝屏”。

修复要点:
1) 强制移动端不进入桌面预览模式
   - 在 `mobile-clone/dist/bundle.web.js` 的 WebContainer 逻辑中加入 UA 判断：
     - iPhone/iPad/Android 一律视为小屏，跳过“桌面预览模式”。
2) 放开移动端根容器裁剪
   - `mobile-clone/dist/index.html` 中移动端媒体规则：
     - `html, body` 改为 `overflow: auto`
     - `#root` 改为 `overflow: visible` + `min-height: 100dvh`
3) 修正根容器/子容器高度
   - `#root > div` 强制 `width:100%` / `height:100%` / `min-height:100dvh`
4) 可选性能优化
   - `mobile-clone/nginx.conf` 开启 gzip（bundle 体积大时明显改善首屏）

注意:
- 当前修复直接改 `dist` 产物（仓库缺少源码）。
- 若后续拿回源码，请在 `src/components/layout/WebContainer.tsx` 中同步 UA 判定与移动端样式策略。

标准修复步骤 (仅 dist 部署场景):
1) 本地修改
   - `mobile-clone/dist/bundle.web.js`:
     - WebContainer 增加移动端 UA 判断（iPhone/iPad/Android 不进入桌面预览）
     - 取消移动端容器 `overflow: hidden`
   - `mobile-clone/dist/index.html`:
     - 移动端媒体规则放开 `html/body` 与 `#root` 的 overflow
     - 添加 `#root > div` 宽高撑满与 `min-height: 100dvh`
   - `mobile-clone/nginx.conf`（可选）:
     - 开启 gzip 以优化首屏加载
2) 同步到服务器
   - `rsync -avz mobile-clone/dist/ root@43.143.108.114:/home/ubuntu/qifei/mobile-clone/dist/`
   - `rsync -avz mobile-clone/nginx.conf root@43.143.108.114:/home/ubuntu/qifei/mobile-clone/nginx.conf`
3) 重建容器
   - `ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose build --no-cache mobile-clone-web"`
   - `ssh root@43.143.108.114 "cd /home/ubuntu/qifei && docker-compose rm -sf mobile-clone-web && docker-compose up -d mobile-clone-web"`
