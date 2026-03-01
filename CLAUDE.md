# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

这是一个航空航天培训管理平台 (Aerospace Training Platform)，采用全栈架构：
- **前端**: React 19 + TypeScript + Vite + Ant Design
- **后端**: Express.js + TypeScript + Prisma ORM
- **数据库**: PostgreSQL 15
- **缓存**: Redis 7
- **部署**: Docker + Nginx

## Commands

### Development
```bash
# Start all services with Docker
docker-compose up -d

# Backend local development
cd backend && npm run dev

# Frontend local development
cd frontend && npm run dev
```

### Database
```bash
# Run migrations
cd backend && npx prisma migrate dev

# Generate Prisma client
cd backend && npx prisma generate

# Seed database
cd backend && npm run seed
```

### Build & Test
```bash
# Backend
cd backend && npm run build
cd backend && npm run lint
cd backend && npm run format

# Frontend
cd frontend && npm run build
cd frontend && npm run lint
```

### Docker
```bash
docker-compose up -d              # Start all services
docker-compose down               # Stop all services
docker-compose logs -f backend    # View backend logs
docker-compose logs -f frontend   # View frontend logs
```

## Architecture

### Backend Structure (`backend/src/`)
- `routes/v1/` - API endpoints (auth, courses, exams, students, orders, etc.)
- `services/` - Business logic (authService, orderService, paymentService)
- `middlewares/` - Express middleware (auth, rateLimit, validate)
- `utils/` - Utilities (jwt, password, response, errors)
- `validators/` - Zod validation schemas
- `config/` - Environment, Prisma, Redis configuration

### Frontend Structure (`frontend/src/`)
- `pages/` - Route pages (Auth, Admin, Courses, Exams, etc.)
- `components/` - Reusable UI components
- `services/` - API client (axios)
- `store/` - Redux slices
- `hooks/` - Custom hooks (useAuth, useApi)
- `contexts/` - React contexts

### Database Models (Prisma)
- **Student** - 学生档案
- **Exam** / **ExamQuestion** / **ExamAttempt** / **ExamResult** - 考试系统
- Additional models for courses, orders, products, news, activities

### API Authentication
- JWT access token (15min) + refresh token (7 days)
- Token stored in Redis for session management
- Protected routes require valid JWT in Authorization header

### Key Configuration
- Backend runs on port 4000
- Frontend runs on port 8080
- API base URL: `/api/v1`
- Database migrations use Prisma with PostgreSQL
