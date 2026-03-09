# 贡献指南

感谢您对起飞航空航天培训平台的关注！我们欢迎各种形式的贡献。

## 🤝 如何贡献

### 报告 Bug

请在 GitHub Issues 中提交问题，包含以下信息：
- 问题描述
- 复现步骤
- 预期行为
- 实际行为
- 环境信息（浏览器、操作系统等）
- 截图或错误日志

### 提交功能建议

1. 在 Issues 中讨论您的想法
2. 等待维护者确认
3. Fork 仓库并创建特性分支
4. 提交 Pull Request

### 代码贡献

1. Fork 项目
2. 创建您的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交您的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📝 开发规范

### 代码风格

- **JavaScript/TypeScript**: 使用 ESLint 和 Prettier
- **代码格式**: 遵循项目现有的代码风格
- **命名规范**:
  - 变量/函数: camelCase
  - 组件: PascalCase
  - 常量: UPPER_SNAKE_CASE
  - 数据库表: PascalCase
  - 数据库字段: camelCase

### Commit Message 规范

```
<type>(<scope>): <subject>

<body>

<footer>
```

**类型 (type)**:
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构代码
- `perf`: 性能优化
- `test`: 测试相关
- `chore`: 构建/工具链相关

**作用域 (scope)**:
- `backend`: 后端相关
- `frontend`: 前端相关
- `database`: 数据库相关
- `deploy`: 部署相关
- `docs`: 文档相关
- `pwa`: PWA 相关

**示例**:
```
feat(frontend): add student profile page
fix(backend): fix exam submission bug
docs: update API documentation
perf(database): add database indexes for better query performance
```

### 分支策略

- `main`: 生产环境分支
- `develop`: 开发环境分支
- `feature/*`: 功能分支
- `hotfix/*`: 紧急修复分支

## 🧪 测试

### 运行测试

```bash
# 后端测试
cd backend
pnpm test

# 前端测试
cd frontend
pnpm test
```

### 编写测试

我们鼓励为新的功能编写测试：
- 单元测试：测试独立功能
- 集成测试：测试组件间交互
- E2E 测试：测试完整用户流程

## 📖 文档

- 代码注释：为复杂逻辑添加注释
- API 文档：更新 Swagger/OpenAPI 文档
- README：更新相关文档
- 示例代码：提供使用示例

## 🎨 设计规范

### UI 组件

- 遵循 Ant Design 设计规范
- 使用项目定义的颜色和字体
- 确保响应式设计
- 保持组件一致性

### 颜色主题

- 主色：#0ea5e9 (天蓝色)
- 辅助色：#8b5cf6 (紫色)
- 背景色：#0a0a1a (深蓝黑)
- 文字色：根据背景自动调整

## ⚠️ 注意事项

### 避免的操作

- ❌ 不要提交敏感信息（密码、密钥等）
- ❌ 不要直接修改 main 分支
- ❌ 不要推送未经测试的代码
- ❌ 不要包含调试代码（console.log）

### 推荐的做法

- ✅ 编写清晰的 commit message
- ✅ 保持代码简洁和可读
- ✅ 添加适当的错误处理
- ✅ 遵循最小权限原则
- ✅ 及时更新依赖

## 📧 开发环境设置

### 必需工具

- Node.js 18+
- pnpm 8+
- Docker & Docker Compose
- Git

### 推荐工具

- VS Code / WebStorm
- Postman / Insomnia (API 测试)
- DBeaver (数据库管理)
- TablePlus (数据库管理)

### 本地开发

1. Fork 并克隆仓库
2. 安装依赖: `pnpm install` (frontend 和 backend)
3. 配置环境变量: `cp .env.example .env`
4. 启动开发服务器: `pnpm run dev`
5. 创建特性分支: `git checkout -b feature/your-feature`

## 🔍 代码审查

### 审查重点

- 代码质量和可读性
- 功能实现的正确性
- 性能考虑
- 安全问题
- 测试覆盖
- 文档完整性

### 反馈方式

- 在 PR 中留下具体建议
- 标注需要修改的地方
- 解释修改原因

## 📜 代码审查流程

1. 提交 Pull Request
2. 自动化测试运行
3. 代码审查
4. 修改建议
5. 审查通过后合并

## 🎉 认可贡献者

所有贡献者将在此项目中列出。

## 📧 联系方式

- **项目主页**: https://github.com/your-org/qifei
- **问题反馈**: GitHub Issues
- **邮件联系**: foxbobby@qq.com

---

再次感谢您的贡献！🙏
