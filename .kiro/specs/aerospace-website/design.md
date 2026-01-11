# 设计文档 - 起飞航空航天官网

## 概述

起飞航空航天官网是一个基于 Node.js + React + PostgreSQL 的全栈商业网站平台。系统采用前后端分离架构，后端提供 RESTful API，前端使用 React 构建单页应用（SPA）。系统支持公开访问的内容展示模块和需要认证的家长端功能模块。

### 技术栈

**前端:**
- React 18+ (UI 框架)
- React Router (路由管理)
- Axios (HTTP 客户端)
- Redux Toolkit (状态管理)
- Ant Design / Material-UI (UI 组件库)
- TailwindCSS (样式框架)

**后端:**
- Node.js 18+ (运行时)
- Express.js (Web 框架)
- Prisma (ORM)
- JWT (身份认证)
- bcrypt (密码加密)
- multer (文件上传)

**数据库:**
- PostgreSQL 14+ (主数据库)
- Redis (缓存和会话存储)

**部署与运维:**
- Docker (容器化)
- Nginx (反向代理)
- PM2 (进程管理)
- CDN (静态资源加速)

## 架构设计

### 系统架构图

```mermaid
graph TB
    subgraph "客户端层"
        Web[Web浏览器]
        Mobile[移动浏览器]
    end
    
    subgraph "CDN层"
        CDN[CDN静态资源]
    end
    
    subgraph "负载均衡层"
        LB[Nginx负载均衡]
    end
    
    subgraph "应用层"
        React[React前端应用]
        API[Express API服务器]
    end
    
    subgraph "缓存层"
        Redis[Redis缓存]
    end
    
    subgraph "数据层"
        PG[(PostgreSQL数据库)]
    end
    
    subgraph "第三方服务"
        Payment[支付网关]
        SMS[短信服务]
        OSS[对象存储]
    end
    
    Web --> CDN
    Mobile --> CDN
    Web --> LB
    Mobile --> LB
    LB --> React
    React --> API
    API --> Redis
    API --> PG
    API --> Payment
    API --> SMS
    API --> OSS
```

### 分层架构

**表现层 (Presentation Layer):**
- React 组件负责 UI 渲染
- Redux 管理全局状态
- React Router 处理路由导航
- 响应式设计适配多种设备

**业务逻辑层 (Business Logic Layer):**
- Express 路由处理 HTTP 请求
- 控制器 (Controllers) 协调业务流程
- 服务层 (Services) 实现核心业务逻辑
- 中间件处理认证、授权、日志等横切关注点

**数据访问层 (Data Access Layer):**
- Prisma ORM 提供类型安全的数据库访问
- Repository 模式封装数据操作
- 数据库迁移管理
- 连接池优化性能

**集成层 (Integration Layer):**
- 支付网关集成（微信支付、支付宝）
- 短信服务集成（验证码发送）
- 对象存储集成（图片、视频上传）


## 组件与接口

### 前端组件结构

```
src/
├── components/          # 可复用组件
│   ├── common/         # 通用组件（按钮、表单、卡片等）
│   ├── layout/         # 布局组件（Header、Footer、Sidebar）
│   └── business/       # 业务组件（CourseCard、ProductCard等）
├── pages/              # 页面组件
│   ├── home/           # 首页
│   ├── courses/        # 课程培训
│   ├── science/        # 科普中心
│   ├── competition/    # 赛事中心
│   ├── shop/           # 周边商城
│   ├── news/           # 新闻与活动
│   ├── partner/        # 合作与加盟
│   ├── about/          # 关于我们
│   ├── auth/           # 登录注册
│   └── parent/         # 家长端
│       ├── children/   # 我的孩子
│       ├── learning/   # 学习中心
│       ├── orders/     # 订单中心
│       ├── awards/     # 证书与勋章
│       └── notifications/ # 通知与客服
├── store/              # Redux状态管理
│   ├── slices/         # 状态切片
│   └── api/            # API调用
├── hooks/              # 自定义Hooks
├── utils/              # 工具函数
├── services/           # API服务封装
└── types/              # TypeScript类型定义
```

### 后端模块结构

```
src/
├── controllers/        # 控制器层
│   ├── auth.controller.js
│   ├── course.controller.js
│   ├── science.controller.js
│   ├── competition.controller.js
│   ├── product.controller.js
│   ├── news.controller.js
│   ├── partner.controller.js
│   ├── order.controller.js
│   ├── student.controller.js
│   └── notification.controller.js
├── services/           # 业务逻辑层
│   ├── auth.service.js
│   ├── course.service.js
│   ├── payment.service.js
│   └── ...
├── repositories/       # 数据访问层
│   ├── user.repository.js
│   ├── course.repository.js
│   └── ...
├── middlewares/        # 中间件
│   ├── auth.middleware.js
│   ├── error.middleware.js
│   ├── validation.middleware.js
│   └── logger.middleware.js
├── routes/             # 路由定义
│   ├── api/
│   │   ├── v1/
│   │   │   ├── auth.routes.js
│   │   │   ├── courses.routes.js
│   │   │   └── ...
├── models/             # Prisma模型（schema.prisma）
├── utils/              # 工具函数
│   ├── jwt.util.js
│   ├── bcrypt.util.js
│   └── validator.util.js
├── config/             # 配置文件
│   ├── database.config.js
│   ├── redis.config.js
│   └── payment.config.js
└── app.js              # 应用入口
```


### 核心 API 接口设计

#### 认证相关 API

```
POST   /api/v1/auth/register          # 用户注册
POST   /api/v1/auth/login             # 用户登录
POST   /api/v1/auth/logout            # 用户登出
POST   /api/v1/auth/refresh-token     # 刷新令牌
POST   /api/v1/auth/send-code         # 发送验证码
POST   /api/v1/auth/reset-password    # 重置密码
GET    /api/v1/auth/profile           # 获取用户信息
PUT    /api/v1/auth/profile           # 更新用户信息
```

#### 课程相关 API

```
GET    /api/v1/courses                # 获取课程列表
GET    /api/v1/courses/:id            # 获取课程详情
GET    /api/v1/courses/category/:type # 按类型获取课程
POST   /api/v1/courses/:id/enroll     # 报名课程
GET    /api/v1/courses/my-courses     # 获取我的课程（需认证）
GET    /api/v1/courses/:id/progress   # 获取课程进度（需认证）
PUT    /api/v1/courses/:id/progress   # 更新课程进度（需认证）
```

#### 科普中心 API

```
GET    /api/v1/science                # 获取科普内容列表
GET    /api/v1/science/:id            # 获取科普内容详情
GET    /api/v1/science/category/:type # 按分类获取科普内容
GET    /api/v1/science/challenges     # 获取闯关列表
POST   /api/v1/science/challenges/:id/complete # 完成闯关（需认证）
GET    /api/v1/science/challenges/progress     # 获取闯关进度（需认证）
```

#### 赛事相关 API

```
GET    /api/v1/competitions           # 获取赛事列表
GET    /api/v1/competitions/:id       # 获取赛事详情
POST   /api/v1/competitions/:id/register # 报名赛事（需认证）
GET    /api/v1/competitions/reports   # 获取赛后战报
GET    /api/v1/competitions/honors    # 获取荣誉榜
```

#### 商城相关 API

```
GET    /api/v1/products               # 获取商品列表
GET    /api/v1/products/:id           # 获取商品详情
GET    /api/v1/products/category/:type # 按分类获取商品
POST   /api/v1/cart/add               # 添加到购物车（需认证）
GET    /api/v1/cart                   # 获取购物车（需认证）
DELETE /api/v1/cart/:id               # 删除购物车项（需认证）
```

#### 订单相关 API

```
POST   /api/v1/orders                 # 创建订单（需认证）
GET    /api/v1/orders                 # 获取订单列表（需认证）
GET    /api/v1/orders/:id             # 获取订单详情（需认证）
PUT    /api/v1/orders/:id/cancel      # 取消订单（需认证）
POST   /api/v1/orders/:id/pay         # 支付订单（需认证）
GET    /api/v1/orders/:id/status      # 查询订单状态（需认证）
```

#### 学生管理 API

```
GET    /api/v1/students               # 获取孩子列表（需认证）
POST   /api/v1/students               # 添加孩子（需认证）
GET    /api/v1/students/:id           # 获取孩子详情（需认证）
PUT    /api/v1/students/:id           # 更新孩子信息（需认证）
GET    /api/v1/students/:id/schedule  # 获取课表（需认证）
GET    /api/v1/students/:id/attendance # 获取出勤记录（需认证）
GET    /api/v1/students/:id/training  # 获取训练记录（需认证）
GET    /api/v1/students/:id/grades    # 获取成绩（需认证）
```

#### 证书与勋章 API

```
GET    /api/v1/awards/certificates    # 获取证书列表（需认证）
GET    /api/v1/awards/badges          # 获取勋章列表（需认证）
GET    /api/v1/awards/certificates/:id # 获取证书详情（需认证）
GET    /api/v1/awards/badges/:id      # 获取勋章详情（需认证）
```

#### 通知相关 API

```
GET    /api/v1/notifications          # 获取通知列表（需认证）
PUT    /api/v1/notifications/:id/read # 标记通知已读（需认证）
GET    /api/v1/notifications/unread-count # 获取未读数量（需认证）
```

#### 新闻与活动 API

```
GET    /api/v1/news                   # 获取新闻列表
GET    /api/v1/news/:id               # 获取新闻详情
GET    /api/v1/activities             # 获取活动列表
GET    /api/v1/activities/:id         # 获取活动详情
POST   /api/v1/activities/:id/register # 报名活动（需认证）
```

#### 合作与加盟 API

```
POST   /api/v1/partners/apply         # 提交合作申请
GET    /api/v1/partners/info          # 获取合作信息
```

#### 搜索 API

```
GET    /api/v1/search                 # 全局搜索
GET    /api/v1/search/suggestions     # 搜索建议
```


## 数据模型

### 数据库 ER 图

```mermaid
erDiagram
    User ||--o{ Student : "has"
    User ||--o{ Order : "places"
    User ||--o{ Notification : "receives"
    User ||--o{ CartItem : "has"
    Student ||--o{ Enrollment : "has"
    Student ||--o{ Attendance : "has"
    Student ||--o{ TrainingRecord : "has"
    Student ||--o{ Grade : "has"
    Student ||--o{ Certificate : "earns"
    Student ||--o{ Badge : "earns"
    Student ||--o{ ChallengeProgress : "has"
    Course ||--o{ Enrollment : "includes"
    Course ||--o{ Schedule : "has"
    Product ||--o{ OrderItem : "in"
    Product ||--o{ CartItem : "in"
    Order ||--o{ OrderItem : "contains"
    Order ||--|| Payment : "has"
    Competition ||--o{ CompetitionRegistration : "has"
    Activity ||--o{ ActivityRegistration : "has"
    
    User {
        int id PK
        string phone UK
        string email UK
        string password_hash
        string name
        enum role
        timestamp created_at
        timestamp updated_at
    }
    
    Student {
        int id PK
        int parent_id FK
        string name
        date birth_date
        string school
        int grade_level
        timestamp created_at
        timestamp updated_at
    }
    
    Course {
        int id PK
        string title
        text description
        enum type
        decimal price
        int duration_hours
        string instructor
        text syllabus
        string cover_image
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    Enrollment {
        int id PK
        int student_id FK
        int course_id FK
        date enrolled_at
        enum status
        int progress_percentage
        timestamp created_at
        timestamp updated_at
    }
    
    Schedule {
        int id PK
        int course_id FK
        datetime start_time
        datetime end_time
        string location
        string instructor
        timestamp created_at
    }
    
    Attendance {
        int id PK
        int student_id FK
        int schedule_id FK
        date attendance_date
        enum status
        text notes
        timestamp created_at
    }
    
    TrainingRecord {
        int id PK
        int student_id FK
        int course_id FK
        date training_date
        text content
        text feedback
        int score
        timestamp created_at
    }
    
    Grade {
        int id PK
        int student_id FK
        int course_id FK
        string exam_name
        int score
        int total_score
        date exam_date
        text comments
        timestamp created_at
    }
    
    Product {
        int id PK
        string name
        text description
        decimal price
        int stock
        string category
        json images
        json specifications
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    Order {
        int id PK
        int user_id FK
        string order_number UK
        enum type
        decimal total_amount
        enum status
        text shipping_address
        string contact_phone
        timestamp created_at
        timestamp updated_at
    }
    
    OrderItem {
        int id PK
        int order_id FK
        int product_id FK
        int course_id FK
        int quantity
        decimal unit_price
        decimal subtotal
        timestamp created_at
    }
    
    Payment {
        int id PK
        int order_id FK
        string transaction_id UK
        enum payment_method
        decimal amount
        enum status
        timestamp paid_at
        timestamp created_at
    }
    
    CartItem {
        int id PK
        int user_id FK
        int product_id FK
        int quantity
        timestamp created_at
        timestamp updated_at
    }
    
    Certificate {
        int id PK
        int student_id FK
        string certificate_number UK
        string title
        text description
        string image_url
        date issued_date
        timestamp created_at
    }
    
    Badge {
        int id PK
        int student_id FK
        string badge_name
        text description
        string icon_url
        date earned_date
        timestamp created_at
    }
    
    Competition {
        int id PK
        string title
        text description
        date start_date
        date end_date
        string location
        decimal registration_fee
        enum status
        timestamp created_at
        timestamp updated_at
    }
    
    CompetitionRegistration {
        int id PK
        int competition_id FK
        int student_id FK
        int user_id FK
        enum status
        int rank
        int score
        timestamp registered_at
        timestamp created_at
    }
    
    Activity {
        int id PK
        string title
        text description
        datetime start_time
        datetime end_time
        string location
        int max_participants
        int current_participants
        decimal fee
        enum status
        timestamp created_at
        timestamp updated_at
    }
    
    ActivityRegistration {
        int id PK
        int activity_id FK
        int user_id FK
        enum status
        timestamp registered_at
        timestamp created_at
    }
    
    ScienceContent {
        int id PK
        string title
        text content
        enum category
        string cover_image
        int view_count
        boolean is_published
        timestamp published_at
        timestamp created_at
        timestamp updated_at
    }
    
    Challenge {
        int id PK
        string title
        text description
        enum difficulty
        int order_index
        json questions
        int passing_score
        timestamp created_at
        timestamp updated_at
    }
    
    ChallengeProgress {
        int id PK
        int student_id FK
        int challenge_id FK
        int score
        boolean is_completed
        timestamp completed_at
        timestamp created_at
    }
    
    News {
        int id PK
        string title
        text content
        string cover_image
        string author
        int view_count
        boolean is_published
        timestamp published_at
        timestamp created_at
        timestamp updated_at
    }
    
    Notification {
        int id PK
        int user_id FK
        string title
        text content
        enum type
        boolean is_read
        timestamp read_at
        timestamp created_at
    }
    
    PartnerApplication {
        int id PK
        string organization_name
        string contact_name
        string contact_phone
        string contact_email
        text description
        enum status
        text admin_notes
        timestamp created_at
        timestamp updated_at
    }
```


### Prisma Schema 定义

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  PARENT
  ADMIN
}

enum CourseType {
  ONLINE
  OFFLINE
  BOOTCAMP
}

enum OrderStatus {
  PENDING
  PAID
  CANCELLED
  COMPLETED
  REFUNDED
}

enum OrderType {
  COURSE
  PRODUCT
  ACTIVITY
  COMPETITION
}

enum PaymentMethod {
  WECHAT
  ALIPAY
  BANK_CARD
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  REFUNDED
}

enum AttendanceStatus {
  PRESENT
  ABSENT
  LATE
  EXCUSED
}

enum EnrollmentStatus {
  ACTIVE
  COMPLETED
  DROPPED
}

enum CompetitionStatus {
  UPCOMING
  ONGOING
  COMPLETED
  CANCELLED
}

enum ActivityStatus {
  UPCOMING
  ONGOING
  COMPLETED
  CANCELLED
}

enum RegistrationStatus {
  REGISTERED
  CONFIRMED
  CANCELLED
}

enum ScienceCategory {
  DEFENSE
  AEROSPACE
  CHALLENGE
}

enum ChallengeDifficulty {
  EASY
  MEDIUM
  HARD
}

enum NotificationType {
  SYSTEM
  ORDER
  COURSE
  ACTIVITY
  COMPETITION
}

enum PartnerApplicationStatus {
  PENDING
  APPROVED
  REJECTED
}

model User {
  id            Int       @id @default(autoincrement())
  phone         String    @unique
  email         String?   @unique
  passwordHash  String    @map("password_hash")
  name          String
  role          UserRole  @default(PARENT)
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  students      Student[]
  orders        Order[]
  notifications Notification[]
  cartItems     CartItem[]
  activityRegistrations ActivityRegistration[]
  competitionRegistrations CompetitionRegistration[]
  
  @@map("users")
}

model Student {
  id          Int      @id @default(autoincrement())
  parentId    Int      @map("parent_id")
  name        String
  birthDate   DateTime @map("birth_date")
  school      String?
  gradeLevel  Int?     @map("grade_level")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  parent      User     @relation(fields: [parentId], references: [id])
  enrollments Enrollment[]
  attendances Attendance[]
  trainingRecords TrainingRecord[]
  grades      Grade[]
  certificates Certificate[]
  badges      Badge[]
  challengeProgress ChallengeProgress[]
  competitionRegistrations CompetitionRegistration[]
  
  @@map("students")
}

model Course {
  id            Int        @id @default(autoincrement())
  title         String
  description   String     @db.Text
  type          CourseType
  price         Decimal    @db.Decimal(10, 2)
  durationHours Int        @map("duration_hours")
  instructor    String
  syllabus      String?    @db.Text
  coverImage    String?    @map("cover_image")
  isActive      Boolean    @default(true) @map("is_active")
  createdAt     DateTime   @default(now()) @map("created_at")
  updatedAt     DateTime   @updatedAt @map("updated_at")
  
  enrollments   Enrollment[]
  schedules     Schedule[]
  trainingRecords TrainingRecord[]
  grades        Grade[]
  orderItems    OrderItem[]
  
  @@map("courses")
}

model Enrollment {
  id                Int              @id @default(autoincrement())
  studentId         Int              @map("student_id")
  courseId          Int              @map("course_id")
  enrolledAt        DateTime         @map("enrolled_at")
  status            EnrollmentStatus @default(ACTIVE)
  progressPercentage Int             @default(0) @map("progress_percentage")
  createdAt         DateTime         @default(now()) @map("created_at")
  updatedAt         DateTime         @updatedAt @map("updated_at")
  
  student           Student          @relation(fields: [studentId], references: [id])
  course            Course           @relation(fields: [courseId], references: [id])
  
  @@unique([studentId, courseId])
  @@map("enrollments")
}

model Schedule {
  id          Int      @id @default(autoincrement())
  courseId    Int      @map("course_id")
  startTime   DateTime @map("start_time")
  endTime     DateTime @map("end_time")
  location    String
  instructor  String
  createdAt   DateTime @default(now()) @map("created_at")
  
  course      Course   @relation(fields: [courseId], references: [id])
  attendances Attendance[]
  
  @@map("schedules")
}

model Attendance {
  id             Int              @id @default(autoincrement())
  studentId      Int              @map("student_id")
  scheduleId     Int              @map("schedule_id")
  attendanceDate DateTime         @map("attendance_date")
  status         AttendanceStatus
  notes          String?          @db.Text
  createdAt      DateTime         @default(now()) @map("created_at")
  
  student        Student          @relation(fields: [studentId], references: [id])
  schedule       Schedule         @relation(fields: [scheduleId], references: [id])
  
  @@map("attendances")
}

model TrainingRecord {
  id           Int      @id @default(autoincrement())
  studentId    Int      @map("student_id")
  courseId     Int      @map("course_id")
  trainingDate DateTime @map("training_date")
  content      String   @db.Text
  feedback     String?  @db.Text
  score        Int?
  createdAt    DateTime @default(now()) @map("created_at")
  
  student      Student  @relation(fields: [studentId], references: [id])
  course       Course   @relation(fields: [courseId], references: [id])
  
  @@map("training_records")
}

model Grade {
  id         Int      @id @default(autoincrement())
  studentId  Int      @map("student_id")
  courseId   Int      @map("course_id")
  examName   String   @map("exam_name")
  score      Int
  totalScore Int      @map("total_score")
  examDate   DateTime @map("exam_date")
  comments   String?  @db.Text
  createdAt  DateTime @default(now()) @map("created_at")
  
  student    Student  @relation(fields: [studentId], references: [id])
  course     Course   @relation(fields: [courseId], references: [id])
  
  @@map("grades")
}

model Product {
  id             Int      @id @default(autoincrement())
  name           String
  description    String   @db.Text
  price          Decimal  @db.Decimal(10, 2)
  stock          Int
  category       String
  images         Json
  specifications Json?
  isActive       Boolean  @default(true) @map("is_active")
  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")
  
  orderItems     OrderItem[]
  cartItems      CartItem[]
  
  @@map("products")
}

model Order {
  id              Int         @id @default(autoincrement())
  userId          Int         @map("user_id")
  orderNumber     String      @unique @map("order_number")
  type            OrderType
  totalAmount     Decimal     @db.Decimal(10, 2) @map("total_amount")
  status          OrderStatus @default(PENDING)
  shippingAddress String?     @db.Text @map("shipping_address")
  contactPhone    String      @map("contact_phone")
  createdAt       DateTime    @default(now()) @map("created_at")
  updatedAt       DateTime    @updatedAt @map("updated_at")
  
  user            User        @relation(fields: [userId], references: [id])
  items           OrderItem[]
  payment         Payment?
  
  @@map("orders")
}

model OrderItem {
  id        Int      @id @default(autoincrement())
  orderId   Int      @map("order_id")
  productId Int?     @map("product_id")
  courseId  Int?     @map("course_id")
  quantity  Int
  unitPrice Decimal  @db.Decimal(10, 2) @map("unit_price")
  subtotal  Decimal  @db.Decimal(10, 2)
  createdAt DateTime @default(now()) @map("created_at")
  
  order     Order    @relation(fields: [orderId], references: [id])
  product   Product? @relation(fields: [productId], references: [id])
  course    Course?  @relation(fields: [courseId], references: [id])
  
  @@map("order_items")
}

model Payment {
  id            Int           @id @default(autoincrement())
  orderId       Int           @unique @map("order_id")
  transactionId String        @unique @map("transaction_id")
  paymentMethod PaymentMethod @map("payment_method")
  amount        Decimal       @db.Decimal(10, 2)
  status        PaymentStatus @default(PENDING)
  paidAt        DateTime?     @map("paid_at")
  createdAt     DateTime      @default(now()) @map("created_at")
  
  order         Order         @relation(fields: [orderId], references: [id])
  
  @@map("payments")
}

model CartItem {
  id        Int      @id @default(autoincrement())
  userId    Int      @map("user_id")
  productId Int      @map("product_id")
  quantity  Int
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  user      User     @relation(fields: [userId], references: [id])
  product   Product  @relation(fields: [productId], references: [id])
  
  @@unique([userId, productId])
  @@map("cart_items")
}

model Certificate {
  id                Int      @id @default(autoincrement())
  studentId         Int      @map("student_id")
  certificateNumber String   @unique @map("certificate_number")
  title             String
  description       String   @db.Text
  imageUrl          String   @map("image_url")
  issuedDate        DateTime @map("issued_date")
  createdAt         DateTime @default(now()) @map("created_at")
  
  student           Student  @relation(fields: [studentId], references: [id])
  
  @@map("certificates")
}

model Badge {
  id          Int      @id @default(autoincrement())
  studentId   Int      @map("student_id")
  badgeName   String   @map("badge_name")
  description String   @db.Text
  iconUrl     String   @map("icon_url")
  earnedDate  DateTime @map("earned_date")
  createdAt   DateTime @default(now()) @map("created_at")
  
  student     Student  @relation(fields: [studentId], references: [id])
  
  @@map("badges")
}

model Competition {
  id              Int                         @id @default(autoincrement())
  title           String
  description     String                      @db.Text
  startDate       DateTime                    @map("start_date")
  endDate         DateTime                    @map("end_date")
  location        String
  registrationFee Decimal                     @db.Decimal(10, 2) @map("registration_fee")
  status          CompetitionStatus           @default(UPCOMING)
  createdAt       DateTime                    @default(now()) @map("created_at")
  updatedAt       DateTime                    @updatedAt @map("updated_at")
  
  registrations   CompetitionRegistration[]
  
  @@map("competitions")
}

model CompetitionRegistration {
  id            Int                @id @default(autoincrement())
  competitionId Int                @map("competition_id")
  studentId     Int                @map("student_id")
  userId        Int                @map("user_id")
  status        RegistrationStatus @default(REGISTERED)
  rank          Int?
  score         Int?
  registeredAt  DateTime           @map("registered_at")
  createdAt     DateTime           @default(now()) @map("created_at")
  
  competition   Competition        @relation(fields: [competitionId], references: [id])
  student       Student            @relation(fields: [studentId], references: [id])
  user          User               @relation(fields: [userId], references: [id])
  
  @@unique([competitionId, studentId])
  @@map("competition_registrations")
}

model Activity {
  id                  Int                    @id @default(autoincrement())
  title               String
  description         String                 @db.Text
  startTime           DateTime               @map("start_time")
  endTime             DateTime               @map("end_time")
  location            String
  maxParticipants     Int                    @map("max_participants")
  currentParticipants Int                    @default(0) @map("current_participants")
  fee                 Decimal                @db.Decimal(10, 2)
  status              ActivityStatus         @default(UPCOMING)
  createdAt           DateTime               @default(now()) @map("created_at")
  updatedAt           DateTime               @updatedAt @map("updated_at")
  
  registrations       ActivityRegistration[]
  
  @@map("activities")
}

model ActivityRegistration {
  id           Int                @id @default(autoincrement())
  activityId   Int                @map("activity_id")
  userId       Int                @map("user_id")
  status       RegistrationStatus @default(REGISTERED)
  registeredAt DateTime           @map("registered_at")
  createdAt    DateTime           @default(now()) @map("created_at")
  
  activity     Activity           @relation(fields: [activityId], references: [id])
  user         User               @relation(fields: [userId], references: [id])
  
  @@unique([activityId, userId])
  @@map("activity_registrations")
}

model ScienceContent {
  id          Int             @id @default(autoincrement())
  title       String
  content     String          @db.Text
  category    ScienceCategory
  coverImage  String?         @map("cover_image")
  viewCount   Int             @default(0) @map("view_count")
  isPublished Boolean         @default(false) @map("is_published")
  publishedAt DateTime?       @map("published_at")
  createdAt   DateTime        @default(now()) @map("created_at")
  updatedAt   DateTime        @updatedAt @map("updated_at")
  
  @@map("science_contents")
}

model Challenge {
  id           Int                   @id @default(autoincrement())
  title        String
  description  String                @db.Text
  difficulty   ChallengeDifficulty
  orderIndex   Int                   @map("order_index")
  questions    Json
  passingScore Int                   @map("passing_score")
  createdAt    DateTime              @default(now()) @map("created_at")
  updatedAt    DateTime              @updatedAt @map("updated_at")
  
  progress     ChallengeProgress[]
  
  @@map("challenges")
}

model ChallengeProgress {
  id          Int      @id @default(autoincrement())
  studentId   Int      @map("student_id")
  challengeId Int      @map("challenge_id")
  score       Int
  isCompleted Boolean  @default(false) @map("is_completed")
  completedAt DateTime? @map("completed_at")
  createdAt   DateTime @default(now()) @map("created_at")
  
  student     Student  @relation(fields: [studentId], references: [id])
  challenge   Challenge @relation(fields: [challengeId], references: [id])
  
  @@unique([studentId, challengeId])
  @@map("challenge_progress")
}

model News {
  id          Int      @id @default(autoincrement())
  title       String
  content     String   @db.Text
  coverImage  String?  @map("cover_image")
  author      String
  viewCount   Int      @default(0) @map("view_count")
  isPublished Boolean  @default(false) @map("is_published")
  publishedAt DateTime? @map("published_at")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("news")
}

model Notification {
  id        Int              @id @default(autoincrement())
  userId    Int              @map("user_id")
  title     String
  content   String           @db.Text
  type      NotificationType
  isRead    Boolean          @default(false) @map("is_read")
  readAt    DateTime?        @map("read_at")
  createdAt DateTime         @default(now()) @map("created_at")
  
  user      User             @relation(fields: [userId], references: [id])
  
  @@map("notifications")
}

model PartnerApplication {
  id               Int                       @id @default(autoincrement())
  organizationName String                    @map("organization_name")
  contactName      String                    @map("contact_name")
  contactPhone     String                    @map("contact_phone")
  contactEmail     String                    @map("contact_email")
  description      String                    @db.Text
  status           PartnerApplicationStatus  @default(PENDING)
  adminNotes       String?                   @db.Text @map("admin_notes")
  createdAt        DateTime                  @default(now()) @map("created_at")
  updatedAt        DateTime                  @updatedAt @map("updated_at")
  
  @@map("partner_applications")
}
```


## 正确性属性

*属性是一个特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的形式化陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

### 属性 1: 课程类型过滤完整性

*对于任何*课程类型和课程数据集，按类型过滤后返回的所有课程都应该属于指定的类型。

**验证需求: 2.2**

### 属性 2: 订单创建持久化

*对于任何*有效的用户和课程/商品/活动，创建订单后应该能够通过订单号查询到该订单记录，且订单信息与输入一致。

**验证需求: 2.4, 4.5, 5.4, 6.4**

### 属性 3: 未认证访问拒绝

*对于任何*需要认证的API端点，当请求缺少有效的JWT令牌时，系统应该返回401未授权状态。

**验证需求: 2.5, 4.6, 5.5, 6.5, 9.8**

### 属性 4: 科普内容分类过滤

*对于任何*科普内容分类和内容数据集，按分类过滤后返回的所有内容都应该属于指定的分类。

**验证需求: 3.2**

### 属性 5: 闯关进度记录持久化

*对于任何*学生和闯关，完成闯关后应该能够查询到该学生的闯关进度记录，且分数和完成状态正确保存。

**验证需求: 3.5**

### 属性 6: 荣誉榜排序正确性

*对于任何*荣誉榜数据集，返回的结果应该按照分数或排名降序排列，即前一项的分数/排名应该大于或等于后一项。

**验证需求: 4.3**

### 属性 7: 可报名赛事过滤

*对于任何*赛事数据集，返回的可报名赛事列表中所有赛事的状态都应该是UPCOMING或ONGOING。

**验证需求: 4.4**

### 属性 8: 可购买商品过滤

*对于任何*商品数据集，返回的可购买商品列表中所有商品都应该满足库存大于0且is_active为true。

**验证需求: 5.1**

### 属性 9: 购物车添加操作

*对于任何*用户和商品，添加商品到购物车后，查询该用户的购物车应该包含该商品，且数量正确。

**验证需求: 5.3**

### 属性 10: 新闻列表时间排序

*对于任何*新闻数据集，返回的新闻列表应该按发布时间倒序排列，即前一项的发布时间应该晚于或等于后一项。

**验证需求: 6.1**

### 属性 11: 合作申请持久化

*对于任何*有效的合作申请数据，提交后应该能够查询到该申请记录，且申请信息与输入一致。

**验证需求: 7.3**

### 属性 12: 必填字段验证

*对于任何*缺少必填字段的合作申请，系统应该拒绝并返回验证错误，指明缺少的字段。

**验证需求: 7.4**

### 属性 13: 手机号和验证码验证

*对于任何*无效格式的手机号或过期/错误的验证码，注册请求应该被拒绝并返回相应的验证错误。

**验证需求: 9.2**

### 属性 14: 用户注册持久化

*对于任何*有效的注册信息，创建账户后应该能够通过手机号查询到该用户记录，且密码已加密存储。

**验证需求: 9.3**

### 属性 15: 有效凭证认证

*对于任何*有效的用户凭证（手机号/邮箱和正确密码），登录应该返回有效的JWT令牌，且令牌包含正确的用户信息。

**验证需求: 9.5**

### 属性 16: 无效凭证拒绝

*对于任何*无效的用户凭证（不存在的用户或错误密码），登录应该返回401错误且不生成JWT令牌。

**验证需求: 9.6**

### 属性 17: 有效令牌授权

*对于任何*有效的JWT令牌，访问需要认证的资源应该被允许，且能够正确识别用户身份。

**验证需求: 9.7**

### 属性 18: 孩子列表所有权

*对于任何*家长用户，查询孩子列表返回的所有孩子的parent_id都应该等于该家长的用户ID。

**验证需求: 10.1**

### 属性 19: 学生数据隔离

*对于任何*学生的课表/出勤/训练/成绩数据，查询结果中所有记录的student_id都应该等于指定的学生ID。

**验证需求: 10.3, 10.4, 10.5, 10.6**

### 属性 20: 已购课程过滤

*对于任何*家长用户，查询已购课程返回的所有课程都应该在该用户的订单记录中存在对应的已支付订单。

**验证需求: 11.1**

### 属性 21: 课程进度更新持久化

*对于任何*学生和课程，更新观看进度后，查询该学生的课程进度应该反映最新的进度值。

**验证需求: 11.4**

### 属性 22: 课程完成百分比范围

*对于任何*课程进度记录，完成百分比应该在0到100之间（包含边界）。

**验证需求: 11.5**

### 属性 23: 订单类型过滤

*对于任何*订单类型，按类型过滤后返回的所有订单的type字段都应该等于指定的类型。

**验证需求: 12.2**

### 属性 24: 订单取消状态转换

*对于任何*状态为PENDING的订单，执行取消操作后，查询该订单的状态应该变为CANCELLED。

**验证需求: 12.6**

### 属性 25: 证书和勋章所有权

*对于任何*家长用户，查询证书和勋章返回的所有记录都应该属于该家长的孩子（通过student_id关联）。

**验证需求: 13.1, 13.2**

### 属性 26: 证书和勋章访问控制

*对于任何*证书或勋章，只有其关联学生的家长能够访问，其他用户访问应该返回403禁止访问。

**验证需求: 13.5**

### 属性 27: 通知时间排序

*对于任何*通知数据集，返回的通知列表应该按创建时间倒序排列，即前一项的创建时间应该晚于或等于后一项。

**验证需求: 14.1**

### 属性 28: 通知已读状态更新

*对于任何*未读通知，点击后查询该通知的is_read字段应该变为true，且read_at字段应该记录点击时间。

**验证需求: 14.2**

### 属性 29: 未读通知计数准确性

*对于任何*用户，未读通知数量应该等于该用户所有is_read为false的通知记录数量。

**验证需求: 14.3**

### 属性 30: 客服消息持久化

*对于任何*有效的客服消息，发送后应该能够查询到该消息记录，且消息内容与输入一致。

**验证需求: 14.5**

### 属性 31: 数据持久化一致性

*对于任何*创建或更新操作，成功后立即查询应该能够获取到最新的数据，且数据与输入一致。

**验证需求: 15.1**

### 属性 32: 事务回滚完整性

*对于任何*失败的数据库操作，数据库状态应该保持操作前的状态，不应该有部分数据被修改。

**验证需求: 15.2**

### 属性 33: 密码加密存储

*对于任何*用户密码，存储在数据库中的password_hash字段应该是加密后的哈希值，不应该是明文密码。

**验证需求: 15.3**

### 属性 34: 支付订单生成

*对于任何*确认的订单，应该生成一个对应的Payment记录，且Payment的order_id与订单ID一致，状态为PENDING。

**验证需求: 16.1**

### 属性 35: 支付成功状态转换

*对于任何*支付成功的订单，订单状态应该从PENDING变为PAID，且Payment记录的状态应该变为SUCCESS。

**验证需求: 16.3**

### 属性 36: 支付失败状态保持

*对于任何*支付失败的订单，订单状态应该保持为PENDING，Payment记录的状态应该变为FAILED。

**验证需求: 16.4**

### 属性 37: 搜索建议包含关键词

*对于任何*搜索关键词，返回的自动补全建议中每个建议都应该包含该关键词（不区分大小写）。

**验证需求: 17.1**

### 属性 38: 搜索结果匹配性

*对于任何*搜索词，返回的所有结果（课程/商品/内容/新闻）都应该在标题或描述中包含该搜索词。

**验证需求: 17.2**

### 属性 39: 搜索结果相关度排序

*对于任何*搜索结果集，结果应该按相关度分数降序排列，即前一项的相关度应该大于或等于后一项。

**验证需求: 17.4**

### 属性 40: 搜索结果类型筛选

*对于任何*指定的类型筛选，返回的搜索结果都应该属于该类型。

**验证需求: 17.5**

### 属性 41: 错误日志记录

*对于任何*系统错误，应该能够在日志系统中查询到对应的错误日志记录，包含时间戳、错误类型和堆栈信息。

**验证需求: 20.1**

### 属性 42: 操作日志记录

*对于任何*关键操作（创建订单、支付、注册等），应该能够在日志系统中查询到对应的操作日志，包含用户ID、操作类型和时间戳。

**验证需求: 20.2**

### 属性 43: 标准化错误响应格式

*对于任何*API错误响应，响应体应该包含标准字段：code（错误代码）、message（错误消息）、timestamp（时间戳）。

**验证需求: 20.4**


## 错误处理

### 错误分类

**客户端错误 (4xx):**
- 400 Bad Request: 请求参数验证失败
- 401 Unauthorized: 未认证或令牌无效
- 403 Forbidden: 无权限访问资源
- 404 Not Found: 资源不存在
- 409 Conflict: 资源冲突（如重复注册）
- 422 Unprocessable Entity: 业务逻辑验证失败

**服务器错误 (5xx):**
- 500 Internal Server Error: 服务器内部错误
- 502 Bad Gateway: 第三方服务调用失败
- 503 Service Unavailable: 服务暂时不可用

### 错误响应格式

所有API错误响应遵循统一格式：

```json
{
  "success": false,
  "code": "ERROR_CODE",
  "message": "用户友好的错误消息",
  "details": {
    "field": "具体字段错误信息"
  },
  "timestamp": "2025-01-10T12:00:00Z",
  "path": "/api/v1/resource"
}
```

### 错误处理策略

**前端错误处理:**
- 使用 Axios 拦截器统一处理错误响应
- 根据错误代码显示相应的用户提示
- 401错误自动跳转到登录页面
- 网络错误显示重试选项
- 使用 Toast/Notification 组件显示错误消息

**后端错误处理:**
- 使用全局错误处理中间件捕获所有错误
- 区分预期错误（业务异常）和非预期错误（系统异常）
- 预期错误返回友好的错误消息
- 非预期错误记录详细日志并返回通用错误消息
- 数据库错误自动回滚事务
- 第三方服务调用失败实现重试机制

**日志记录:**
- 所有错误记录到日志系统
- 包含请求ID用于追踪
- 记录用户ID、请求路径、错误堆栈
- 敏感信息（密码、令牌）不记录到日志

### 常见错误场景处理

**认证失败:**
```javascript
// 令牌过期
{
  "code": "TOKEN_EXPIRED",
  "message": "登录已过期，请重新登录"
}

// 令牌无效
{
  "code": "INVALID_TOKEN",
  "message": "无效的登录凭证"
}
```

**验证失败:**
```javascript
// 字段验证
{
  "code": "VALIDATION_ERROR",
  "message": "请求参数验证失败",
  "details": {
    "phone": "手机号格式不正确",
    "password": "密码长度至少8位"
  }
}
```

**业务逻辑错误:**
```javascript
// 库存不足
{
  "code": "INSUFFICIENT_STOCK",
  "message": "商品库存不足"
}

// 重复操作
{
  "code": "DUPLICATE_ENROLLMENT",
  "message": "您已报名该课程"
}
```

**支付错误:**
```javascript
// 支付失败
{
  "code": "PAYMENT_FAILED",
  "message": "支付失败，请重试",
  "details": {
    "reason": "余额不足"
  }
}
```

## 测试策略

### 测试金字塔

```
       /\
      /  \  E2E测试 (10%)
     /____\
    /      \  集成测试 (30%)
   /________\
  /          \  单元测试 (60%)
 /____________\
```

### 单元测试

**目标:** 测试单个函数、类或模块的行为

**工具:**
- 前端: Jest + React Testing Library
- 后端: Jest + Supertest

**覆盖范围:**
- 工具函数（验证、格式化、计算）
- 业务逻辑服务层
- 数据访问层（Repository）
- 中间件（认证、验证）

**示例:**
```javascript
// 测试密码加密
describe('Password Hashing', () => {
  test('should hash password correctly', async () => {
    const password = 'test123456';
    const hash = await hashPassword(password);
    expect(hash).not.toBe(password);
    expect(await comparePassword(password, hash)).toBe(true);
  });
});

// 测试JWT生成
describe('JWT Token', () => {
  test('should generate valid token', () => {
    const payload = { userId: 1, role: 'PARENT' };
    const token = generateToken(payload);
    const decoded = verifyToken(token);
    expect(decoded.userId).toBe(1);
    expect(decoded.role).toBe('PARENT');
  });
});
```

### 属性测试

**目标:** 验证通用属性在所有输入下都成立

**工具:**
- JavaScript: fast-check
- 配置: 每个属性测试至少运行100次迭代

**测试标记格式:**
```javascript
// Feature: aerospace-website, Property 1: 课程类型过滤完整性
test('Property 1: Course type filtering integrity', () => {
  fc.assert(
    fc.property(
      fc.array(courseGenerator()),
      fc.constantFrom('ONLINE', 'OFFLINE', 'BOOTCAMP'),
      (courses, type) => {
        const filtered = filterCoursesByType(courses, type);
        return filtered.every(course => course.type === type);
      }
    ),
    { numRuns: 100 }
  );
});
```

**重点测试属性:**
- 数据过滤和排序的正确性
- 状态转换的一致性
- 数据持久化的完整性
- 访问控制的安全性
- 输入验证的完备性

### 集成测试

**目标:** 测试多个模块协同工作

**工具:**
- Supertest (API测试)
- Test Database (隔离的测试数据库)

**覆盖范围:**
- API端点的完整流程
- 数据库操作的事务性
- 第三方服务集成（使用Mock）
- 认证和授权流程

**示例:**
```javascript
describe('Course Enrollment API', () => {
  test('should enroll student in course', async () => {
    // 创建测试用户和课程
    const user = await createTestUser();
    const course = await createTestCourse();
    const token = generateToken({ userId: user.id });
    
    // 发送报名请求
    const response = await request(app)
      .post(`/api/v1/courses/${course.id}/enroll`)
      .set('Authorization', `Bearer ${token}`)
      .send({ studentId: user.students[0].id });
    
    // 验证响应
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    
    // 验证数据库状态
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        studentId: user.students[0].id,
        courseId: course.id
      }
    });
    expect(enrollment).toBeTruthy();
    expect(enrollment.status).toBe('ACTIVE');
  });
});
```

### E2E测试

**目标:** 测试完整的用户场景

**工具:**
- Playwright / Cypress

**覆盖范围:**
- 关键用户流程（注册、登录、购买）
- 跨页面交互
- 支付流程（使用测试环境）

**示例场景:**
- 用户注册 → 登录 → 浏览课程 → 购买课程 → 查看订单
- 家长登录 → 添加孩子 → 查看课表 → 查看成绩

### 测试数据管理

**策略:**
- 使用工厂函数生成测试数据
- 每个测试独立创建和清理数据
- 使用事务回滚保持数据库清洁
- 敏感数据使用假数据生成器

**示例:**
```javascript
// 测试数据工厂
const createTestUser = async (overrides = {}) => {
  return await prisma.user.create({
    data: {
      phone: faker.phone.number(),
      email: faker.internet.email(),
      passwordHash: await hashPassword('test123456'),
      name: faker.person.fullName(),
      role: 'PARENT',
      ...overrides
    }
  });
};

const createTestCourse = async (overrides = {}) => {
  return await prisma.course.create({
    data: {
      title: faker.lorem.words(3),
      description: faker.lorem.paragraph(),
      type: 'ONLINE',
      price: faker.number.float({ min: 100, max: 1000 }),
      durationHours: faker.number.int({ min: 10, max: 100 }),
      instructor: faker.person.fullName(),
      isActive: true,
      ...overrides
    }
  });
};
```

### 持续集成

**CI/CD流程:**
1. 代码提交触发CI
2. 运行代码检查（ESLint、Prettier）
3. 运行单元测试和属性测试
4. 运行集成测试
5. 生成测试覆盖率报告
6. 所有测试通过后才能合并

**测试覆盖率目标:**
- 单元测试: 80%以上
- 集成测试: 关键API端点100%覆盖
- E2E测试: 核心用户流程100%覆盖

### 性能测试

**工具:** Apache JMeter / k6

**测试场景:**
- 并发用户登录
- 高并发课程浏览
- 订单创建压力测试
- 数据库查询性能

**性能指标:**
- 响应时间: P95 < 500ms
- 吞吐量: > 1000 req/s
- 错误率: < 0.1%
- 数据库连接池利用率: < 80%

## 部署架构

### 开发环境

```
开发机器
├── Node.js 18+
├── PostgreSQL 14+ (本地)
├── Redis (本地)
└── 环境变量 (.env.development)
```

### 生产环境

```
云服务器 (阿里云/腾讯云)
├── Nginx (反向代理 + 负载均衡)
├── Node.js应用 (PM2管理，多实例)
├── PostgreSQL (主从复制)
├── Redis (哨兵模式)
├── CDN (静态资源)
└── 对象存储 (图片、视频)
```

### Docker部署

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: aerospace_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://postgres:${DB_PASSWORD}@postgres:5432/aerospace_db
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - redis

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
```

### 环境变量配置

**.env.example:**
```
# 数据库
DATABASE_URL=postgresql://user:password@localhost:5432/aerospace_db

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# 支付
WECHAT_APP_ID=your-wechat-app-id
WECHAT_APP_SECRET=your-wechat-app-secret
ALIPAY_APP_ID=your-alipay-app-id
ALIPAY_PRIVATE_KEY=your-alipay-private-key

# 短信
SMS_ACCESS_KEY=your-sms-access-key
SMS_SECRET_KEY=your-sms-secret-key

# 对象存储
OSS_ACCESS_KEY=your-oss-access-key
OSS_SECRET_KEY=your-oss-secret-key
OSS_BUCKET=your-bucket-name
OSS_REGION=your-region

# 应用配置
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://your-domain.com
```

### 监控与日志

**监控工具:**
- 应用性能: New Relic / Datadog
- 服务器监控: Prometheus + Grafana
- 错误追踪: Sentry
- 日志聚合: ELK Stack (Elasticsearch + Logstash + Kibana)

**关键指标:**
- API响应时间
- 错误率
- 数据库查询性能
- 内存和CPU使用率
- 用户活跃度

### 备份策略

**数据库备份:**
- 每日全量备份
- 每小时增量备份
- 保留30天备份历史
- 异地备份存储

**文件备份:**
- 用户上传文件同步到对象存储
- 对象存储启用版本控制
- 定期备份到异地存储

## 安全考虑

### 认证与授权

- 使用JWT进行无状态认证
- 令牌有效期7天，支持刷新令牌
- 密码使用bcrypt加密（salt rounds: 10）
- 实现RBAC（基于角色的访问控制）
- 敏感操作需要二次验证

### 数据安全

- 所有API使用HTTPS
- 数据库连接加密
- 敏感数据字段加密存储
- SQL注入防护（使用Prisma参数化查询）
- XSS防护（输入验证和输出转义）
- CSRF防护（使用CSRF令牌）

### 接口安全

- API限流（每IP每分钟100请求）
- 请求签名验证（支付回调）
- 输入验证和清理
- 文件上传类型和大小限制
- 防止暴力破解（登录失败锁定）

### 隐私保护

- 遵守数据保护法规
- 用户数据最小化收集
- 提供数据导出和删除功能
- 隐私政策和用户协议
- 审计日志记录敏感操作

## 参考资料

本设计基于以下最佳实践和技术文档：

1. [React, Node.js, Express and PostgreSQL CRUD app](https://www.corbado.com/blog/react-express-crud-app-postgresql) - 全栈架构参考
2. [Node.js PostgreSQL Data Management Best Practices](https://moldstud.com/articles/p-nodejs-and-postgresql-best-practices-for-effective-data-management) - 数据库最佳实践
3. [Node.js eCommerce: Benefits, Architecture, and Best Practices](https://cloudinary.com/guides/e-commerce-platform/node-js-ecommerce-benefits-architecture-and-best-practices) - 电商架构参考

*内容已根据合规要求进行改写，保留核心技术概念。*
