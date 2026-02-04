# 数据库SQL文件说明

本目录包含了航空航天飞行学院（ASFC）项目的数据库相关SQL文件。

## 文件说明

### 1. `asfc_exam.sql`
- 原有的考试系统相关SQL文件
- 包含考试题目和相关数据结构

### 2. `database_backup.sql`
- 完整的数据库备份文件
- 包含所有表结构、约束、索引和数据
- 可用于恢复完整的数据库状态
- 文件大小较大，包含所有生产数据

### 3. `database_schema.sql`
- 数据库表结构文件（精简版）
- 只包含5个核心考试相关表的结构定义
- 包含详细的中文注释说明
- 适用于数据库初始化或迁移

### 4. `add_exam_content_tables.sql`
- 考试内容管理系统扩展SQL
- 添加了完整的考试功能表结构
- 包含考试分类、题目分类、考试管理等功能
- 执行时间: 2026年2月3日

## 使用方法

### 恢复完整数据库（包含数据）
```bash
psql -U postgres -d aerospace < database_backup.sql
```

### 添加考试内容表
```bash
psql -U postgres -d aerospace < add_exam_content_tables.sql
```

### 查看数据库信息
```bash
# 连接到数据库
docker exec -it aerospace-db psql -U postgres -d aerospace

# 查看所有表
\dt

# 查看表结构
\d table_name
```

## 数据库概况
- **数据库类型**: PostgreSQL 15
- **数据库名称**: aerospace
- **表数量**: 5张（精简版，仅保留考试相关核心表）
- **主要模块**: 学生管理、考试系统
- **当前数据统计**:
  - 学生表 (students): 2条记录
  - 考试题目表 (exam_questions): 75条记录
  - 考试表 (exams): 1条记录
  - 考试尝试表 (exam_attempts): 2条记录
  - 考试结果表 (exam_results): 10条记录

## 数据库表结构详情

### 核心表说明

#### 1. **`students`** - 学生表
- **用途**: 存储学生基本信息
- **字段**:
  - `id` (integer): 学生ID（主键，自增）
  - `name` (text): 学生姓名（必填）
  - `birth_date` (timestamp): 出生日期（必填）
  - `school` (text): 学校（可选）
  - `grade_level` (integer): 年级（可选）
  - `photo_url` (text): 照片URL（可选）
  - `home_address` (text): 家庭地址（可选）
  - `guardian_name` (text): 监护人姓名（可选）
  - `guardian_employer` (text): 监护人工作单位（可选）
  - `guardian_job_title` (text): 监护人职位（可选）
  - `guardian_phone` (text): 监护人电话（可选）
  - `id_number` (text): 身份证号（可选）
  - `created_at` (timestamp): 创建时间（自动）
  - `updated_at` (timestamp): 更新时间（自动）

#### 2. **`exam_questions`** - 考试题目表
- **用途**: 存储考试题目信息
- **字段**:
  - `id` (integer): 题目ID（主键，自增）
  - `question_text` (text): 题目内容（必填）
  - `option_a` (text): 选项A（必填）
  - `option_b` (text): 选项B（必填）
  - `option_c` (text): 选项C（必填）
  - `correct_option` (char(1)): 正确答案（A/B/C，必填）
  - `difficulty` (enum): 难度等级（EASY/MEDIUM/HARD，默认MEDIUM）
  - `points` (integer): 分值（默认10）
  - `explanation` (text): 答案解析（可选）
  - `is_active` (boolean): 是否激活（默认true）
  - `created_at` (timestamp): 创建时间（自动）
  - `updated_at` (timestamp): 更新时间（自动）

#### 3. **`exams`** - 考试表
- **用途**: 定义考试的基本信息和设置
- **字段**:
  - `id` (integer): 考试ID（主键，自增）
  - `title` (text): 考试标题（必填）
  - `description` (text): 考试描述（可选）
  - `total_questions` (integer): 题目总数（必填）
  - `duration_minutes` (integer): 考试时长（分钟，必填）
  - `passing_score` (integer): 及格分数（必填）
  - `max_attempts` (integer): 最大尝试次数（默认1）
  - `is_active` (boolean): 是否激活（默认true）
  - `start_date` (timestamp): 开始日期（可选）
  - `end_date` (timestamp): 结束日期（可选）
  - `created_at` (timestamp): 创建时间（自动）
  - `updated_at` (timestamp): 更新时间（自动）

#### 4. **`exam_attempts`** - 考试尝试表
- **用途**: 记录学生的考试尝试信息
- **字段**:
  - `id` (integer): 尝试ID（主键，自增）
  - `student_id` (integer): 学生ID（外键，可选）
  - `exam_id` (integer): 考试ID（外键，可选）
  - `student_name` (text): 学生姓名（必填）
  - `started_at` (timestamp): 开始时间（自动）
  - `submitted_at` (timestamp): 提交时间（可选）
  - `score` (integer): 得分（可选）
  - `total_score` (integer): 总分（可选）
  - `passed` (boolean): 是否通过（可选）
  - `question_ids` (jsonb): 题目ID列表（必填）
  - `answers` (jsonb): 答案（可选）
  - `duration_seconds` (integer): 考试时长（秒，可选）
  - `status` (enum): 考试状态（IN_PROGRESS/COMPLETED/ABANDONED/TIMED_OUT，默认IN_PROGRESS）

#### 5. **`exam_results`** - 考试结果详情表
- **用途**: 记录每道题的答题详情
- **字段**:
  - `id` (integer): 结果ID（主键，自增）
  - `attempt_id` (integer): 考试尝试ID（外键，必填）
  - `question_id` (integer): 题目ID（外键，必填）
  - `selected_option` (text): 选择的选项（可选）
  - `is_correct` (boolean): 是否正确（必填）
  - `points_earned` (integer): 获得分数（默认0）
  - `time_spent` (integer): 答题用时（秒，可选）

### 表关系说明
- `students` ← `exam_attempts` → `exams`
- `exam_attempts` ← `exam_results` → `exam_questions`
- 所有表都有自动更新的时间戳字段

## 注意事项
- 备份文件包含敏感数据，请妥善保管
- 恢复前请确保目标数据库为空或已备份
- 建议在开发环境测试恢复操作