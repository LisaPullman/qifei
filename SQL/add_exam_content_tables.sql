-- 添加考试内容管理系统表结构
-- 执行时间: 2026年2月3日

-- 创建枚举类型（兼容已存在基础表结构的数据库）
DO $$
BEGIN
    CREATE TYPE "QuestionDifficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TYPE "ExamAttemptStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'ABANDONED', 'TIMED_OUT');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TYPE "ExamSessionStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 创建考试分类表
CREATE TABLE IF NOT EXISTS "exam_categories" (
    "id" SERIAL PRIMARY KEY,
    "name" TEXT NOT NULL UNIQUE,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 创建题目分类表
CREATE TABLE IF NOT EXISTS "question_categories" (
    "id" SERIAL PRIMARY KEY,
    "name" TEXT NOT NULL UNIQUE,
    "description" TEXT,
    "parent_id" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("parent_id") REFERENCES "question_categories"("id") ON DELETE SET NULL
);

-- 创建考试题目表（如果不存在）
CREATE TABLE IF NOT EXISTS "exam_questions" (
    "id" SERIAL PRIMARY KEY,
    "question_text" TEXT NOT NULL,
    "option_a" TEXT NOT NULL,
    "option_b" TEXT NOT NULL,
    "option_c" TEXT NOT NULL,
    "correct_option" CHAR(1) NOT NULL,
    "category_id" INTEGER,
    "difficulty" "QuestionDifficulty" NOT NULL DEFAULT 'MEDIUM',
    "points" INTEGER NOT NULL DEFAULT 10,
    "explanation" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("category_id") REFERENCES "question_categories"("id") ON DELETE SET NULL
);

-- 创建考试表
CREATE TABLE IF NOT EXISTS "exams" (
    "id" SERIAL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category_id" INTEGER NOT NULL,
    "total_questions" INTEGER NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    "passing_score" INTEGER NOT NULL,
    "max_attempts" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "start_date" TIMESTAMP WITH TIME ZONE,
    "end_date" TIMESTAMP WITH TIME ZONE,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("category_id") REFERENCES "exam_categories"("id") ON DELETE RESTRICT
);

-- 创建考试尝试表（如果不存在）
CREATE TABLE IF NOT EXISTS "exam_attempts" (
    "id" SERIAL PRIMARY KEY,
    "student_id" INTEGER,
    "exam_id" INTEGER,
    "student_name" TEXT NOT NULL,
    "started_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submitted_at" TIMESTAMP WITH TIME ZONE,
    "score" INTEGER,
    "total_score" INTEGER,
    "passed" BOOLEAN,
    "question_ids" JSONB NOT NULL,
    "answers" JSONB,
    "duration_seconds" INTEGER,
    "status" "ExamAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE SET NULL,
    FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE SET NULL
);

-- 创建考试结果详情表
CREATE TABLE IF NOT EXISTS "exam_results" (
    "id" SERIAL PRIMARY KEY,
    "attempt_id" INTEGER NOT NULL,
    "question_id" INTEGER NOT NULL,
    "selected_option" TEXT,
    "is_correct" BOOLEAN NOT NULL,
    "points_earned" INTEGER NOT NULL DEFAULT 0,
    "time_spent" INTEGER,
    FOREIGN KEY ("attempt_id") REFERENCES "exam_attempts"("id") ON DELETE CASCADE,
    FOREIGN KEY ("question_id") REFERENCES "exam_questions"("id") ON DELETE CASCADE,
    UNIQUE ("attempt_id", "question_id")
);

-- 创建考试场次表
CREATE TABLE IF NOT EXISTS "exam_sessions" (
    "id" SERIAL PRIMARY KEY,
    "exam_id" INTEGER NOT NULL,
    "student_id" INTEGER NOT NULL,
    "scheduled_at" TIMESTAMP WITH TIME ZONE NOT NULL,
    "started_at" TIMESTAMP WITH TIME ZONE,
    "completed_at" TIMESTAMP WITH TIME ZONE,
    "status" "ExamSessionStatus" NOT NULL DEFAULT 'SCHEDULED',
    "room" TEXT,
    "supervisor" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE RESTRICT,
    FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT,
    UNIQUE ("exam_id", "student_id", "scheduled_at")
);

-- 兼容已存在的考试核心表：CREATE TABLE IF NOT EXISTS 不会补齐缺失列，因此这里显式补列和外键
ALTER TABLE "exam_questions"
    ADD COLUMN IF NOT EXISTS "category_id" INTEGER;

DO $$
BEGIN
    ALTER TABLE "exam_questions"
        ADD CONSTRAINT "exam_questions_category_id_fkey"
        FOREIGN KEY ("category_id") REFERENCES "question_categories"("id") ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "exams"
    ADD COLUMN IF NOT EXISTS "category_id" INTEGER;

DO $$
BEGIN
    ALTER TABLE "exams"
        ADD CONSTRAINT "exams_category_id_fkey"
        FOREIGN KEY ("category_id") REFERENCES "exam_categories"("id") ON DELETE RESTRICT;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 创建索引
CREATE INDEX IF NOT EXISTS "exam_categories_is_active_idx" ON "exam_categories"("is_active");
CREATE INDEX IF NOT EXISTS "question_categories_parent_id_idx" ON "question_categories"("parent_id");
CREATE INDEX IF NOT EXISTS "question_categories_is_active_idx" ON "question_categories"("is_active");
CREATE INDEX IF NOT EXISTS "exam_questions_category_id_idx" ON "exam_questions"("category_id");
CREATE INDEX IF NOT EXISTS "exam_questions_is_active_idx" ON "exam_questions"("is_active");
CREATE INDEX IF NOT EXISTS "exams_category_id_idx" ON "exams"("category_id");
CREATE INDEX IF NOT EXISTS "exams_is_active_idx" ON "exams"("is_active");
CREATE INDEX IF NOT EXISTS "exam_attempts_student_id_idx" ON "exam_attempts"("student_id");
CREATE INDEX IF NOT EXISTS "exam_attempts_exam_id_idx" ON "exam_attempts"("exam_id");
CREATE INDEX IF NOT EXISTS "exam_sessions_exam_id_idx" ON "exam_sessions"("exam_id");
CREATE INDEX IF NOT EXISTS "exam_sessions_student_id_idx" ON "exam_sessions"("student_id");
CREATE INDEX IF NOT EXISTS "exam_sessions_scheduled_at_idx" ON "exam_sessions"("scheduled_at");

-- 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有表添加更新时间触发器
DROP TRIGGER IF EXISTS update_exam_categories_updated_at ON "exam_categories";
CREATE TRIGGER update_exam_categories_updated_at BEFORE UPDATE ON "exam_categories"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_question_categories_updated_at ON "question_categories";
CREATE TRIGGER update_question_categories_updated_at BEFORE UPDATE ON "question_categories"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_exam_questions_updated_at ON "exam_questions";
CREATE TRIGGER update_exam_questions_updated_at BEFORE UPDATE ON "exam_questions"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_exams_updated_at ON "exams";
CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON "exams"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_exam_sessions_updated_at ON "exam_sessions";
CREATE TRIGGER update_exam_sessions_updated_at BEFORE UPDATE ON "exam_sessions"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 插入一些示例数据
INSERT INTO "exam_categories" ("name", "description") VALUES
('理论考试', '航空理论知识考试'),
('实践考试', '飞行实践技能考试'),
('安全考试', '航空安全知识考试')
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "question_categories" ("name", "description") VALUES
('基础理论', '航空基础理论知识'),
('飞行原理', '飞行器工作原理'),
('气象知识', '航空气象学'),
('安全法规', '航空安全法规'),
('导航技术', '航空导航技术')
ON CONFLICT ("name") DO NOTHING;

-- 完成
SELECT '考试内容表结构创建完成' as status;
