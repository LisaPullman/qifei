# 🚀 Qifei Aerospace Training Platform

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E=18.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-19.2.0-blue.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.9.3-blue.svg)
![PostgreSQL](https://img.shields.io/badge/postgresql-16-blue.svg)
![PWA](https://img.shields.io/badge/pwa-enabled-success.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**Professional Flight Student Theory Examination and Training Management System**

[Features](#-features) • [Quick Start](#-quick-start) • [Tech Stack](#-tech-stack) • [API Docs](#-api-docs) • [Deployment](#-deployment)

</div>

---

## 📋 Table of Contents

- [About](#about)
- [Features](#-features)
- [Tech Stack](#tech-stack)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [PWA Support](#pwa-support)
- [Performance](#performance)
- [Security](#security)
- [Quick Start](#quick-start)
- [Development](#development)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 About

**Qifei Aerospace Training Platform** (起飞航空航天培训平台) is a modern full-stack web application designed for aerospace training institutions. It provides comprehensive student management, course training, online examinations, payment processing, and supports PWA offline access that can be installed like a native application.

### Core Values

- 🎓 **Professional Training**: Comprehensive aerospace course system and training management
- 📝 **Online Examinations**: Intelligent exam system with automatic grading
- 💰 **E-commerce Support**: Complete shopping mall and order management system
- 📱 **PWA Application**: Supports offline access, installable as standalone app
- 🔒 **Secure & Reliable**: Enterprise-level security and permission management

---

## ✨ Features

### 👨‍🎓 Student Management
- Student profile management (personal info, guardians, contact)
- Student photo upload and management
- Student classification and tagging system
- Training record tracking

### 📚 Course Management
- **Online Courses**: Learn aerospace knowledge anytime, anywhere
- **Offline Training**: Face-to-face guidance from professional instructors
- **Training Camps**: Immersive learning experiences
- **Public Classes**: Combining patriotic education with aerospace science

### 📝 Examination System
- **Online Exams**: ASFC Flight Student Theory Examination
- **Smart Question Bank**: Random questions based on official question bank
- **Auto Grading**: Instant scoring and result feedback
- **Exam Records**: Complete exam history and score management

### 🛒 E-commerce Features
- **Shopping Mall**: Aerospace peripheral products sales
- **Shopping Cart**: Complete cart and checkout process
- **Order Management**: Order status tracking and history
- **Payment Integration**: Support multiple payment methods

### 🏆 Activities & Events
- **Science Center**: Aerospace knowledge popularization
- **Events Center**: Aviation model competitions and activities
- **Event Registration**: Event information publishing and online registration
- **Awards Management**: Honor certificates and award distribution

### 👨‍💼 Admin Dashboard
- **Content Management**: Create, read, update, delete courses, news, activities
- **User Management**: Student and admin account management
- **Exam Management**: Question bank maintenance and exam configuration
- **Order Management**: Order inquiry and processing
- **Data Statistics**: Training data and performance analysis

### 🌐 Multi-language Support
- Chinese/English switching
- Internationalized content management
- Localized user experience

---

## 🏗️ Tech Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Nginx                               │
│               (Reverse Proxy / Load Balancer)                │
└──────────────────────┬──────────────────────────────────────┘
                       │
       ┌───────────────┴────────────────┐
       │                                  │
┌──────▼───────┐                  ┌─────▼────────┐
│   Frontend   │◄─────────────────►│    Backend    │
│   (React 19)  │   REST API        │   (Express)   │
│   Vite + PWA  │                  │   TypeScript  │
└──────┬───────┘                  └─────┬────────┘
       │                                  │
┌──────▼────────┐              ┌─────────▼────────┐
│    Browser    │              │     PostgreSQL   │
│   (PWA Cache) │              │      (Database)    │
└───────────────┘              └─────────┬────────┘
                                        │
                               ┌────────▼────────┐
                               │      Redis       │
                               │   (Cache/Session) │
                               └─────────────────┘
```

### Tech Stack Details

#### Frontend Stack

| Technology | Version | Description |
|-----------|---------|-------------|
| **React** | 19.2.0 | UI library with concurrent features |
| **TypeScript** | 5.9.3 | Type-safe JavaScript |
| **Vite** | 7.2.4 | Next generation frontend build tool |
| **React Router** | 7.12.0 | Client-side routing |
| **Ant Design** | 6.1.4 | Enterprise UI component library |
| **Tailwind CSS** | 3.4.19 | Utility-first CSS framework |
| **Redux Toolkit** | 2.11.2 | State management |
| **React Query** | 5.62.0 | Data fetching and caching |
| **Framer Motion** | 12.25.0 | Animation library |
| **Axios** | 1.13.2 | HTTP client |
| **Vite PWA** | 1.2.0 | PWA support |
| **Lucide React** | 0.562.0 | Icon library |

#### Backend Stack

| Technology | Version | Description |
|-----------|---------|-------------|
| **Node.js** | LTS | Runtime environment |
| **TypeScript** | 5.9.3 | Type safety |
| **Express** | 5.2.1 | Web framework |
| **Prisma** | 5.22.0 | ORM |
| **PostgreSQL** | 16 | Primary database |
| **Redis** | 7 | Cache/Session |
| **JWT** | 9.0.3 | Authentication |
| **Bcrypt** | 6.0.0 | Password hashing |
| **Winston** | 3.19.0 | Logging |
| **Zod** | 4.3.5 | Data validation |

#### Infrastructure

| Component | Version | Description |
|-----------|---------|-------------|
| **Docker** | Latest | Containerization |
| **Docker Compose** | Latest | Service orchestration |
| **Nginx** | Alpine | Reverse proxy |

---

## 📂 Project Structure

```
qifei/
├── backend/                    # Backend service
│   ├── src/
│   │   ├── config/           # Configuration files
│   │   ├── middlewares/      # Express middlewares
│   │   ├── routes/v1/        # API routes
│   │   ├── services/         # Business logic
│   │   ├── utils/            # Utility functions
│   │   ├── validators/       # Data validators
│   │   └── types/           # TypeScript types
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── scripts/             # Script files
│
├── frontend/                  # Frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── store/           # Redux state
│   │   ├── hooks/           # Custom hooks
│   │   ├── contexts/        # React contexts
│   │   ├── utils/           # Utility functions
│   │   └── data/            # Static data
│   ├── public/              # Static assets
│   └── scripts/             # Build scripts
│
├── nginx/                     # Nginx configuration
├── docker-compose.yml        # Docker orchestration
├── .env.example              # Environment variables template
├── README.md                 # Chinese documentation
└── README_EN.md             # English documentation (this file)
```

---

## 🔒 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**[⬆ Back to Top](#-qifei-aerospace-training-platform)**

Made with ❤️ by [Qifei Aerospace Technology Co., Ltd.](https://qifeiaerospace.com)

</div>
