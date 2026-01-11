# 需求文档 - 起飞航空航天官网

## 简介

起飞航空航天官网是一个综合性商业网站平台，面向航空航天教育培训领域。该系统提供课程培训、科普教育、赛事管理、电商功能以及家长端学习管理等核心功能。技术栈采用 Node.js + React，数据库使用 PostgreSQL。

## 术语表

- **System**: 起飞航空航天官网系统
- **User**: 访问网站的普通用户（未登录）
- **Parent**: 已注册并登录的家长用户
- **Student**: 学生（由家长账户管理）
- **Course**: 课程（在线课/线下训练/训练营）
- **Order**: 订单（课程/周边商品/活动）
- **Competition**: 赛事
- **Content**: 科普内容或新闻文章
- **Partner**: 合作伙伴（学校/机构）
- **Product**: 周边商品
- **Activity**: 活动
- **Certificate**: 证书
- **Badge**: 勋章
- **Notification**: 通知消息

## 需求

### 需求 1: 首页展示

**用户故事:** 作为访客，我想浏览公司简介和成果展示，以便了解公司实力和业务范围。

#### 验收标准

1. WHEN 用户访问首页 THEN THE System SHALL 显示公司简介内容
2. WHEN 用户访问首页 THEN THE System SHALL 展示公司主要成果列表
3. WHEN 用户点击成果项 THEN THE System SHALL 显示成果详细信息
4. THE System SHALL 在首页提供导航菜单访问所有主要模块

### 需求 2: 课程培训模块

**用户故事:** 作为用户，我想浏览和购买课程培训，以便为孩子选择合适的学习项目。

#### 验收标准

1. WHEN 用户访问课程培训页面 THEN THE System SHALL 按类型分类显示课程（在线课/线下训练/训练营）
2. WHEN 用户选择课程类型 THEN THE System SHALL 显示该类型下的所有可用课程
3. WHEN 用户点击课程 THEN THE System SHALL 显示课程详细信息（描述、价格、时间安排、师资）
4. WHEN 已登录家长点击购买课程 THEN THE System SHALL 创建课程订单并引导至支付流程
5. WHEN 未登录用户点击购买课程 THEN THE System SHALL 引导用户登录或注册

### 需求 3: 科普中心模块

**用户故事:** 作为用户，我想访问科普内容，以便学习航空航天和国防知识。

#### 验收标准

1. WHEN 用户访问科普中心 THEN THE System SHALL 按分类显示内容（国防科普/航空航天/闯关）
2. WHEN 用户选择科普分类 THEN THE System SHALL 显示该分类下的所有内容列表
3. WHEN 用户点击科普内容 THEN THE System SHALL 显示完整的内容详情
4. WHEN 用户访问闯关模块 THEN THE System SHALL 提供互动式学习关卡
5. WHEN 已登录家长完成闯关 THEN THE System SHALL 记录闯关进度和成绩

### 需求 4: 赛事中心模块

**用户故事:** 作为用户，我想查看赛事信息并报名参赛，以便参与航空航天竞赛活动。

#### 验收标准

1. WHEN 用户访问赛事中心 THEN THE System SHALL 显示赛事导航（赛后战报/荣誉榜/赛事报名）
2. WHEN 用户访问赛后战报 THEN THE System SHALL 显示历史赛事的战报列表和详情
3. WHEN 用户访问荣誉榜 THEN THE System SHALL 显示获奖学生和团队排名
4. WHEN 用户访问赛事报名 THEN THE System SHALL 显示当前可报名的赛事列表
5. WHEN 已登录家长点击赛事报名 THEN THE System SHALL 创建赛事报名订单
6. WHEN 未登录用户点击赛事报名 THEN THE System SHALL 引导用户登录或注册

### 需求 5: 周边商城模块

**用户故事:** 作为用户，我想购买航空航天相关周边商品，以便获取学习工具和纪念品。

#### 验收标准

1. WHEN 用户访问周边商城 THEN THE System SHALL 显示所有可购买的商品列表
2. WHEN 用户点击商品 THEN THE System SHALL 显示商品详细信息（图片、价格、库存、描述）
3. WHEN 用户选择商品规格和数量 THEN THE System SHALL 更新购物车
4. WHEN 已登录家长提交购物车 THEN THE System SHALL 创建商品订单并引导至支付流程
5. WHEN 未登录用户尝试购买 THEN THE System SHALL 引导用户登录或注册

### 需求 6: 新闻与活动模块

**用户故事:** 作为用户，我想查看最新新闻和活动信息，以便及时了解公司动态和参与活动。

#### 验收标准

1. WHEN 用户访问新闻与活动页面 THEN THE System SHALL 按时间倒序显示新闻和活动列表
2. WHEN 用户点击新闻 THEN THE System SHALL 显示新闻详细内容
3. WHEN 用户点击活动 THEN THE System SHALL 显示活动详细信息和报名入口
4. WHEN 已登录家长点击活动报名 THEN THE System SHALL 创建活动报名订单
5. WHEN 未登录用户点击活动报名 THEN THE System SHALL 引导用户登录或注册

### 需求 7: 合作与加盟模块

**用户故事:** 作为学校或机构代表，我想了解合作加盟信息，以便与公司建立合作关系。

#### 验收标准

1. WHEN 用户访问合作与加盟页面 THEN THE System SHALL 显示合作模式介绍
2. WHEN 用户访问合作与加盟页面 THEN THE System SHALL 提供合作申请表单
3. WHEN 用户填写并提交合作申请 THEN THE System SHALL 保存申请信息并发送确认通知
4. THE System SHALL 验证申请表单中的必填字段（机构名称、联系人、联系方式）

### 需求 8: 关于我们模块

**用户故事:** 作为访客，我想了解公司详细信息，以便建立信任和联系公司。

#### 验收标准

1. WHEN 用户访问关于我们页面 THEN THE System SHALL 显示公司详细介绍
2. WHEN 用户访问关于我们页面 THEN THE System SHALL 显示联系方式（地址、电话、邮箱）
3. WHEN 用户访问关于我们页面 THEN THE System SHALL 显示团队介绍
4. THE System SHALL 提供在线留言或咨询功能

### 需求 9: 用户认证与授权

**用户故事:** 作为家长，我想注册账户并登录系统，以便访问个人专属功能。

#### 验收标准

1. WHEN 用户访问注册页面 THEN THE System SHALL 提供注册表单（手机号、密码、验证码）
2. WHEN 用户提交注册信息 THEN THE System SHALL 验证手机号格式和验证码有效性
3. WHEN 注册信息有效 THEN THE System SHALL 创建家长账户并自动登录
4. WHEN 用户访问登录页面 THEN THE System SHALL 提供登录表单（手机号/邮箱、密码）
5. WHEN 用户提交正确的登录凭证 THEN THE System SHALL 创建用户会话并跳转至首页或原访问页面
6. WHEN 用户提交错误的登录凭证 THEN THE System SHALL 显示错误提示并保持在登录页面
7. WHEN 已登录家长访问需要认证的页面 THEN THE System SHALL 允许访问
8. WHEN 未登录用户访问需要认证的页面 THEN THE System SHALL 重定向至登录页面

### 需求 10: 家长端 - 我的孩子

**用户故事:** 作为家长，我想管理孩子信息并查看学习记录，以便跟踪孩子的学习进展。

#### 验收标准

1. WHEN 家长访问我的孩子页面 THEN THE System SHALL 显示所有关联的孩子列表
2. WHEN 家长点击添加孩子 THEN THE System SHALL 提供孩子信息表单（姓名、年龄、学校）
3. WHEN 家长选择特定孩子 THEN THE System SHALL 显示该孩子的课表
4. WHEN 家长选择特定孩子 THEN THE System SHALL 显示该孩子的出勤记录
5. WHEN 家长选择特定孩子 THEN THE System SHALL 显示该孩子的训练记录
6. WHEN 家长选择特定孩子 THEN THE System SHALL 显示该孩子的成绩列表

### 需求 11: 家长端 - 学习中心

**用户故事:** 作为家长，我想查看已购课程和学习进度，以便了解孩子的课程完成情况。

#### 验收标准

1. WHEN 家长访问学习中心 THEN THE System SHALL 显示所有已购买的课程列表
2. WHEN 家长点击课程 THEN THE System SHALL 显示课程详细信息和学习进度
3. WHEN 课程为在线课 THEN THE System SHALL 提供课程视频播放功能
4. WHEN 家长观看在线课程 THEN THE System SHALL 记录观看进度
5. FOR ALL 已购课程 THE System SHALL 显示完成百分比

### 需求 12: 家长端 - 订单中心

**用户故事:** 作为家长，我想查看和管理所有订单，以便跟踪购买历史和订单状态。

#### 验收标准

1. WHEN 家长访问订单中心 THEN THE System SHALL 按类型分类显示订单（课程/周边/活动）
2. WHEN 家长选择订单类型 THEN THE System SHALL 显示该类型的所有订单列表
3. WHEN 家长点击订单 THEN THE System SHALL 显示订单详细信息（订单号、商品、金额、状态、时间）
4. WHEN 订单状态为待支付 THEN THE System SHALL 提供支付按钮
5. WHEN 订单状态为已完成且为商品订单 THEN THE System SHALL 显示物流信息
6. WHEN 家长点击取消订单且订单可取消 THEN THE System SHALL 更新订单状态为已取消

### 需求 13: 家长端 - 证书与勋章

**用户故事:** 作为家长，我想查看孩子获得的证书和勋章，以便记录孩子的成就。

#### 验收标准

1. WHEN 家长访问证书与勋章页面 THEN THE System SHALL 显示所有孩子的证书列表
2. WHEN 家长访问证书与勋章页面 THEN THE System SHALL 显示所有孩子的勋章列表
3. WHEN 家长点击证书 THEN THE System SHALL 显示证书详细信息和图片
4. WHEN 家长点击勋章 THEN THE System SHALL 显示勋章详细信息和获得条件
5. THE System SHALL 确保证书和勋章仅对关联的家长可见（私密）

### 需求 14: 家长端 - 通知与客服

**用户故事:** 作为家长，我想接收系统通知并联系客服，以便及时获取信息和解决问题。

#### 验收标准

1. WHEN 家长访问通知页面 THEN THE System SHALL 按时间倒序显示所有通知消息
2. WHEN 家长点击通知 THEN THE System SHALL 标记通知为已读并显示详细内容
3. WHEN 系统有新通知 THEN THE System SHALL 在导航栏显示未读通知数量
4. WHEN 家长访问客服页面 THEN THE System SHALL 提供在线客服聊天功能
5. WHEN 家长发送客服消息 THEN THE System SHALL 保存消息并通知客服人员

### 需求 15: 数据持久化

**用户故事:** 作为系统管理员，我需要所有数据安全存储在数据库中，以便保证数据完整性和可靠性。

#### 验收标准

1. WHEN 用户创建或更新数据 THEN THE System SHALL 将数据持久化到 PostgreSQL 数据库
2. WHEN 数据库操作失败 THEN THE System SHALL 回滚事务并返回错误信息
3. THE System SHALL 为所有敏感数据（密码）进行加密存储
4. THE System SHALL 为所有数据表创建适当的索引以优化查询性能
5. THE System SHALL 实现数据库连接池以提高并发性能

### 需求 16: 支付集成

**用户故事:** 作为家长，我想通过多种支付方式完成订单支付，以便方便快捷地购买服务和商品。

#### 验收标准

1. WHEN 家长确认订单 THEN THE System SHALL 生成支付订单并跳转至支付页面
2. WHEN 家长选择支付方式 THEN THE System SHALL 调用对应的支付接口
3. WHEN 支付成功 THEN THE System SHALL 更新订单状态为已支付并发送确认通知
4. WHEN 支付失败 THEN THE System SHALL 保持订单状态为待支付并显示失败原因
5. THE System SHALL 支持主流支付方式（微信支付、支付宝）

### 需求 17: 搜索功能

**用户故事:** 作为用户，我想搜索课程、商品和内容，以便快速找到感兴趣的信息。

#### 验收标准

1. WHEN 用户在搜索框输入关键词 THEN THE System SHALL 提供自动补全建议
2. WHEN 用户提交搜索 THEN THE System SHALL 返回匹配的课程、商品、科普内容和新闻
3. WHEN 搜索结果为空 THEN THE System SHALL 显示"未找到相关结果"提示
4. THE System SHALL 按相关度排序搜索结果
5. THE System SHALL 支持按类型筛选搜索结果

### 需求 18: 响应式设计

**用户故事:** 作为用户，我想在不同设备上访问网站，以便随时随地浏览内容。

#### 验收标准

1. WHEN 用户在移动设备访问网站 THEN THE System SHALL 显示适配移动端的布局
2. WHEN 用户在平板设备访问网站 THEN THE System SHALL 显示适配平板的布局
3. WHEN 用户在桌面设备访问网站 THEN THE System SHALL 显示完整的桌面布局
4. THE System SHALL 确保所有功能在不同设备上正常工作
5. THE System SHALL 优化移动端的触摸交互体验

### 需求 19: 性能优化

**用户故事:** 作为用户，我期望网站快速响应，以便获得流畅的浏览体验。

#### 验收标准

1. WHEN 用户访问任何页面 THEN THE System SHALL 在 3 秒内完成首屏加载
2. THE System SHALL 实现图片懒加载以减少初始加载时间
3. THE System SHALL 使用 CDN 加速静态资源加载
4. THE System SHALL 实现 API 响应缓存以减少数据库查询
5. THE System SHALL 压缩和合并前端资源文件

### 需求 20: 错误处理与日志

**用户故事:** 作为系统管理员，我需要系统记录错误和操作日志，以便排查问题和监控系统运行。

#### 验收标准

1. WHEN 系统发生错误 THEN THE System SHALL 记录错误日志（时间、错误类型、堆栈信息）
2. WHEN 用户执行关键操作 THEN THE System SHALL 记录操作日志（用户、操作类型、时间）
3. WHEN 前端发生错误 THEN THE System SHALL 向用户显示友好的错误提示
4. WHEN API 请求失败 THEN THE System SHALL 返回标准化的错误响应格式
5. THE System SHALL 提供日志查询和分析功能
