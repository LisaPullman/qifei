-- ===========================================
-- 航空航天飞行学院数据库表结构（精简版）
-- 数据库: aerospace
-- 总表数: 5张（仅保留考试相关核心表）
-- 生成时间: 2026年2月3日
-- ===========================================
--
-- PostgreSQL database dump
--

\restrict 3ktDcIGJILR6l2Sx3SKY4D37MUNgLL92FxFO9DqPrkcZEos0m6VKB94GRTmnBqE

-- Dumped from database version 15.15
-- Dumped by pg_dump version 15.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

-- ===========================================
-- 枚举类型定义 (Enum Types)
-- ===========================================

-- 活动状态枚举：UPCOMING(即将开始), ONGOING(进行中), COMPLETED(已完成), CANCELLED(已取消)
CREATE TYPE public."ActivityStatus" AS ENUM (
    'UPCOMING',
    'ONGOING',
    'COMPLETED',
    'CANCELLED'
);

-- 出勤状态枚举：PRESENT(到场), ABSENT(缺席), LATE(迟到), EXCUSED(请假)
CREATE TYPE public."AttendanceStatus" AS ENUM (
    'PRESENT',
    'ABSENT',
    'LATE',
    'EXCUSED'
);

-- 挑战难度枚举：EASY(简单), MEDIUM(中等), HARD(困难)
CREATE TYPE public."ChallengeDifficulty" AS ENUM (
    'EASY',
    'MEDIUM',
    'HARD'
);

-- 竞赛状态枚举：UPCOMING(即将开始), ONGOING(进行中), COMPLETED(已完成), CANCELLED(已取消)
CREATE TYPE public."CompetitionStatus" AS ENUM (
    'UPCOMING',
    'ONGOING',
    'COMPLETED',
    'CANCELLED'
);

-- 课程类型枚举：ONLINE(线上课程), OFFLINE(线下课程), BOOTCAMP(训练营)
CREATE TYPE public."CourseType" AS ENUM (
    'ONLINE',
    'OFFLINE',
    'BOOTCAMP'
);

-- 报名状态枚举：ACTIVE(进行中), COMPLETED(已完成), DROPPED(已退课)
CREATE TYPE public."EnrollmentStatus" AS ENUM (
    'ACTIVE',
    'COMPLETED',
    'DROPPED'
);

-- 考试尝试状态枚举：IN_PROGRESS(进行中), COMPLETED(已完成), ABANDONED(已放弃), TIMED_OUT(已超时)
CREATE TYPE public."ExamAttemptStatus" AS ENUM (
    'IN_PROGRESS',
    'COMPLETED',
    'ABANDONED',
    'TIMED_OUT'
);


--
-- Name: ExamSessionStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ExamSessionStatus" AS ENUM (
    'SCHEDULED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
    'NO_SHOW'
);


--
-- Name: Gender; Type: TYPE; Schema: public; Owner: -
--

-- 性别枚举：MALE(男), FEMALE(女), OTHER(其他)
CREATE TYPE public."Gender" AS ENUM (
    'MALE',
    'FEMALE',
    'OTHER'
);

-- 监护人就业状态枚举：EMPLOYED(已就业), SELF_EMPLOYED(自雇), STUDENT(学生), UNEMPLOYED(失业), RETIRED(已退休)
CREATE TYPE public."GuardianEmploymentStatus" AS ENUM (
    'EMPLOYED',
    'SELF_EMPLOYED',
    'STUDENT',
    'UNEMPLOYED',
    'RETIRED'
);

-- 通知类型枚举：SYSTEM(系统通知), ORDER(订单通知), COURSE(课程通知), ACTIVITY(活动通知), COMPETITION(竞赛通知)
CREATE TYPE public."NotificationType" AS ENUM (
    'SYSTEM',
    'ORDER',
    'COURSE',
    'ACTIVITY',
    'COMPETITION'
);

-- 订单状态枚举：PENDING(待支付), PAID(已支付), CANCELLED(已取消), COMPLETED(已完成), REFUNDED(已退款)
CREATE TYPE public."OrderStatus" AS ENUM (
    'PENDING',
    'PAID',
    'CANCELLED',
    'COMPLETED',
    'REFUNDED'
);

-- 订单类型枚举：COURSE(课程订单), PRODUCT(产品订单), ACTIVITY(活动订单), COMPETITION(竞赛订单)

CREATE TYPE public."OrderType" AS ENUM (
    'COURSE',
    'PRODUCT',
    'ACTIVITY',
    'COMPETITION'
);


--
-- Name: PartnerApplicationStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."PartnerApplicationStatus" AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED'
);


--
-- Name: PaymentMethod; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."PaymentMethod" AS ENUM (
    'WECHAT',
    'ALIPAY',
    'BANK_CARD'
);


--
-- Name: PaymentStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."PaymentStatus" AS ENUM (
    'PENDING',
    'SUCCESS',
    'FAILED',
    'REFUNDED'
);


--
-- Name: PilotTrainingStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."PilotTrainingStatus" AS ENUM (
    'ACTIVE',
    'GRADUATED',
    'SUSPENDED'
);


--
-- Name: QuestionDifficulty; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."QuestionDifficulty" AS ENUM (
    'EASY',
    'MEDIUM',
    'HARD'
);


--
-- Name: RegistrationStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."RegistrationStatus" AS ENUM (
    'REGISTERED',
    'CONFIRMED',
    'CANCELLED'
);


--
-- Name: ScienceCategory; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ScienceCategory" AS ENUM (
    'DEFENSE',
    'AEROSPACE',
    'CHALLENGE'
);


--
-- Name: UserRole; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."UserRole" AS ENUM (
    'PARENT',
    'ADMIN'
);


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

-- ===========================================
-- 表结构定义 (Tables)
-- ===========================================

-- 考试尝试表 - 记录学生的考试尝试信息
CREATE TABLE public.exam_attempts (
    id integer NOT NULL,                           -- 考试尝试ID（主键）
    student_id integer,                             -- 学生ID（外键）
    exam_id integer,                                -- 考试ID（外键）
    student_name text NOT NULL,                     -- 学生姓名
    started_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,  -- 开始时间
    submitted_at timestamp with time zone,          -- 提交时间
    score integer,                                  -- 得分
    total_score integer,                            -- 总分
    passed boolean,                                 -- 是否通过
    question_ids jsonb NOT NULL,                    -- 题目ID列表（JSON格式）
    answers jsonb,                                  -- 答案（JSON格式）
    duration_seconds integer,                       -- 考试时长（秒）
    status public."ExamAttemptStatus" DEFAULT 'IN_PROGRESS'::public."ExamAttemptStatus" NOT NULL  -- 考试状态
);


--
-- Name: exam_attempts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exam_attempts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exam_attempts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exam_attempts_id_seq OWNED BY public.exam_attempts.id;


--
-- Name: exam_questions; Type: TABLE; Schema: public; Owner: -
--

-- 考试题目表 - 存储考试题目信息
CREATE TABLE public.exam_questions (
    id integer NOT NULL,                           -- 题目ID（主键）
    question_text text NOT NULL,                    -- 题目内容
    option_a text NOT NULL,                         -- 选项A
    option_b text NOT NULL,                         -- 选项B
    option_c text NOT NULL,                         -- 选项C
    correct_option character(1) NOT NULL,           -- 正确答案（A/B/C）
    difficulty public."QuestionDifficulty" DEFAULT 'MEDIUM'::public."QuestionDifficulty" NOT NULL,  -- 难度等级
    points integer DEFAULT 10 NOT NULL,             -- 分值
    explanation text,                               -- 答案解析
    is_active boolean DEFAULT true NOT NULL,        -- 是否激活
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,  -- 创建时间
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL   -- 更新时间
);


--
-- Name: exam_questions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exam_questions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exam_questions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exam_questions_id_seq OWNED BY public.exam_questions.id;


--
-- Name: exam_results; Type: TABLE; Schema: public; Owner: -
--

-- 考试结果详情表 - 记录每道题的答题详情
CREATE TABLE public.exam_results (
    id integer NOT NULL,                           -- 结果ID（主键）
    attempt_id integer NOT NULL,                    -- 考试尝试ID（外键）
    question_id integer NOT NULL,                   -- 题目ID（外键）
    selected_option text,                           -- 选择的选项
    is_correct boolean NOT NULL,                    -- 是否正确
    points_earned integer DEFAULT 0 NOT NULL,       -- 获得分数
    time_spent integer                              -- 答题用时（秒）
);


--
-- Name: exam_results_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exam_results_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exam_results_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exam_results_id_seq OWNED BY public.exam_results.id;


--
-- Name: exams; Type: TABLE; Schema: public; Owner: -
--

-- 考试表 - 定义考试的基本信息和设置
CREATE TABLE public.exams (
    id integer NOT NULL,                           -- 考试ID（主键）
    title text NOT NULL,                           -- 考试标题
    description text,                              -- 考试描述
    total_questions integer NOT NULL,               -- 题目总数
    duration_minutes integer NOT NULL,              -- 考试时长（分钟）
    passing_score integer NOT NULL,                 -- 及格分数
    max_attempts integer DEFAULT 1 NOT NULL,        -- 最大尝试次数
    is_active boolean DEFAULT true NOT NULL,        -- 是否激活
    start_date timestamp with time zone,            -- 开始日期
    end_date timestamp with time zone,              -- 结束日期
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,  -- 创建时间
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL   -- 更新时间
);


--
-- Name: exams_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exams_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exams_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exams_id_seq OWNED BY public.exams.id;


--
-- Name: students; Type: TABLE; Schema: public; Owner: -
--

-- 学生表 - 存储学生基本信息
CREATE TABLE public.students (
    id integer NOT NULL,                           -- 学生ID（主键）
    name text NOT NULL,                            -- 学生姓名
    birth_date timestamp(3) without time zone NOT NULL,   -- 出生日期
    school text,                                   -- 学校
    grade_level integer,                           -- 年级
    photo_url text,                                -- 照片URL
    home_address text,                             -- 家庭地址
    guardian_name text,                            -- 监护人姓名
    guardian_employer text,                        -- 监护人工作单位
    guardian_job_title text,                       -- 监护人职位
    guardian_phone text,                           -- 监护人电话
    id_number text,                                -- 身份证号
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,  -- 创建时间
    updated_at timestamp(3) without time zone NOT NULL   -- 更新时间
);


--
-- Name: students_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.students_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: students_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.students_id_seq OWNED BY public.students.id;


--
-- Name: exam_attempts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_attempts ALTER COLUMN id SET DEFAULT nextval('public.exam_attempts_id_seq'::regclass);


--
-- Name: exam_questions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_questions ALTER COLUMN id SET DEFAULT nextval('public.exam_questions_id_seq'::regclass);


--
-- Name: exam_results id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_results ALTER COLUMN id SET DEFAULT nextval('public.exam_results_id_seq'::regclass);


--
-- Name: exams id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams ALTER COLUMN id SET DEFAULT nextval('public.exams_id_seq'::regclass);


--
-- Name: students id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students ALTER COLUMN id SET DEFAULT nextval('public.students_id_seq'::regclass);


--
-- Name: exam_attempts exam_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_attempts
    ADD CONSTRAINT exam_attempts_pkey PRIMARY KEY (id);


--
-- Name: exam_questions exam_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_questions
    ADD CONSTRAINT exam_questions_pkey PRIMARY KEY (id);


--
-- Name: exam_results exam_results_attempt_id_question_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_results
    ADD CONSTRAINT exam_results_attempt_id_question_id_key UNIQUE (attempt_id, question_id);


--
-- Name: exam_results exam_results_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_results
    ADD CONSTRAINT exam_results_pkey PRIMARY KEY (id);


--
-- Name: exams exams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams
    ADD CONSTRAINT exams_pkey PRIMARY KEY (id);


--
-- Name: students students_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);


--
-- Name: exam_attempts_exam_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_attempts_exam_id_idx ON public.exam_attempts USING btree (exam_id);


--
-- Name: exam_attempts_student_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_attempts_student_id_idx ON public.exam_attempts USING btree (student_id);


--
-- Name: exam_questions_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_questions_is_active_idx ON public.exam_questions USING btree (is_active);


--
-- Name: exams_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exams_is_active_idx ON public.exams USING btree (is_active);


--
-- Name: exam_questions update_exam_questions_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_exam_questions_updated_at BEFORE UPDATE ON public.exam_questions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: exams update_exams_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON public.exams FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: exam_attempts exam_attempts_exam_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_attempts
    ADD CONSTRAINT exam_attempts_exam_id_fkey FOREIGN KEY (exam_id) REFERENCES public.exams(id) ON DELETE SET NULL;


--
-- Name: exam_attempts exam_attempts_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_attempts
    ADD CONSTRAINT exam_attempts_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE SET NULL;


--
-- Name: exam_results exam_results_attempt_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_results
    ADD CONSTRAINT exam_results_attempt_id_fkey FOREIGN KEY (attempt_id) REFERENCES public.exam_attempts(id) ON DELETE CASCADE;


--
-- Name: exam_results exam_results_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_results
    ADD CONSTRAINT exam_results_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.exam_questions(id) ON DELETE CASCADE;

-- ===========================================
-- 表关系说明
-- ===========================================
-- students ← exam_attempts → exams
-- exam_attempts ← exam_results → exam_questions
-- 所有表都有自动更新的时间戳字段

--
-- PostgreSQL database dump complete
--

\unrestrict 3ktDcIGJILR6l2Sx3SKY4D37MUNgLL92FxFO9DqPrkcZEos0m6VKB94GRTmnBqE

