--
-- PostgreSQL database dump
--

\restrict t6Nrdjnn6aRehmm6wAzMaOk2f8ZJXyG0liokQnofM6kt02PlrrWULRvgpf5kR56

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.wrong_questions DROP CONSTRAINT IF EXISTS wrong_questions_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.wrong_questions DROP CONSTRAINT IF EXISTS wrong_questions_question_id_fkey;
ALTER TABLE IF EXISTS ONLY public.training_records DROP CONSTRAINT IF EXISTS training_records_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.training_records DROP CONSTRAINT IF EXISTS training_records_course_id_fkey;
ALTER TABLE IF EXISTS ONLY public.support_messages DROP CONSTRAINT IF EXISTS support_messages_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.students DROP CONSTRAINT IF EXISTS students_parent_id_fkey;
ALTER TABLE IF EXISTS ONLY public.star_pilot_profiles DROP CONSTRAINT IF EXISTS star_pilot_profiles_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.schedules DROP CONSTRAINT IF EXISTS schedules_course_id_fkey;
ALTER TABLE IF EXISTS ONLY public.question_categories DROP CONSTRAINT IF EXISTS question_categories_parent_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payments DROP CONSTRAINT IF EXISTS payments_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_product_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_course_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grades DROP CONSTRAINT IF EXISTS grades_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.grades DROP CONSTRAINT IF EXISTS grades_course_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exams DROP CONSTRAINT IF EXISTS exams_category_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_suspicious_events DROP CONSTRAINT IF EXISTS exam_suspicious_events_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_suspicious_events DROP CONSTRAINT IF EXISTS exam_suspicious_events_attempt_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_sessions DROP CONSTRAINT IF EXISTS exam_sessions_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_sessions DROP CONSTRAINT IF EXISTS exam_sessions_exam_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_results DROP CONSTRAINT IF EXISTS exam_results_question_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_results DROP CONSTRAINT IF EXISTS exam_results_attempt_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_questions DROP CONSTRAINT IF EXISTS exam_questions_category_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_attempts DROP CONSTRAINT IF EXISTS exam_attempts_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.exam_attempts DROP CONSTRAINT IF EXISTS exam_attempts_exam_id_fkey;
ALTER TABLE IF EXISTS ONLY public.enrollments DROP CONSTRAINT IF EXISTS enrollments_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.enrollments DROP CONSTRAINT IF EXISTS enrollments_course_id_fkey;
ALTER TABLE IF EXISTS ONLY public.competition_registrations DROP CONSTRAINT IF EXISTS competition_registrations_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.competition_registrations DROP CONSTRAINT IF EXISTS competition_registrations_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.competition_registrations DROP CONSTRAINT IF EXISTS competition_registrations_competition_id_fkey;
ALTER TABLE IF EXISTS ONLY public.challenge_progress DROP CONSTRAINT IF EXISTS challenge_progress_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.challenge_progress DROP CONSTRAINT IF EXISTS challenge_progress_challenge_id_fkey;
ALTER TABLE IF EXISTS ONLY public.certificates DROP CONSTRAINT IF EXISTS certificates_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.cart_items DROP CONSTRAINT IF EXISTS cart_items_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.cart_items DROP CONSTRAINT IF EXISTS cart_items_product_id_fkey;
ALTER TABLE IF EXISTS ONLY public.badges DROP CONSTRAINT IF EXISTS badges_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendances DROP CONSTRAINT IF EXISTS attendances_student_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendances DROP CONSTRAINT IF EXISTS attendances_schedule_id_fkey;
ALTER TABLE IF EXISTS ONLY public.activity_registrations DROP CONSTRAINT IF EXISTS activity_registrations_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.activity_registrations DROP CONSTRAINT IF EXISTS activity_registrations_activity_id_fkey;
DROP TRIGGER IF EXISTS update_question_categories_updated_at ON public.question_categories;
DROP TRIGGER IF EXISTS update_exams_updated_at ON public.exams;
DROP TRIGGER IF EXISTS update_exam_sessions_updated_at ON public.exam_sessions;
DROP TRIGGER IF EXISTS update_exam_questions_updated_at ON public.exam_questions;
DROP TRIGGER IF EXISTS update_exam_categories_updated_at ON public.exam_categories;
DROP INDEX IF EXISTS public.wrong_questions_student_removed_idx;
DROP INDEX IF EXISTS public.wrong_questions_student_question_key;
DROP INDEX IF EXISTS public.wrong_questions_created_idx;
DROP INDEX IF EXISTS public.users_phone_key;
DROP INDEX IF EXISTS public.users_email_key;
DROP INDEX IF EXISTS public.students_student_no_key;
DROP INDEX IF EXISTS public.star_pilot_profiles_student_id_key;
DROP INDEX IF EXISTS public.star_pilot_profiles_status_idx;
DROP INDEX IF EXISTS public.science_contents_published_at_idx;
DROP INDEX IF EXISTS public.science_contents_is_published_idx;
DROP INDEX IF EXISTS public.science_contents_category_is_published_idx;
DROP INDEX IF EXISTS public.question_categories_parent_id_idx;
DROP INDEX IF EXISTS public.question_categories_is_active_idx;
DROP INDEX IF EXISTS public.products_is_active_category_idx;
DROP INDEX IF EXISTS public.products_category_idx;
DROP INDEX IF EXISTS public.payments_transaction_id_key;
DROP INDEX IF EXISTS public.payments_order_id_key;
DROP INDEX IF EXISTS public.orders_order_number_key;
DROP INDEX IF EXISTS public.news_published_at_idx;
DROP INDEX IF EXISTS public.news_is_published_idx;
DROP INDEX IF EXISTS public.exams_is_active_idx;
DROP INDEX IF EXISTS public.exams_category_id_idx;
DROP INDEX IF EXISTS public.exam_suspicious_events_student_occurred_idx;
DROP INDEX IF EXISTS public.exam_suspicious_events_attempt_idx;
DROP INDEX IF EXISTS public.exam_sessions_student_id_idx;
DROP INDEX IF EXISTS public.exam_sessions_scheduled_at_idx;
DROP INDEX IF EXISTS public.exam_sessions_exam_id_idx;
DROP INDEX IF EXISTS public.exam_questions_is_active_idx;
DROP INDEX IF EXISTS public.exam_questions_category_id_idx;
DROP INDEX IF EXISTS public.exam_categories_is_active_idx;
DROP INDEX IF EXISTS public.exam_attempts_student_id_idx;
DROP INDEX IF EXISTS public.exam_attempts_exam_id_idx;
DROP INDEX IF EXISTS public.enrollments_student_id_course_id_key;
DROP INDEX IF EXISTS public.courses_type_idx;
DROP INDEX IF EXISTS public.courses_is_active_idx;
DROP INDEX IF EXISTS public.competition_registrations_competition_id_student_id_key;
DROP INDEX IF EXISTS public.challenges_order_index_idx;
DROP INDEX IF EXISTS public.challenges_difficulty_order_index_idx;
DROP INDEX IF EXISTS public.challenge_progress_student_id_challenge_id_key;
DROP INDEX IF EXISTS public.certificates_certificate_number_key;
DROP INDEX IF EXISTS public.cart_items_user_id_product_id_key;
DROP INDEX IF EXISTS public.activity_registrations_activity_id_user_id_key;
ALTER TABLE IF EXISTS ONLY public.wrong_questions DROP CONSTRAINT IF EXISTS wrong_questions_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.training_records DROP CONSTRAINT IF EXISTS training_records_pkey;
ALTER TABLE IF EXISTS ONLY public.support_messages DROP CONSTRAINT IF EXISTS support_messages_pkey;
ALTER TABLE IF EXISTS ONLY public.students DROP CONSTRAINT IF EXISTS students_pkey;
ALTER TABLE IF EXISTS ONLY public.star_pilot_profiles DROP CONSTRAINT IF EXISTS star_pilot_profiles_pkey;
ALTER TABLE IF EXISTS ONLY public.science_contents DROP CONSTRAINT IF EXISTS science_contents_pkey;
ALTER TABLE IF EXISTS ONLY public.schedules DROP CONSTRAINT IF EXISTS schedules_pkey;
ALTER TABLE IF EXISTS ONLY public.question_categories DROP CONSTRAINT IF EXISTS question_categories_pkey;
ALTER TABLE IF EXISTS ONLY public.question_categories DROP CONSTRAINT IF EXISTS question_categories_name_key;
ALTER TABLE IF EXISTS ONLY public.products DROP CONSTRAINT IF EXISTS products_pkey;
ALTER TABLE IF EXISTS ONLY public.payments DROP CONSTRAINT IF EXISTS payments_pkey;
ALTER TABLE IF EXISTS ONLY public.partner_applications DROP CONSTRAINT IF EXISTS partner_applications_pkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_pkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS ONLY public.news DROP CONSTRAINT IF EXISTS news_pkey;
ALTER TABLE IF EXISTS ONLY public.grades DROP CONSTRAINT IF EXISTS grades_pkey;
ALTER TABLE IF EXISTS ONLY public.exams DROP CONSTRAINT IF EXISTS exams_pkey;
ALTER TABLE IF EXISTS ONLY public.exam_suspicious_events DROP CONSTRAINT IF EXISTS exam_suspicious_events_pkey;
ALTER TABLE IF EXISTS ONLY public.exam_sessions DROP CONSTRAINT IF EXISTS exam_sessions_pkey;
ALTER TABLE IF EXISTS ONLY public.exam_sessions DROP CONSTRAINT IF EXISTS exam_sessions_exam_id_student_id_scheduled_at_key;
ALTER TABLE IF EXISTS ONLY public.exam_results DROP CONSTRAINT IF EXISTS exam_results_pkey;
ALTER TABLE IF EXISTS ONLY public.exam_results DROP CONSTRAINT IF EXISTS exam_results_attempt_id_question_id_key;
ALTER TABLE IF EXISTS ONLY public.exam_questions DROP CONSTRAINT IF EXISTS exam_questions_pkey;
ALTER TABLE IF EXISTS ONLY public.exam_categories DROP CONSTRAINT IF EXISTS exam_categories_pkey;
ALTER TABLE IF EXISTS ONLY public.exam_categories DROP CONSTRAINT IF EXISTS exam_categories_name_key;
ALTER TABLE IF EXISTS ONLY public.exam_attempts DROP CONSTRAINT IF EXISTS exam_attempts_pkey;
ALTER TABLE IF EXISTS ONLY public.enrollments DROP CONSTRAINT IF EXISTS enrollments_pkey;
ALTER TABLE IF EXISTS ONLY public.courses DROP CONSTRAINT IF EXISTS courses_pkey;
ALTER TABLE IF EXISTS ONLY public.competitions DROP CONSTRAINT IF EXISTS competitions_pkey;
ALTER TABLE IF EXISTS ONLY public.competition_registrations DROP CONSTRAINT IF EXISTS competition_registrations_pkey;
ALTER TABLE IF EXISTS ONLY public.challenges DROP CONSTRAINT IF EXISTS challenges_pkey;
ALTER TABLE IF EXISTS ONLY public.challenge_progress DROP CONSTRAINT IF EXISTS challenge_progress_pkey;
ALTER TABLE IF EXISTS ONLY public.certificates DROP CONSTRAINT IF EXISTS certificates_pkey;
ALTER TABLE IF EXISTS ONLY public.cart_items DROP CONSTRAINT IF EXISTS cart_items_pkey;
ALTER TABLE IF EXISTS ONLY public.badges DROP CONSTRAINT IF EXISTS badges_pkey;
ALTER TABLE IF EXISTS ONLY public.attendances DROP CONSTRAINT IF EXISTS attendances_pkey;
ALTER TABLE IF EXISTS ONLY public.activity_registrations DROP CONSTRAINT IF EXISTS activity_registrations_pkey;
ALTER TABLE IF EXISTS ONLY public.activities DROP CONSTRAINT IF EXISTS activities_pkey;
ALTER TABLE IF EXISTS ONLY public._prisma_migrations DROP CONSTRAINT IF EXISTS _prisma_migrations_pkey;
ALTER TABLE IF EXISTS public.wrong_questions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.training_records ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.support_messages ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.students ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.star_pilot_profiles ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.science_contents ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.schedules ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.question_categories ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.products ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.payments ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.partner_applications ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.orders ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.order_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.notifications ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.news ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.grades ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.exams ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.exam_suspicious_events ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.exam_sessions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.exam_results ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.exam_questions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.exam_categories ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.exam_attempts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.enrollments ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.courses ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.competitions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.competition_registrations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.challenges ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.challenge_progress ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.certificates ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.cart_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.badges ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.attendances ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.activity_registrations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.activities ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.wrong_questions_id_seq;
DROP TABLE IF EXISTS public.wrong_questions;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.training_records_id_seq;
DROP TABLE IF EXISTS public.training_records;
DROP SEQUENCE IF EXISTS public.support_messages_id_seq;
DROP TABLE IF EXISTS public.support_messages;
DROP SEQUENCE IF EXISTS public.students_id_seq;
DROP TABLE IF EXISTS public.students;
DROP SEQUENCE IF EXISTS public.star_pilot_profiles_id_seq;
DROP TABLE IF EXISTS public.star_pilot_profiles;
DROP SEQUENCE IF EXISTS public.science_contents_id_seq;
DROP TABLE IF EXISTS public.science_contents;
DROP SEQUENCE IF EXISTS public.schedules_id_seq;
DROP TABLE IF EXISTS public.schedules;
DROP SEQUENCE IF EXISTS public.question_categories_id_seq;
DROP TABLE IF EXISTS public.question_categories;
DROP SEQUENCE IF EXISTS public.products_id_seq;
DROP TABLE IF EXISTS public.products;
DROP SEQUENCE IF EXISTS public.payments_id_seq;
DROP TABLE IF EXISTS public.payments;
DROP SEQUENCE IF EXISTS public.partner_applications_id_seq;
DROP TABLE IF EXISTS public.partner_applications;
DROP SEQUENCE IF EXISTS public.orders_id_seq;
DROP TABLE IF EXISTS public.orders;
DROP SEQUENCE IF EXISTS public.order_items_id_seq;
DROP TABLE IF EXISTS public.order_items;
DROP SEQUENCE IF EXISTS public.notifications_id_seq;
DROP TABLE IF EXISTS public.notifications;
DROP SEQUENCE IF EXISTS public.news_id_seq;
DROP TABLE IF EXISTS public.news;
DROP SEQUENCE IF EXISTS public.grades_id_seq;
DROP TABLE IF EXISTS public.grades;
DROP SEQUENCE IF EXISTS public.exams_id_seq;
DROP TABLE IF EXISTS public.exams;
DROP SEQUENCE IF EXISTS public.exam_suspicious_events_id_seq;
DROP TABLE IF EXISTS public.exam_suspicious_events;
DROP SEQUENCE IF EXISTS public.exam_sessions_id_seq;
DROP TABLE IF EXISTS public.exam_sessions;
DROP SEQUENCE IF EXISTS public.exam_results_id_seq;
DROP TABLE IF EXISTS public.exam_results;
DROP SEQUENCE IF EXISTS public.exam_questions_id_seq;
DROP TABLE IF EXISTS public.exam_questions;
DROP SEQUENCE IF EXISTS public.exam_categories_id_seq;
DROP TABLE IF EXISTS public.exam_categories;
DROP SEQUENCE IF EXISTS public.exam_attempts_id_seq;
DROP TABLE IF EXISTS public.exam_attempts;
DROP SEQUENCE IF EXISTS public.enrollments_id_seq;
DROP TABLE IF EXISTS public.enrollments;
DROP SEQUENCE IF EXISTS public.courses_id_seq;
DROP TABLE IF EXISTS public.courses;
DROP SEQUENCE IF EXISTS public.competitions_id_seq;
DROP TABLE IF EXISTS public.competitions;
DROP SEQUENCE IF EXISTS public.competition_registrations_id_seq;
DROP TABLE IF EXISTS public.competition_registrations;
DROP SEQUENCE IF EXISTS public.challenges_id_seq;
DROP TABLE IF EXISTS public.challenges;
DROP SEQUENCE IF EXISTS public.challenge_progress_id_seq;
DROP TABLE IF EXISTS public.challenge_progress;
DROP SEQUENCE IF EXISTS public.certificates_id_seq;
DROP TABLE IF EXISTS public.certificates;
DROP SEQUENCE IF EXISTS public.cart_items_id_seq;
DROP TABLE IF EXISTS public.cart_items;
DROP SEQUENCE IF EXISTS public.badges_id_seq;
DROP TABLE IF EXISTS public.badges;
DROP SEQUENCE IF EXISTS public.attendances_id_seq;
DROP TABLE IF EXISTS public.attendances;
DROP SEQUENCE IF EXISTS public.activity_registrations_id_seq;
DROP TABLE IF EXISTS public.activity_registrations;
DROP SEQUENCE IF EXISTS public.activities_id_seq;
DROP TABLE IF EXISTS public.activities;
DROP TABLE IF EXISTS public._prisma_migrations;
DROP FUNCTION IF EXISTS public.update_updated_at_column();
DROP TYPE IF EXISTS public."UserRole";
DROP TYPE IF EXISTS public."ScienceCategory";
DROP TYPE IF EXISTS public."RegistrationStatus";
DROP TYPE IF EXISTS public."QuestionDifficulty";
DROP TYPE IF EXISTS public."PilotTrainingStatus";
DROP TYPE IF EXISTS public."PaymentStatus";
DROP TYPE IF EXISTS public."PaymentMethod";
DROP TYPE IF EXISTS public."PartnerApplicationStatus";
DROP TYPE IF EXISTS public."OrderType";
DROP TYPE IF EXISTS public."OrderStatus";
DROP TYPE IF EXISTS public."NotificationType";
DROP TYPE IF EXISTS public."GuardianEmploymentStatus";
DROP TYPE IF EXISTS public."Gender";
DROP TYPE IF EXISTS public."ExamSessionStatus";
DROP TYPE IF EXISTS public."ExamAttemptStatus";
DROP TYPE IF EXISTS public."EnrollmentStatus";
DROP TYPE IF EXISTS public."CourseType";
DROP TYPE IF EXISTS public."CompetitionStatus";
DROP TYPE IF EXISTS public."ChallengeDifficulty";
DROP TYPE IF EXISTS public."AttendanceStatus";
DROP TYPE IF EXISTS public."ActivityStatus";
--
-- Name: ActivityStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ActivityStatus" AS ENUM (
    'UPCOMING',
    'ONGOING',
    'COMPLETED',
    'CANCELLED'
);


--
-- Name: AttendanceStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."AttendanceStatus" AS ENUM (
    'PRESENT',
    'ABSENT',
    'LATE',
    'EXCUSED'
);


--
-- Name: ChallengeDifficulty; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."ChallengeDifficulty" AS ENUM (
    'EASY',
    'MEDIUM',
    'HARD'
);


--
-- Name: CompetitionStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."CompetitionStatus" AS ENUM (
    'UPCOMING',
    'ONGOING',
    'COMPLETED',
    'CANCELLED'
);


--
-- Name: CourseType; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."CourseType" AS ENUM (
    'ONLINE',
    'OFFLINE',
    'BOOTCAMP'
);


--
-- Name: EnrollmentStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."EnrollmentStatus" AS ENUM (
    'ACTIVE',
    'COMPLETED',
    'DROPPED'
);


--
-- Name: ExamAttemptStatus; Type: TYPE; Schema: public; Owner: -
--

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

CREATE TYPE public."Gender" AS ENUM (
    'MALE',
    'FEMALE',
    'OTHER'
);


--
-- Name: GuardianEmploymentStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."GuardianEmploymentStatus" AS ENUM (
    'EMPLOYED',
    'SELF_EMPLOYED',
    'STUDENT',
    'UNEMPLOYED',
    'RETIRED'
);


--
-- Name: NotificationType; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."NotificationType" AS ENUM (
    'SYSTEM',
    'ORDER',
    'COURSE',
    'ACTIVITY',
    'COMPETITION'
);


--
-- Name: OrderStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."OrderStatus" AS ENUM (
    'PENDING',
    'PAID',
    'CANCELLED',
    'COMPLETED',
    'REFUNDED'
);


--
-- Name: OrderType; Type: TYPE; Schema: public; Owner: -
--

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

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Name: activities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activities (
    id integer NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    start_time timestamp(3) without time zone NOT NULL,
    end_time timestamp(3) without time zone NOT NULL,
    location text NOT NULL,
    max_participants integer NOT NULL,
    current_participants integer DEFAULT 0 NOT NULL,
    fee numeric(10,2) NOT NULL,
    status public."ActivityStatus" DEFAULT 'UPCOMING'::public."ActivityStatus" NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: activities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.activities_id_seq OWNED BY public.activities.id;


--
-- Name: activity_registrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.activity_registrations (
    id integer NOT NULL,
    activity_id integer NOT NULL,
    user_id integer NOT NULL,
    status public."RegistrationStatus" DEFAULT 'REGISTERED'::public."RegistrationStatus" NOT NULL,
    registered_at timestamp(3) without time zone NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: activity_registrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.activity_registrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: activity_registrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.activity_registrations_id_seq OWNED BY public.activity_registrations.id;


--
-- Name: attendances; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.attendances (
    id integer NOT NULL,
    student_id integer NOT NULL,
    schedule_id integer NOT NULL,
    attendance_date timestamp(3) without time zone NOT NULL,
    status public."AttendanceStatus" NOT NULL,
    notes text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: attendances_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.attendances_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: attendances_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.attendances_id_seq OWNED BY public.attendances.id;


--
-- Name: badges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.badges (
    id integer NOT NULL,
    student_id integer NOT NULL,
    badge_name text NOT NULL,
    description text NOT NULL,
    icon_url text NOT NULL,
    earned_date timestamp(3) without time zone NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: badges_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.badges_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: badges_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.badges_id_seq OWNED BY public.badges.id;


--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cart_items (
    id integer NOT NULL,
    user_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity integer NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: cart_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cart_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cart_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cart_items_id_seq OWNED BY public.cart_items.id;


--
-- Name: certificates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.certificates (
    id integer NOT NULL,
    student_id integer NOT NULL,
    certificate_number text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    image_url text NOT NULL,
    issued_date timestamp(3) without time zone NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: certificates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.certificates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: certificates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.certificates_id_seq OWNED BY public.certificates.id;


--
-- Name: challenge_progress; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.challenge_progress (
    id integer NOT NULL,
    student_id integer NOT NULL,
    challenge_id integer NOT NULL,
    score integer NOT NULL,
    is_completed boolean DEFAULT false NOT NULL,
    completed_at timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: challenge_progress_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.challenge_progress_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: challenge_progress_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.challenge_progress_id_seq OWNED BY public.challenge_progress.id;


--
-- Name: challenges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.challenges (
    id integer NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    difficulty public."ChallengeDifficulty" NOT NULL,
    order_index integer NOT NULL,
    questions jsonb NOT NULL,
    passing_score integer NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: challenges_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.challenges_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: challenges_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.challenges_id_seq OWNED BY public.challenges.id;


--
-- Name: competition_registrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.competition_registrations (
    id integer NOT NULL,
    competition_id integer NOT NULL,
    student_id integer NOT NULL,
    user_id integer NOT NULL,
    status public."RegistrationStatus" DEFAULT 'REGISTERED'::public."RegistrationStatus" NOT NULL,
    rank integer,
    score integer,
    registered_at timestamp(3) without time zone NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: competition_registrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.competition_registrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: competition_registrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.competition_registrations_id_seq OWNED BY public.competition_registrations.id;


--
-- Name: competitions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.competitions (
    id integer NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    start_date timestamp(3) without time zone NOT NULL,
    end_date timestamp(3) without time zone NOT NULL,
    location text NOT NULL,
    registration_fee numeric(10,2) NOT NULL,
    status public."CompetitionStatus" DEFAULT 'UPCOMING'::public."CompetitionStatus" NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: competitions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.competitions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: competitions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.competitions_id_seq OWNED BY public.competitions.id;


--
-- Name: courses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.courses (
    id integer NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    type public."CourseType" NOT NULL,
    price numeric(10,2) NOT NULL,
    duration_hours integer NOT NULL,
    instructor text NOT NULL,
    syllabus text,
    cover_image text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: courses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.courses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: courses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.courses_id_seq OWNED BY public.courses.id;


--
-- Name: enrollments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.enrollments (
    id integer NOT NULL,
    student_id integer NOT NULL,
    course_id integer NOT NULL,
    enrolled_at timestamp(3) without time zone NOT NULL,
    status public."EnrollmentStatus" DEFAULT 'ACTIVE'::public."EnrollmentStatus" NOT NULL,
    progress_percentage integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: enrollments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.enrollments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: enrollments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.enrollments_id_seq OWNED BY public.enrollments.id;


--
-- Name: exam_attempts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exam_attempts (
    id integer NOT NULL,
    student_id integer,
    exam_id integer,
    student_name text NOT NULL,
    started_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    submitted_at timestamp with time zone,
    score integer,
    total_score integer,
    passed boolean,
    question_ids jsonb NOT NULL,
    answers jsonb,
    duration_seconds integer,
    status public."ExamAttemptStatus" DEFAULT 'IN_PROGRESS'::public."ExamAttemptStatus" NOT NULL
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
-- Name: exam_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exam_categories (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: exam_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exam_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exam_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exam_categories_id_seq OWNED BY public.exam_categories.id;


--
-- Name: exam_questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exam_questions (
    id integer NOT NULL,
    question_text text NOT NULL,
    option_a text NOT NULL,
    option_b text NOT NULL,
    option_c text NOT NULL,
    correct_option character(1) NOT NULL,
    category_id integer,
    difficulty public."QuestionDifficulty" DEFAULT 'MEDIUM'::public."QuestionDifficulty" NOT NULL,
    points integer DEFAULT 10 NOT NULL,
    explanation text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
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

CREATE TABLE public.exam_results (
    id integer NOT NULL,
    attempt_id integer NOT NULL,
    question_id integer NOT NULL,
    selected_option text,
    is_correct boolean NOT NULL,
    points_earned integer DEFAULT 0 NOT NULL,
    time_spent integer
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
-- Name: exam_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exam_sessions (
    id integer NOT NULL,
    exam_id integer NOT NULL,
    student_id integer NOT NULL,
    scheduled_at timestamp with time zone NOT NULL,
    started_at timestamp with time zone,
    completed_at timestamp with time zone,
    status public."ExamSessionStatus" DEFAULT 'SCHEDULED'::public."ExamSessionStatus" NOT NULL,
    room text,
    supervisor text,
    notes text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: exam_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exam_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exam_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exam_sessions_id_seq OWNED BY public.exam_sessions.id;


--
-- Name: exam_suspicious_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exam_suspicious_events (
    id integer NOT NULL,
    attempt_id integer NOT NULL,
    student_id integer NOT NULL,
    event_type text NOT NULL,
    payload jsonb,
    occurred_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: exam_suspicious_events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.exam_suspicious_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: exam_suspicious_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.exam_suspicious_events_id_seq OWNED BY public.exam_suspicious_events.id;


--
-- Name: exams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.exams (
    id integer NOT NULL,
    title text NOT NULL,
    description text,
    category_id integer NOT NULL,
    total_questions integer NOT NULL,
    duration_minutes integer NOT NULL,
    passing_score integer NOT NULL,
    max_attempts integer DEFAULT 1 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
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
-- Name: grades; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.grades (
    id integer NOT NULL,
    student_id integer NOT NULL,
    course_id integer NOT NULL,
    exam_name text NOT NULL,
    score integer NOT NULL,
    total_score integer NOT NULL,
    exam_date timestamp(3) without time zone NOT NULL,
    comments text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: grades_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.grades_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: grades_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.grades_id_seq OWNED BY public.grades.id;


--
-- Name: news; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.news (
    id integer NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    cover_image text,
    author text NOT NULL,
    view_count integer DEFAULT 0 NOT NULL,
    is_published boolean DEFAULT false NOT NULL,
    published_at timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: news_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.news_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: news_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.news_id_seq OWNED BY public.news.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    user_id integer NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    type public."NotificationType" NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    read_at timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id integer NOT NULL,
    order_id integer NOT NULL,
    product_id integer,
    course_id integer,
    quantity integer NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    subtotal numeric(10,2) NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    user_id integer NOT NULL,
    order_number text NOT NULL,
    type public."OrderType" NOT NULL,
    total_amount numeric(10,2) NOT NULL,
    status public."OrderStatus" DEFAULT 'PENDING'::public."OrderStatus" NOT NULL,
    shipping_address text,
    contact_phone text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: partner_applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.partner_applications (
    id integer NOT NULL,
    organization_name text NOT NULL,
    contact_name text NOT NULL,
    contact_phone text NOT NULL,
    contact_email text NOT NULL,
    description text NOT NULL,
    status public."PartnerApplicationStatus" DEFAULT 'PENDING'::public."PartnerApplicationStatus" NOT NULL,
    admin_notes text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: partner_applications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.partner_applications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: partner_applications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.partner_applications_id_seq OWNED BY public.partner_applications.id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id integer NOT NULL,
    order_id integer NOT NULL,
    transaction_id text NOT NULL,
    payment_method public."PaymentMethod" NOT NULL,
    amount numeric(10,2) NOT NULL,
    status public."PaymentStatus" DEFAULT 'PENDING'::public."PaymentStatus" NOT NULL,
    paid_at timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name text NOT NULL,
    description text NOT NULL,
    price numeric(10,2) NOT NULL,
    stock integer NOT NULL,
    category text NOT NULL,
    images jsonb NOT NULL,
    specifications jsonb,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: question_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.question_categories (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    parent_id integer,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: question_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.question_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: question_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.question_categories_id_seq OWNED BY public.question_categories.id;


--
-- Name: schedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schedules (
    id integer NOT NULL,
    course_id integer NOT NULL,
    start_time timestamp(3) without time zone NOT NULL,
    end_time timestamp(3) without time zone NOT NULL,
    location text NOT NULL,
    instructor text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: schedules_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.schedules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: schedules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.schedules_id_seq OWNED BY public.schedules.id;


--
-- Name: science_contents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.science_contents (
    id integer NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    category public."ScienceCategory" NOT NULL,
    cover_image text,
    view_count integer DEFAULT 0 NOT NULL,
    is_published boolean DEFAULT false NOT NULL,
    published_at timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: science_contents_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.science_contents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: science_contents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.science_contents_id_seq OWNED BY public.science_contents.id;


--
-- Name: star_pilot_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.star_pilot_profiles (
    id integer NOT NULL,
    student_id integer NOT NULL,
    gender public."Gender" NOT NULL,
    enrollment_date timestamp(3) without time zone NOT NULL,
    current_school text NOT NULL,
    grade_level text,
    class_name text,
    guardian_name text NOT NULL,
    guardian_relation text NOT NULL,
    guardian_employer text,
    guardian_job_title text,
    guardian_status public."GuardianEmploymentStatus",
    guardian_phone text NOT NULL,
    guardian_wechat text,
    guardian_email text,
    training_courses jsonb NOT NULL,
    certificates jsonb,
    flight_hours numeric(6,1) DEFAULT 0 NOT NULL,
    honors jsonb,
    status public."PilotTrainingStatus" DEFAULT 'ACTIVE'::public."PilotTrainingStatus" NOT NULL,
    avatar_url text,
    notes text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


--
-- Name: star_pilot_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.star_pilot_profiles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: star_pilot_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.star_pilot_profiles_id_seq OWNED BY public.star_pilot_profiles.id;


--
-- Name: students; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.students (
    id integer NOT NULL,
    parent_id integer,
    name text NOT NULL,
    birth_date timestamp(3) without time zone NOT NULL,
    school text,
    grade_level integer,
    photo_url text,
    home_address text,
    guardian_name text,
    guardian_employer text,
    guardian_job_title text,
    guardian_phone text,
    id_number text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    student_no text,
    password_hash text,
    is_public_photo boolean DEFAULT false NOT NULL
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
-- Name: support_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.support_messages (
    id integer NOT NULL,
    user_id integer NOT NULL,
    message text NOT NULL,
    is_from_user boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: support_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.support_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: support_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.support_messages_id_seq OWNED BY public.support_messages.id;


--
-- Name: training_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.training_records (
    id integer NOT NULL,
    student_id integer NOT NULL,
    course_id integer NOT NULL,
    training_date timestamp(3) without time zone NOT NULL,
    content text NOT NULL,
    feedback text,
    score integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: training_records_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.training_records_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: training_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.training_records_id_seq OWNED BY public.training_records.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    phone text NOT NULL,
    email text,
    password_hash text NOT NULL,
    name text NOT NULL,
    role public."UserRole" DEFAULT 'PARENT'::public."UserRole" NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    is_active boolean DEFAULT true NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: wrong_questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wrong_questions (
    id integer NOT NULL,
    student_id integer NOT NULL,
    question_id integer NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    removed_at timestamp with time zone,
    consecutive_correct_count integer DEFAULT 0 NOT NULL
);


--
-- Name: wrong_questions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wrong_questions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wrong_questions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wrong_questions_id_seq OWNED BY public.wrong_questions.id;


--
-- Name: activities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activities ALTER COLUMN id SET DEFAULT nextval('public.activities_id_seq'::regclass);


--
-- Name: activity_registrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_registrations ALTER COLUMN id SET DEFAULT nextval('public.activity_registrations_id_seq'::regclass);


--
-- Name: attendances id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendances ALTER COLUMN id SET DEFAULT nextval('public.attendances_id_seq'::regclass);


--
-- Name: badges id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.badges ALTER COLUMN id SET DEFAULT nextval('public.badges_id_seq'::regclass);


--
-- Name: cart_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items ALTER COLUMN id SET DEFAULT nextval('public.cart_items_id_seq'::regclass);


--
-- Name: certificates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates ALTER COLUMN id SET DEFAULT nextval('public.certificates_id_seq'::regclass);


--
-- Name: challenge_progress id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenge_progress ALTER COLUMN id SET DEFAULT nextval('public.challenge_progress_id_seq'::regclass);


--
-- Name: challenges id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenges ALTER COLUMN id SET DEFAULT nextval('public.challenges_id_seq'::regclass);


--
-- Name: competition_registrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.competition_registrations ALTER COLUMN id SET DEFAULT nextval('public.competition_registrations_id_seq'::regclass);


--
-- Name: competitions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.competitions ALTER COLUMN id SET DEFAULT nextval('public.competitions_id_seq'::regclass);


--
-- Name: courses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courses ALTER COLUMN id SET DEFAULT nextval('public.courses_id_seq'::regclass);


--
-- Name: enrollments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.enrollments ALTER COLUMN id SET DEFAULT nextval('public.enrollments_id_seq'::regclass);


--
-- Name: exam_attempts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_attempts ALTER COLUMN id SET DEFAULT nextval('public.exam_attempts_id_seq'::regclass);


--
-- Name: exam_categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_categories ALTER COLUMN id SET DEFAULT nextval('public.exam_categories_id_seq'::regclass);


--
-- Name: exam_questions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_questions ALTER COLUMN id SET DEFAULT nextval('public.exam_questions_id_seq'::regclass);


--
-- Name: exam_results id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_results ALTER COLUMN id SET DEFAULT nextval('public.exam_results_id_seq'::regclass);


--
-- Name: exam_sessions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_sessions ALTER COLUMN id SET DEFAULT nextval('public.exam_sessions_id_seq'::regclass);


--
-- Name: exam_suspicious_events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_suspicious_events ALTER COLUMN id SET DEFAULT nextval('public.exam_suspicious_events_id_seq'::regclass);


--
-- Name: exams id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams ALTER COLUMN id SET DEFAULT nextval('public.exams_id_seq'::regclass);


--
-- Name: grades id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grades ALTER COLUMN id SET DEFAULT nextval('public.grades_id_seq'::regclass);


--
-- Name: news id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.news ALTER COLUMN id SET DEFAULT nextval('public.news_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: partner_applications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partner_applications ALTER COLUMN id SET DEFAULT nextval('public.partner_applications_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: question_categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_categories ALTER COLUMN id SET DEFAULT nextval('public.question_categories_id_seq'::regclass);


--
-- Name: schedules id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schedules ALTER COLUMN id SET DEFAULT nextval('public.schedules_id_seq'::regclass);


--
-- Name: science_contents id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.science_contents ALTER COLUMN id SET DEFAULT nextval('public.science_contents_id_seq'::regclass);


--
-- Name: star_pilot_profiles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.star_pilot_profiles ALTER COLUMN id SET DEFAULT nextval('public.star_pilot_profiles_id_seq'::regclass);


--
-- Name: students id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students ALTER COLUMN id SET DEFAULT nextval('public.students_id_seq'::regclass);


--
-- Name: support_messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.support_messages ALTER COLUMN id SET DEFAULT nextval('public.support_messages_id_seq'::regclass);


--
-- Name: training_records id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_records ALTER COLUMN id SET DEFAULT nextval('public.training_records_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: wrong_questions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wrong_questions ALTER COLUMN id SET DEFAULT nextval('public.wrong_questions_id_seq'::regclass);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
e78b7a3b-436d-4532-906b-8cbbd5f8e4ec	bbef32cc3e820a1476a0afdef9c095b62571adca67fbd97474c1f0152763dc7d	2026-07-23 10:50:12.85882+00	20260723_exam_student		\N	2026-07-23 10:50:12.85882+00	0
e8c4032f-2486-4ff5-b07a-8364267ba59a	4ba1f7cf0edba7a005cf40e7010580e8b623030002e6169309e2cca33380530c	2026-07-23 10:50:13.334801+00	20260723_wrong_question_streak	\N	\N	2026-07-23 10:50:13.331222+00	1
\.


--
-- Data for Name: activities; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.activities (id, title, description, start_time, end_time, location, max_participants, current_participants, fee, status, created_at, updated_at) FROM stdin;
1	航天主题开放日	亲子航天体验活动	2026-01-24 02:35:49.814	2026-01-24 02:35:49.814	上海	100	0	99.00	UPCOMING	2026-01-24 02:35:49.815	2026-01-24 02:35:49.815
\.


--
-- Data for Name: activity_registrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.activity_registrations (id, activity_id, user_id, status, registered_at, created_at) FROM stdin;
\.


--
-- Data for Name: attendances; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.attendances (id, student_id, schedule_id, attendance_date, status, notes, created_at) FROM stdin;
\.


--
-- Data for Name: badges; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.badges (id, student_id, badge_name, description, icon_url, earned_date, created_at) FROM stdin;
\.


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cart_items (id, user_id, product_id, quantity, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: certificates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.certificates (id, student_id, certificate_number, title, description, image_url, issued_date, created_at) FROM stdin;
\.


--
-- Data for Name: challenge_progress; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.challenge_progress (id, student_id, challenge_id, score, is_completed, completed_at, created_at) FROM stdin;
\.


--
-- Data for Name: challenges; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.challenges (id, title, description, difficulty, order_index, questions, passing_score, created_at, updated_at) FROM stdin;
1	航天基础问答	基础航空航天知识测试	EASY	1	[{"a": "液氧煤油", "q": "火箭燃料是什么?"}]	60	2026-01-24 02:35:49.813	2026-01-24 02:35:49.813
\.


--
-- Data for Name: competition_registrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.competition_registrations (id, competition_id, student_id, user_id, status, rank, score, registered_at, created_at) FROM stdin;
\.


--
-- Data for Name: competitions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.competitions (id, title, description, start_date, end_date, location, registration_fee, status, created_at, updated_at) FROM stdin;
1	全国青少年航空模型赛	展示航空模型技能	2026-01-24 02:35:49.813	2026-01-24 02:35:49.813	北京	199.00	UPCOMING	2026-01-24 02:35:49.814	2026-01-24 02:35:49.814
\.


--
-- Data for Name: courses; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.courses (id, title, description, type, price, duration_hours, instructor, syllabus, cover_image, is_active, created_at, updated_at) FROM stdin;
1	航天启蒙课程	适合入门的航空航天基础课程	ONLINE	1999.00	24	李老师	\N	\N	t	2026-01-24 02:35:49.806	2026-01-24 02:35:49.806
2	无人机实训营	线下实操无人机课程	OFFLINE	4999.00	40	王教练	\N	\N	t	2026-01-24 02:35:49.806	2026-01-24 02:35:49.806
\.


--
-- Data for Name: enrollments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.enrollments (id, student_id, course_id, enrolled_at, status, progress_percentage, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: exam_attempts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.exam_attempts (id, student_id, exam_id, student_name, started_at, submitted_at, score, total_score, passed, question_ids, answers, duration_seconds, status) FROM stdin;
30	72	1	郁承飏	2026-07-26 07:25:37.325+00	2026-07-26 07:26:49.894+00	90	100	t	[47, 84, 38, 165, 21, 159, 162, 87, 108, 116]	{"21": "A", "38": "A", "47": "B", "84": "C", "87": "B", "108": "B", "116": "A", "159": "B", "162": "B", "165": "B"}	72	COMPLETED
25	\N	\N	ycy	2026-07-26 05:32:56.596+00	2026-07-26 05:33:48.77+00	80	100	t	[66, 140, 16, 50, 30, 72, 8, 75, 88, 111]	{"8": "C", "16": "A", "30": "C", "50": "B", "66": "B", "72": "A", "75": "B", "88": "A", "111": "A", "140": "C"}	52	COMPLETED
26	43	\N	任家熠	2026-07-26 06:56:03.678+00	2026-07-26 06:57:08.938+00	80	100	t	[10, 56, 87, 108, 75, 21, 31, 119, 162, 145]	{"10": "A", "21": "A", "31": "C", "56": "A", "75": "B", "87": "B", "108": "B", "119": "A", "145": "A", "162": "A"}	65	COMPLETED
23	14	1	测试	2026-07-26 05:10:45.088+00	2026-07-26 05:11:00.542+00	40	100	f	[72, 14, 40, 137, 23, 123, 115, 163, 71, 30]	{"14": "B", "23": "C", "30": "C", "40": "C", "71": "B", "72": "C", "115": "B", "123": "C", "137": "B", "163": "B"}	15	COMPLETED
24	14	1	测试	2026-07-26 05:21:27.887+00	2026-07-26 05:51:24.995+00	0	100	f	[47, 138, 60, 139, 94, 121, 106, 115, 64, 137]	{}	1797	COMPLETED
39	68	4	周翰明	2026-07-26 08:38:05.157+00	2026-07-26 08:38:54.324+00	80	100	t	[47, 7, 163, 56, 60, 40, 29, 61, 91, 133]	{"7": "B", "29": "B", "40": "A", "47": "B", "56": "A", "60": "B", "61": "A", "91": "B", "133": "A", "163": "B"}	49	COMPLETED
27	43	1	任家熠	2026-07-26 06:57:17.222+00	2026-07-26 06:58:30.801+00	60	100	f	[131, 61, 140, 168, 4, 133, 104, 96, 40, 151]	{"4": "C", "40": "A", "61": "B", "96": "A", "104": "A", "131": "B", "133": "B", "140": "B", "151": "A", "168": "B"}	73	COMPLETED
28	43	1	任家熠	2026-07-26 06:58:38.198+00	\N	\N	\N	\N	[155, 51, 3, 56, 46, 116, 74, 28, 119, 68]	\N	\N	IN_PROGRESS
29	72	1	郁承飏	2026-07-26 07:22:43.84+00	2026-07-26 07:23:55.72+00	90	100	t	[23, 42, 84, 19, 81, 20, 10, 131, 110, 76]	{"10": "A", "19": "B", "20": "B", "23": "A", "42": "B", "76": "A", "81": "C", "84": "C", "110": "B", "131": "B"}	71	COMPLETED
31	46	1	周思源	2026-07-26 08:31:44.404+00	2026-07-26 08:33:40.168+00	80	100	t	[158, 109, 52, 95, 45, 120, 67, 141, 65, 92]	{"45": "B", "52": "B", "65": "A", "67": "A", "92": "B", "95": "A", "109": "B", "120": "B", "141": "A", "158": "C"}	115	COMPLETED
32	68	1	周翰明	2026-07-26 08:32:30.281+00	2026-07-26 08:34:48.832+00	90	100	t	[23, 90, 137, 134, 128, 48, 143, 164, 85, 31]	{"23": "A", "31": "C", "48": "B", "85": "C", "90": "B", "128": "B", "134": "B", "137": "A", "143": "A", "164": "B"}	138	COMPLETED
33	55	1	李梓豪	2026-07-26 08:33:45.332+00	2026-07-26 08:34:56.45+00	70	100	f	[45, 42, 58, 31, 130, 141, 158, 112, 17, 166]	{"17": "A", "31": "C", "42": "A", "45": "B", "58": "C", "112": "B", "130": "C", "141": "B", "158": "C", "166": "A"}	71	COMPLETED
35	55	1	李梓豪	2026-07-26 08:35:17.633+00	\N	\N	\N	\N	[155, 131, 144, 153, 36, 162, 39, 148, 41, 163]	\N	\N	IN_PROGRESS
36	\N	4	蔡佳睿	2026-07-26 08:35:46.182+00	2026-07-26 08:37:05.932+00	60	100	f	[99, 34, 89, 103, 116, 65, 40, 155, 20, 32]	{"20": "B", "32": "A", "34": "B", "40": "A", "65": "A", "89": "B", "99": "B", "103": "A", "116": "A", "155": "A"}	79	COMPLETED
34	46	1	周思源	2026-07-26 08:34:26.023+00	2026-07-26 08:37:15.08+00	80	100	t	[52, 11, 113, 78, 1, 160, 145, 30, 72, 93]	{"1": "C", "11": "C", "30": "B", "52": "B", "72": "A", "78": "C", "93": "B", "113": "A", "145": "B", "160": "C"}	169	COMPLETED
37	\N	4	王智宇	2026-07-26 08:35:52.13+00	2026-07-26 08:37:25.952+00	100	100	t	[7, 22, 171, 59, 97, 166, 127, 169, 172, 150]	{"7": "B", "22": "C", "59": "A", "97": "A", "127": "B", "150": "B", "166": "B", "169": "B", "171": "C", "172": "B"}	93	COMPLETED
38	68	1	周翰明	2026-07-26 08:35:56.127+00	2026-07-26 08:37:27.521+00	70	100	f	[152, 12, 51, 130, 95, 157, 128, 138, 116, 76]	{"12": "C", "51": "A", "76": "C", "95": "C", "116": "A", "128": "B", "130": "C", "138": "A", "152": "C", "157": "A"}	91	COMPLETED
41	46	1	周思源	2026-07-26 08:38:11.596+00	2026-07-26 08:40:48.447+00	90	100	t	[147, 43, 73, 148, 109, 25, 61, 105, 39, 138]	{"25": "B", "39": "B", "43": "C", "61": "B", "73": "C", "105": "B", "109": "B", "138": "C", "147": "B", "148": "B"}	156	COMPLETED
42	68	1	周翰明	2026-07-26 08:39:32.39+00	2026-07-26 08:41:33.805+00	90	100	t	[125, 22, 56, 117, 10, 109, 129, 136, 108, 140]	{"10": "A", "22": "C", "56": "A", "108": "B", "109": "B", "117": "A", "125": "A", "129": "B", "136": "A", "140": "C"}	121	COMPLETED
43	\N	4	曹知远	2026-07-26 08:40:11.085+00	2026-07-26 08:41:47.972+00	80	100	t	[77, 147, 111, 158, 163, 1, 26, 115, 93, 85]	{"1": "C", "26": "A", "77": "B", "85": "C", "93": "C", "111": "B", "115": "B", "147": "C", "158": "C", "163": "B"}	96	COMPLETED
40	\N	4	蔡佳睿	2026-07-26 08:38:08.225+00	2026-07-26 08:41:50.978+00	100	100	t	[156, 114, 142, 4, 132, 46, 137, 25, 31, 107]	{"4": "C", "25": "B", "31": "C", "46": "B", "107": "C", "114": "B", "132": "A", "137": "A", "142": "C", "156": "A"}	222	COMPLETED
44	\N	4	蔡佳 睿	2026-07-26 08:43:00.299+00	2026-07-26 08:45:07.253+00	100	100	t	[8, 55, 6, 26, 170, 32, 60, 33, 25, 58]	{"6": "C", "8": "C", "25": "B", "26": "A", "32": "A", "33": "B", "55": "C", "58": "C", "60": "B", "170": "C"}	126	COMPLETED
47	\N	4	曹知远	2026-07-26 08:45:52.429+00	2026-07-26 08:48:05.87+00	80	100	t	[91, 114, 74, 142, 90, 132, 1, 100, 126, 13]	{"1": "C", "13": "B", "74": "A", "90": "B", "91": "C", "100": "C", "114": "B", "126": "B", "132": "A", "142": "A"}	133	COMPLETED
45	\N	4	蔡佳睿	2026-07-26 08:45:25.523+00	2026-07-26 08:50:45.189+00	70	100	f	[168, 114, 142, 48, 59, 138, 30, 151, 100, 139]	{"30": "B", "48": "A", "59": "A", "100": "A", "114": "B", "138": "C", "139": "A", "142": "C", "151": "A", "168": "B"}	319	COMPLETED
46	71	1	郁承玥	2026-07-26 08:45:50.207+00	2026-07-26 08:48:50.126+00	80	100	t	[24, 71, 68, 153, 100, 73, 167, 64, 82, 117]	{"24": "A", "64": "C", "68": "B", "71": "B", "73": "C", "82": "C", "100": "B", "117": "A", "153": "B", "167": "B"}	179	COMPLETED
48	\N	4	曹知远	2026-07-26 08:49:03.52+00	2026-07-26 08:50:50.899+00	80	100	t	[141, 129, 90, 62, 111, 167, 56, 171, 43, 45]	{"43": "C", "45": "A", "56": "A", "62": "B", "90": "B", "111": "B", "129": "B", "141": "B", "167": "B", "171": "C"}	107	COMPLETED
49	\N	4	蔡佳睿	2026-07-26 08:51:20.571+00	\N	\N	\N	\N	[133, 142, 94, 18, 72, 100, 63, 82, 1, 140]	\N	\N	IN_PROGRESS
52	\N	4	曹知远	2026-07-26 08:53:51.483+00	2026-07-26 08:54:41.405+00	70	100	f	[131, 73, 135, 46, 48, 60, 81, 63, 121, 74]	{"46": "B", "48": "B", "60": "B", "63": "B", "73": "C", "74": "A", "81": "A", "121": "B", "131": "B", "135": "C"}	49	COMPLETED
50	\N	4	王智宇	2026-07-26 08:53:28.935+00	2026-07-26 08:54:43.882+00	100	100	t	[83, 32, 106, 81, 43, 23, 19, 41, 15, 6]	{"6": "C", "15": "A", "19": "B", "23": "A", "32": "A", "41": "B", "43": "C", "81": "C", "83": "C", "106": "A"}	74	COMPLETED
53	\N	4	曹知远	2026-07-26 08:55:37.217+00	2026-07-26 08:56:32.068+00	90	100	t	[126, 125, 67, 54, 72, 49, 93, 53, 68, 115]	{"49": "A", "53": "A", "54": "A", "67": "A", "68": "B", "72": "A", "93": "B", "115": "B", "125": "A", "126": "B"}	54	COMPLETED
51	\N	4	蔡佳睿	2026-07-26 08:53:31.651+00	2026-07-26 08:56:56.194+00	100	100	t	[88, 116, 69, 20, 38, 122, 96, 79, 101, 46]	{"20": "B", "38": "A", "46": "B", "69": "A", "79": "B", "88": "A", "96": "C", "101": "B", "116": "C", "122": "B"}	204	COMPLETED
54	\N	4	jhhyub	2026-07-26 08:57:38.922+00	2026-07-26 08:59:53.294+00	100	100	t	[29, 77, 96, 26, 72, 57, 60, 58, 110, 165]	{"26": "A", "29": "B", "57": "C", "58": "C", "60": "B", "72": "A", "77": "B", "96": "C", "110": "B", "165": "B"}	134	COMPLETED
55	71	1	郁承玥	2026-07-26 08:58:36.339+00	2026-07-26 09:00:12.762+00	80	100	t	[28, 78, 51, 153, 34, 85, 136, 111, 59, 5]	{"5": "B", "28": "A", "34": "B", "51": "A", "59": "A", "78": "C", "85": "C", "111": "A", "136": "C", "153": "A"}	96	COMPLETED
56	72	1	郁承飏	2026-07-26 09:00:10.642+00	2026-07-26 09:01:24.887+00	70	100	f	[4, 127, 104, 153, 171, 139, 86, 26, 90, 155]	{"4": "C", "26": "A", "86": "C", "90": "B", "104": "C", "127": "B", "139": "B", "153": "A", "155": "A", "171": "A"}	74	COMPLETED
57	\N	4	abcdefg	2026-07-26 09:00:18.799+00	2026-07-26 09:01:42.212+00	60	100	f	[161, 102, 85, 140, 108, 61, 55, 31, 139, 116]	{"31": "C", "55": "B", "61": "A", "85": "C", "102": "B", "108": "B", "116": "C", "139": "A", "140": "B", "161": "A"}	83	COMPLETED
58	72	4	郁承飏	2026-07-26 09:01:59.013+00	2026-07-26 09:02:46.657+00	90	100	t	[120, 93, 6, 140, 52, 9, 172, 31, 40, 146]	{"6": "C", "9": "A", "31": "C", "40": "A", "52": "B", "93": "A", "120": "B", "140": "C", "146": "B", "172": "B"}	47	COMPLETED
59	\N	4	sdfd	2026-07-26 09:02:42.242+00	2026-07-26 09:04:04.116+00	90	100	t	[97, 136, 42, 121, 132, 127, 53, 112, 63, 13]	{"13": "B", "42": "B", "53": "A", "63": "A", "97": "A", "112": "B", "121": "B", "127": "B", "132": "A", "136": "B"}	81	COMPLETED
60	\N	4	kgj	2026-07-26 09:04:38.368+00	2026-07-26 09:05:36.784+00	90	100	t	[146, 6, 52, 157, 156, 105, 79, 50, 22, 128]	{"6": "C", "22": "C", "50": "B", "52": "B", "79": "B", "105": "C", "128": "B", "146": "B", "156": "A", "157": "C"}	58	COMPLETED
\.


--
-- Data for Name: exam_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.exam_categories (id, name, description, is_active, created_at, updated_at) FROM stdin;
1	理论考试	航空理论知识考试	t	2026-07-23 06:47:48.15171+00	2026-07-23 06:47:48.15171+00
2	实践考试	飞行实践技能考试	t	2026-07-23 06:47:48.15171+00	2026-07-23 06:47:48.15171+00
3	安全考试	航空安全知识考试	t	2026-07-23 06:47:48.15171+00	2026-07-23 06:47:48.15171+00
4	ASFC 理论考试	ASFC 模拟飞行理论考试	t	2026-07-23 06:47:59.253197+00	2026-07-23 06:47:59.253197+00
5	ASFC	ASFC 飞行学员理论考核	t	2026-07-23 22:31:07.42+00	2026-07-23 22:31:07.42+00
\.


--
-- Data for Name: exam_questions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.exam_questions (id, question_text, option_a, option_b, option_c, correct_option, category_id, difficulty, points, explanation, is_active, created_at, updated_at) FROM stdin;
30	第一架有动力有人驾驶的飞机是哪一年试飞成功的：	1914年	1903年	1900年	B	30	MEDIUM	10	1900年	t	2026-07-23 06:51:27.269+00	2026-07-23 06:51:27.269+00
31	模拟飞行特技竞速项目中"氮气加速"通常是指向发动机燃烧室注入（）？	氧气	氮气	氮氧化合物	C	30	MEDIUM	10	氮氧化合物	t	2026-07-23 06:51:27.27+00	2026-07-23 06:51:27.27+00
32	塞斯纳172型飞机属于（）？	上单翼飞机	下单翼飞机	旋翼飞机	A	30	MEDIUM	10	旋翼飞机 答案解析：塞斯纳 172 型飞机属于单发四座活塞式轻型通用飞机，以下是对其的具体介绍： 飞机特点 结构设计：采用全金属上单翼结构，机身造型简洁，采用金属材质，不仅保证了结构强度，还具备良好的抗腐蚀性。机翼线条流畅，展弦比适中，为飞机提供了良好的升力和稳定性。其起落架为前三点式，使得飞机在起降过程中更加平稳，易于操控1。 动力系统：配备一台功率适中的活塞发动机，通常为莱康明 O-320 或 O-360 系列，动力充沛，可靠性高，能够为飞机提供稳定的飞行性能。 飞行性能：巡航速度可达 228 千米 / 小时左右，航程大约为 1160 千米，实用升限可达 4115 米，这样的性能足以满足大多数轻型飞行任务的需求。 驾驶体验：驾驶舱宽敞舒适，视野开阔，飞行员可以轻松观察到周围的飞行环境。操控系统设计精妙，操纵杆和方向舵的响应灵敏且精准，飞行员可以轻松地完成各种飞行操作，无论是起飞、降落还是空中机动，都能得心应手。	t	2026-07-23 06:51:27.27+00	2026-07-23 06:51:27.27+00
33	以下不属于航空器的是：（ ）？	飞机	航空母舰	热气球	B	30	MEDIUM	10	热气球	t	2026-07-23 06:51:27.271+00	2026-07-23 06:51:27.271+00
35	( )年，冯如发明的飞机完成试飞成功，被称为"中国航空之父"。	1907年	1908年	1909年	C	30	MEDIUM	10	1909年	t	2026-07-23 06:51:27.272+00	2026-07-23 06:51:27.272+00
38	建国初期的朝鲜战争中，中国人民空军使用的战斗机主战机型是？	米格-15	米格-17	苏-27	A	30	MEDIUM	10	苏-27 答案解析：建国初期的朝鲜战争中，中国人民空军使用的战斗机主战机型是米格-15 及其改进型。 米格-15 是苏联于 1947 年开始研制，1948 年开始装备苏联部队，1950 年 11 月开始装备中国空军的高亚音速喷气战斗机。 其最大飞行速度为 0.88马赫，动力装置为一台克里莫夫 rd-45 型喷气发动机，最大推力 2722 千克。米格-15 的最大飞行高度 为 1.55 万米，爬升速度是 50 米/秒，飞行时间为 3 小时。武器系统是一门 37 毫米（н-37 型）机炮和两门 23 毫米（нс-23к м 型）机炮，携弹 200 发。 在朝鲜战争中，苏联通过出售和赠送的方式向中国提供了大约 1000 架米格-15 以及改进型战机。中国人民志愿军空军驾驶着米 格-15 战斗机与美国空军展开了激烈战斗，取得了击落敌机 330 架、击伤 95 架的优秀战绩，打破了美国空军"不可战胜的神话"。 中国自主仿制的米格-15 被命名为歼-2。后来根据苏联专家的建议，改为仿制性能更好的米格-17F（歼-5）。随着歼-5、歼-6、歼 -7 等先进战斗机的装备，歼-2（米格-15）逐渐退役。	t	2026-07-23 06:51:27.273+00	2026-07-23 06:51:27.273+00
39	"超音速战机"是指（ ）?	指飞行声音大的战斗机	指飞行速度超过声音传播速度的战斗机	指飞行速度超过光速的战斗机	B	30	MEDIUM	10	指飞行速度超过光速的战斗机	t	2026-07-23 06:51:27.274+00	2026-07-23 06:51:27.274+00
40	直升机穿越障碍中使用的ka50机型没有（ ）？	尾桨	双旋翼	夜视装备	A	30	MEDIUM	10	夜视装备	t	2026-07-23 06:51:27.274+00	2026-07-23 06:51:27.274+00
41	美国研制的两款隐形战机是（ ）型号?	J-10、J-31	F-22、F-35	T-50、SU-30	B	30	MEDIUM	10	T-50、SU-30	t	2026-07-23 06:51:27.275+00	2026-07-23 06:51:27.275+00
42	EXTRA 300S 属于（）式起落架飞机?	前三点	后三点	可伸缩 2. 飞机的结构，飞机的基本操纵方法	B	30	MEDIUM	10	可伸缩 2. 飞机的结构，飞机的基本操纵方法	t	2026-07-23 06:51:27.275+00	2026-07-23 06:51:27.275+00
43	高速飞行性能好的机翼是（ ）？	梯形翼	椭圆翼	后掠翼	C	31	MEDIUM	10	后掠翼 答案解析：高速飞行性能好的机翼通常具备\\\\低阻力、高临界马赫数\\\\等特点，以适应高速气流环境。这类机翼的典型设计包括\\\\后掠翼、三角翼、变后掠翼\\\\以及\\\\超临界翼型\\\\等，具体如下： \\### 一、后掠翼（Swept Wing） - \\\\设计特点\\\\：机翼前缘向后倾斜（后掠角通常在30°-60°），从侧面看呈"斜切"状。 - \\\\高速优势\\\\： 当飞机高速飞行时，气流相对于机翼的速度可分解为垂直于前缘的"法向速度"和沿前缘的"切向速度"。后掠翼通过降低法向速度分量，延迟\\\\激波\\\\的产生（激波会导致阻力急剧增加），从而提高飞机的\\\\临界马赫数\\\\（机翼表面首次出现音速气流的飞行马赫数），减少高速时的波阻。 - \\\\典型应用\\\\：大多数亚音速喷气客机（如波音737、空客A320）和部分超音速飞机（如F-16战斗机）采用后掠翼，兼顾亚音速巡航效率和跨音速性能。 \\### 二、三角翼（Delta Wing） - \\\\设计特点\\\\：机翼呈三角形，前缘后掠角大（通常60°以上），展弦比小（机翼展长与平均弦长的比值低）。 - \\\\高速优势\\\\： - 大后掠角大幅延迟激波产生，适合超音速飞行； - 小展弦比减少诱导阻力（高速时诱导阻力占比低，主要阻力为波阻）； - 机翼结构强度高，能承受超音速飞行的气动载荷。 - \\\\局限性\\\\：低速时升力效率低（起降性能较差），需配合增升装置（如前缘襟翼）。 - \\\\典型应用\\\\：超音速战斗机（如幻影2000）、航天飞机（如美国航天飞机轨道器）。 \\### 三、变后掠翼（Variable-Sweep Wing） - \\\\设计特点\\\\：机翼可通过机械结构改变后掠角（如从平直翼状态调整为大后掠角）。 - \\\\高速优势\\\\： - 低速飞行时（如起降、巡航），机翼后掠角小（接近平直翼），展弦比大，升力效率高，阻力小； - 高速飞行时（如超音速突防），机翼后掠角增大，减少波阻，适应高速气流。 - \\\\局限性\\\\：结构复杂、重量大，维护成本高。 - \\\\典型应用\\\\：F-14"雄猫"战斗机、B-1B轰炸机。 \\### 四、超临界翼型（Supercritical Airfoil） - \\\\设计特点\\\\：与传统翼型相比，上表面平坦、前缘钝圆、后缘下弯，整体更"厚"。 - \\\\高速优势\\\\： 能在更高的马赫数下（接近音速或跨音速）推迟激波产生，即使出现激波，其强度也更弱，从而显著降低波阻，同时保持较高的升力效率。 - \\\\典型应用\\\\：现代亚音速客机（如波音777、空客A350）和部分高亚音速军机，兼顾高速巡航经济性和舒适性。 \\### 总结 高速飞行性能优异的机翼设计核心是\\\\减少波阻、延迟激波\\\\，不同类型的机翼适用于不同的速度范围： - 跨音速至低超音速（马赫数0.8-2.0）：后掠翼、超临界翼型为主； - 超音速（马赫数2.0以上）：三角翼、大后掠翼更具优势； - 需兼顾高低速性能：变后掠翼是折中选择（但因结构复杂逐渐被淘汰）。 这些设计均通过气动外形优化，使机翼在高速气流中保持稳定的升力和较低的阻力，是高速飞行器的关键特征。	t	2026-07-23 06:51:27.276+00	2026-07-23 06:51:27.276+00
44	飞机坡度增加失速速度( )？	减小	增加	不变.	B	31	MEDIUM	10	不变. 答案解析：飞机坡度增加时，失速速度会增大，这一现象与飞机的升力平衡和载荷变化密切相关。以下从原理、影响因素和实际意义三方面详细说明： 一、核心原理：升力需要平衡的载荷增加 飞机的失速速度（临界迎角对应的最小飞行速度）取决于维持飞行所需的升力大小。升力公式为： 升力 = 0.5 × 空气密度 × 速度 ² × 机翼面积 × 升力系数 当升力系数达到最大值（对应临界迎角）时，此时的速度即为失速速度。 平飞时，升力仅需平衡飞机的重力（G），此时升力 L = G。 当飞机带坡度（如转弯）时，升力会被分解为两个分力： 垂直分力（L⊥）：平衡重力（L⊥ = G）； 水平分力（L∥）：提供转弯所需的向心力。 因此，总升力 L = G /cosθ（θ 为坡度角）。坡度越大，cosθ 值越小，所需的总升力就越大。 二、坡度与失速速度的定量关系 由于升力需随坡度增大而增加，而升力与速度的平方成正比（在其他条件不变时），因此失速速度会随坡度增大而升高。具体关系为： 带坡度时的失速速度 = 平飞失速速度 × √(1 /cosθ) 举例： 平飞失速速度为 100 节； 30° 坡度时，cos30°≈0.866，失速速度≈100×√(1/0.866)≈107 节（增加 7%）； 60° 坡度时，cos60°=0.5，失速速度≈100×√2≈141 节（增加 41%）； 90° 坡度时（理论垂直盘旋），cos90°=0，失速速度趋于无穷大（实际中不可能实现，此时升力无法平衡重力）。 三、实际飞行中的意义 转弯操作的安全提示： 坡度越大，失速速度越高，意味着飞机在转弯时需要保持更高的最低速度，否则易因迎角超过临界值而失速。例如，急转弯时若飞行员未及时增加推力维持速度，可能导致 "坡度失速"。 失速风险的叠加： 若飞机同时处于大坡度、低速、大迎角状态（如低空转弯时），失速风险会急剧增加，甚至可能引发螺旋失速，需通过减小坡度、增加速度、减小迎角等操作恢复。 飞行规范要求： 飞行员在训练中需掌握不同坡度下的失速特性，例如在标准转弯（30° 坡度）时需预留足够的速度余量，避免接近失速边界。 总结 飞机坡度增加会导致所需升力增大，进而使失速速度升高。这一规律是空气动力学中升力平衡的直接结果，也是飞行员操作转弯、规避失速风险的核心知识点。坡度越大，失速速度越高，飞行中需通过速度控制和坡度调整来确保安全。	t	2026-07-23 06:51:27.277+00	2026-07-23 06:51:27.277+00
45	飞机以60度坡度水平协调转弯时 人承受( )g过载	3	2	1	B	31	MEDIUM	10	1 答案解析：飞机以 60 度坡度进行水平协调转弯时，人承受的过载为2g。 原理说明： 水平协调转弯中，过载（g 值）是飞机升力与重力的比值，计算公式为： 过载 = 1 /cosθ（θ 为坡度角） 当坡度 θ=60° 时，cos60°=0.5，因此： 过载 = 1 / 0.5 = 2g 此时，人体会感受到相当于自身重量 2 倍的力（例如体重 60kg 的人，会感受到 120kg 的压力），这一数值是飞行中常见的过载范围（战斗机机动时过载可达 9g，而民航机通常限制在 2.5g 以内）。	t	2026-07-23 06:51:27.278+00	2026-07-23 06:51:27.278+00
46	（ ）度坡度的水平协调转弯可以产生2g的过载。	70	60	80	B	31	MEDIUM	10	80	t	2026-07-23 06:51:27.278+00	2026-07-23 06:51:27.278+00
47	ASFC官方全国性模拟飞行锦标赛航母着舰时，飞机机轮接触甲板的一刹那应当把油门（	收光	推满	保持原位不动	B	31	MEDIUM	10	保持原位不动	t	2026-07-23 06:51:27.279+00	2026-07-23 06:51:27.279+00
56	飞机中的"黑匣子"全称是（ ）?	飞行数据记录仪	舱音记录仪	低空通话记录仪	A	31	MEDIUM	10	低空通话记录仪	t	2026-07-23 06:51:27.284+00	2026-07-23 06:51:27.284+00
1	ASFC代表（ ）?	中国国际航空航天博览会	中国航空运输协会	中国航空运动协会	C	30	MEDIUM	10	中国航空运动协会	t	2026-07-23 06:51:27.255+00	2026-07-23 06:51:27.255+00
36	第十届珠海航展上参展的一款由我国自行研制的隐形战机是（ ）	歼20	歼11	轰10	A	30	MEDIUM	10	轰10	t	2026-07-23 06:51:27.272+00	2026-07-26 05:01:35.101279+00
34	第一架有动力有人驾驶的飞机是哪一年试飞成功的：	1902年	1903年	1904年	B	30	MEDIUM	10	1904年	t	2026-07-23 06:51:27.271+00	2026-07-26 05:03:06.824321+00
2	飞机是（ ）发明的，他是（ ）个国家的?	莱特兄弟 美国	李林塔尔 美国	路易斯·布莱李奥 法国	A	30	MEDIUM	10	路易斯·布莱李奥 法国	t	2026-07-23 06:51:27.256+00	2026-07-23 06:51:27.256+00
3	舰载飞机是指（ ）?	以航空母舰为起降基地的军用飞机	安装在航空母舰上的飞行装置	携带火箭的飞机	A	30	MEDIUM	10	携带火箭的飞机	t	2026-07-23 06:51:27.256+00	2026-07-23 06:51:27.256+00
4	目前，世界上最先进的战机是（ ）?	第四代隐形战机	第三代隐形战机	第五代隐形战机	C	30	MEDIUM	10	第五代隐形战机	t	2026-07-23 06:51:27.257+00	2026-07-23 06:51:27.257+00
5	第一届珠海航展是（ ）年?每隔（ ）年举办一届?	1999年10月 两年	1996年11月 两年	2004年11月 三年	B	30	MEDIUM	10	2004年11月 三年	t	2026-07-23 06:51:27.257+00	2026-07-23 06:51:27.257+00
6	全国模拟飞行竞赛中最高等级的比赛是( )	全国精英赛系列赛	非中国航协主办的各类比赛	全国锦标赛系列赛	C	30	MEDIUM	10	全国锦标赛系列赛	t	2026-07-23 06:51:27.258+00	2026-07-23 06:51:27.258+00
7	全国模拟飞行比赛中小学参与的最高等级的比赛是( )？	全国精英赛系列赛	全国青少年锦标赛	全国大学生锦标赛系列赛	B	30	MEDIUM	10	全国大学生锦标赛系列赛	t	2026-07-23 06:51:27.258+00	2026-07-23 06:51:27.258+00
8	（ ）样的飞机不需要飞行员驾驶?	固定翼飞机	自转固定翼飞机旋翼机	无人机	C	30	MEDIUM	10	无人机	t	2026-07-23 06:51:27.259+00	2026-07-23 06:51:27.259+00
9	我国最新试飞的大型客机是( )？	c919	运十	ARJ21	A	30	MEDIUM	10	ARJ21	t	2026-07-23 06:51:27.259+00	2026-07-23 06:51:27.259+00
10	ASFC官方全国性模拟飞行锦标赛本场五边争霸赛中会加入侧风，侧风大小的范围是(	5-15节	0-10节	15-30节	A	30	MEDIUM	10	15-30节	t	2026-07-23 06:51:27.26+00	2026-07-23 06:51:27.26+00
11	中国研制的两款隐形战机是（ ）型号?	F-22、J-31 （J-35)	T-50(SU-57)、SU-33	J-20、J-31（J-35)	C	30	MEDIUM	10	J-20、J-31（J-35)	t	2026-07-23 06:51:27.26+00	2026-07-23 06:51:27.26+00
12	本场五边训练中跑道入口处设定了最低高度，飞机不得低于(	30	40	50	C	30	MEDIUM	10	50	t	2026-07-23 06:51:27.26+00	2026-07-23 06:51:27.26+00
13	我国自行研制的两款隐形战机分别是（ ）型号?	歼10、歼11	歼20、歼35	轰6、轰10	B	30	MEDIUM	10	轰6、轰10	t	2026-07-23 06:51:27.261+00	2026-07-23 06:51:27.261+00
14	飞机上的"黑匣子"外壳是（ ）颜色?	黑色	黄色	橙色	C	30	MEDIUM	10	橙色	t	2026-07-23 06:51:27.261+00	2026-07-23 06:51:27.261+00
15	俄罗斯研制的一款隐形战机是（ ）型号?	T-50(SU-57)	F-22	J-20	A	30	MEDIUM	10	J-20	t	2026-07-23 06:51:27.262+00	2026-07-23 06:51:27.262+00
16	c919客机的c是指( )?	China	CAAC	COURAGE	A	30	MEDIUM	10	COURAGE	t	2026-07-23 06:51:27.262+00	2026-07-23 06:51:27.262+00
17	隐形飞机是指（ ）的飞机吗?	雷达不容易发现	我们眼睛看不见	不发出声音	A	30	MEDIUM	10	不发出声音	t	2026-07-23 06:51:27.263+00	2026-07-23 06:51:27.263+00
18	本场五边争霸赛中，第三边的标准飞行高度是( )英尺？	500	800	1100	C	30	MEDIUM	10	1100	t	2026-07-23 06:51:27.263+00	2026-07-23 06:51:27.263+00
19	我国自行设计制造的第一架大型喷气式客机是（ ）型号?	C919	运十	ARJ21	B	30	MEDIUM	10	ARJ21 答案解释：我国自行设计制造的第一架大型喷气式客机是运 - 10。 1970 年 8 月，研制我国首架大型民用飞机的 "708" 工程正式启动，飞机代号为 "运 - 10"。历经十年攻关，运 - 10 于 1980 年 9 月 26 日在上海首飞成功。它采用了近百项新材料，一百多项新标准、新工艺，是我国第一次参照美国适航条例 FAR---25 部标准研制的飞机。运 - 10 的成功研发是中国航空工业史上的一个里程碑，也为我国制造国产大飞机留下了宝贵的财富。	t	2026-07-23 06:51:27.264+00	2026-07-23 06:51:27.264+00
20	"超音速战机"是指（ ）?	指飞行声音大的战斗机	指飞行速度超过声音传播速度的战斗机	指飞行速度超过光速的战斗机	B	30	MEDIUM	10	指飞行速度超过光速的战斗机	t	2026-07-23 06:51:27.264+00	2026-07-23 06:51:27.264+00
21	目前世界上研制成功的5款隐形战机分别是（ ）型号?	F-22、F-35、T-50、歼-20、歼-31 （J-35)	F-15、K-50、歼-31（J-35)、SU-27、A-10	F-20、初教-六、F-35、T-50、歼-31（J-35)	A	30	MEDIUM	10	F-20、初教-六、F-35、T-50、歼-31（J-35)	t	2026-07-23 06:51:27.265+00	2026-07-23 06:51:27.265+00
22	面前，世界上能够设计制造大型客机的公司是（ ）?	美国的波音公司和中国的商飞公司	法国的空中客车公司和加拿大的庞巴迪公司	美国的波音公司和法国的空中客车公司	C	30	MEDIUM	10	美国的波音公司和法国的空中客车公司	t	2026-07-23 06:51:27.265+00	2026-07-23 06:51:27.265+00
24	被称为"中国导弹之父、中国火箭之父、火箭之王"的科学家是（	钱学森	邓稼先	于 敏	A	30	MEDIUM	10	于 敏	t	2026-07-23 06:51:27.266+00	2026-07-23 06:51:27.266+00
25	民航客机和直升机的机翼主要的区别是（ ）？	带弯度的翼型和不带弯度的翼型	固定的机翼和旋转的机翼	可控的机翼和不可控的机翼	B	30	MEDIUM	10	可控的机翼和不可控的机翼	t	2026-07-23 06:51:27.267+00	2026-07-23 06:51:27.267+00
26	第十届珠海航展上参展的一款由我国自行研制的隐形战机是（	歼20	歼11	轰10	A	30	MEDIUM	10	轰10	t	2026-07-23 06:51:27.267+00	2026-07-23 06:51:27.267+00
27	su33航母着舰使用（ ）软件平台	fc2	FSX	DCS	A	30	MEDIUM	10	DCS	t	2026-07-23 06:51:27.268+00	2026-07-23 06:51:27.268+00
28	飞机能在太空中飞行吗（ ）?	不能，只能在地球的大气层内飞行	能	不能，因为发动机效率不高	A	30	MEDIUM	10	不能，因为发动机效率不高 答案解析：飞机不能在太空中飞行，这与飞机的飞行原理、太空中的环境以及飞机自身的设计密切相关。具体原因如下： \\### 一、飞机的飞行依赖大气层 飞机之所以能升空并飞行，核心依赖\\\\空气动力学原理\\\\： - 机翼的特殊形状（上凸下平）使空气流过时，上表面流速快、压强小，下表面流速慢、压强大，形成向上的\\\\升力\\\\，抵消飞机重力。 - 发动机（如喷气发动机）需要吸入空气中的氧气来燃烧燃料，产生向前的推力，推动飞机前进。而太空中几乎是\\\\真空环境\\\\，没有空气： - 没有空气提供升力，机翼无法发挥作用，飞机无法克服重力保持飞行。 - 没有氧气支持燃料燃烧，喷气发动机无法工作，无法产生推力。 \\### 二、太空中的极端环境不适合飞机 - \\\\温度极端\\\\：太空中没有大气层保温，向阳面温度可高达数百摄氏度，背阳面可低至零下两百多摄氏度，飞机的材料和设备难以承受这种剧烈温差。 - \\\\辐射强烈\\\\：缺乏大气层和磁场的保护，太空中存在大量宇宙辐射，会严重损坏飞机的电子设备和结构。 - \\\\失重影响\\\\：飞机的设计并未考虑长期失重环境对结构、燃油系统、控制系统的影响，可能导致设备失效。 \\### 三、航天器与飞机的本质区别 能在太空中运行的航天器（如飞船、卫星、航天飞机）与飞机有本质不同： - \\\\动力系统\\\\：航天器使用火箭发动机，自带燃料和氧化剂（如液氧），无需依赖外界氧气。 - \\\\运行原理\\\\：航天器通过火箭加速达到\\\\第一宇宙速度（7.9km/s）\\\\，依靠惯性绕地球做圆周运动，利用反冲力调整轨道，而非依赖空气升力。 - \\\\结构设计\\\\：航天器采用耐高温、抗辐射的材料，具备生命维持系统和真空密封设计，以适应太空环境。 \\### 总结 飞机是为大气层内飞行设计的交通工具，其飞行原理和结构无法适应太空中的真空、极端温度和辐射等环境。而航天器通过特殊的动力和设计，才能在太空中运行。因此，飞机不能在太空中飞行。	t	2026-07-23 06:51:27.268+00	2026-07-23 06:51:27.268+00
29	中国的第一架飞机是（ ）在（ ）时制造的?	万户 明朝	冯如 1909年	朱家仁 1936年	B	30	MEDIUM	10	朱家仁 1936年	t	2026-07-23 06:51:27.269+00	2026-07-23 06:51:27.269+00
131	在高温天气下，飞机性能通常会？	升力增加，起飞距离缩短	空气密度降低，需要更长起飞滑跑距离	发动机推力增大 5. 空气动力学，特情处理	B	33	MEDIUM	10	发动机推力增大 5. 空气动力学，特情处理	t	2026-07-23 06:51:27.321+00	2026-07-23 06:51:27.321+00
48	侧滑指示器中的小球偏向右侧，则应当踩（ ）舵来消除侧滑。	左	右	左右同时	B	31	MEDIUM	10	左右同时 答案解析：侧滑指示器中的小球偏向右侧时，应当踩右舵来消除侧滑。 这一操作的原理与侧滑的产生机制直接相关： 侧滑指示器的小球受离心力和重力共同作用，其偏向反映了飞机的侧向受力状态。当小球偏向右侧，说明飞机存在左侧滑（即飞机运动方向相对于机身纵轴向左偏移），此时机身左侧受到额外的气流冲击。 踩右舵可使飞机航向向右修正，让机身纵轴与飞行轨迹重新对齐，从而消除侧向力，使小球回到中间位置，恢复正常飞行姿态。 简言之：小球偏向哪一侧，就向哪一侧踩舵，这是纠正侧滑的基本操作原则。	t	2026-07-23 06:51:27.279+00	2026-07-23 06:51:27.279+00
49	右旋的单发螺旋桨飞机在起飞滑跑时，机头会向（ ）偏转？	左侧	右侧	右后侧	A	31	MEDIUM	10	右后侧 答案解析：右旋的单发螺旋桨飞机在起飞滑跑时，机头会向左偏转。 这一现象主要由螺旋桨的反作用力矩和螺旋桨滑流的不对称效应共同导致，具体原因如下： 反作用力矩（扭矩） 右旋螺旋桨（从驾驶舱视角顺时针旋转）工作时，会对发动机产生反向的左旋力矩。根据牛顿第三定律，这一力矩会传递到机身，使机头有向左偏转的趋势（尤其在起飞滑跑阶段，发动机功率大、螺旋桨转速高时，扭矩效应更明显）。 螺旋桨滑流的不对称力（P-factor） 起飞滑跑时，飞机机头略微抬起，螺旋桨平面存在一定迎角，导致螺旋桨上下叶所处的气流速度和迎角不对称： 下叶（靠近地面一侧）相对气流速度更高，产生的升力更大； 上叶（远离地面一侧）相对气流速度较低，升力较小。 这种不对称升力形成向左的偏转力矩，进一步加剧机头左偏。 其他辅助因素 如螺旋桨滑流冲击垂直尾翼的不对称性（右侧尾翼受滑流影响更强，产生向左的侧向力），也会叠加左偏趋势。 因此，飞行员在起飞滑跑时需通过蹬右舵抵消左偏力矩，保持飞机沿跑道中线滑行。这一现象是单发螺旋桨飞机的典型气动特性，也是飞行训练中的基础操作要点。	t	2026-07-23 06:51:27.28+00	2026-07-23 06:51:27.28+00
50	为了减少左转弯的半径，可以在左压杆的同时（ ）？	向前推杆	向后拉杆	向右蹬舵	B	31	MEDIUM	10	向右蹬舵	t	2026-07-23 06:51:27.281+00	2026-07-23 06:51:27.281+00
51	地速等于( )加上( )？	真空速 风速	表速 风速	指示空速 风速	A	31	MEDIUM	10	指示空速 风速 答案解析：地速等于空速加上风速在飞行方向上的分量。 具体说明： 空速：飞机相对于周围空气的运动速度（即气流流过飞机的速度），是飞行员通过空速表直接读取的速度（需修正气压等因素）。 风速分量：风速是空气相对于地面的运动速度。当风速与飞行方向存在夹角时，需分解出沿飞行路径方向的分量（顺风时为正，逆风时为负）。 例如： 若飞机空速为 100 节，正顺风 20 节（风速分量与飞行方向相同），则地速 = 100 + 20 = 120 节； 若为正逆风 20 节（风速分量与飞行方向相反），则地速 = 100 + (-20) = 80 节。 地速是飞机相对于地面的实际移动速度，直接影响飞行时间和航程计算，通常需结合导航设备（如 GPS）测量。	t	2026-07-23 06:51:27.281+00	2026-07-23 06:51:27.281+00
52	飞机是逆风还是顺风起飞 ( )？	顺风	逆风	都可以	B	31	MEDIUM	10	都可以 答案解析：飞机起飞时，逆风起飞是更优选择，这是由空气动力学原理和飞行安全要求决定的： 核心原因：逆风可缩短起飞滑跑距离，提升安全性 飞机的升力取决于相对气流速度（即飞机与空气的相对运动速度），而非地速。 逆风时，相同地速下，飞机的空速（相对于空气的速度）更大，能更快达到产生足够升力的临界速度（离地速度）。 例如：若离地所需空速为 100 节，逆风 20 节时，飞机地速达到 80 节即可离地；而顺风 20 节时，地速需达到 120 节才能满足空速要求。 因此，逆风起飞能显著缩短滑跑距离，减少发动机满功率运行时间，降低因跑道长度不足导致的风险。 其他优势 增强操纵性：起飞阶段逆风带来的气流更稳定，机翼和尾翼的气动效率更高，飞行员对飞机的控制更灵敏。 应对突发情况：若起飞过程中需中止起飞（如发动机故障），逆风可帮助飞机更快减速，缩短滑跑距离。 特殊情况 在风速过大（超过飞机最大允许逆风风速）或机场跑道方向限制时，可能选择顺风起飞，但需确保跑道长度足够长，且飞行员会严格计算所需滑跑距离，以保障安全。 综上，逆风起飞是常规且更安全的选择，是飞行操作中的基本准则。	t	2026-07-23 06:51:27.282+00	2026-07-23 06:51:27.282+00
53	本场五边竞赛时，地面效应会（ ）升力？	增加	减小	保持	A	31	MEDIUM	10	保持 答案解析：本场五边竞赛时，地面效应会增加升力。 原理说明： 地面效应是指当飞机贴近地面（通常高度小于机翼展长的一半）飞行时，机翼下方的气流被地面阻挡，形成 "气垫效应"，导致机翼上下表面的压力差增大。具体表现为： 机翼下洗气流（向下的气流）被地面反射，减少了升力的损失； 机翼诱导阻力显著降低，同时升力系数在相同迎角下比高空飞行时更高。 因此，在五边进近（尤其是低空接地前）阶段，地面效应会使飞机获得额外升力，可能导致飞机 "漂浮"（难以接地）。飞行员需通过适当减小油门、增加迎角或调整姿态来抵消这种额外升力，确保平稳着陆。这一现象在低空飞行（如五边竞赛的精准着陆阶段）中尤为明显，是飞行员需要重点掌握的气动特性。	t	2026-07-23 06:51:27.282+00	2026-07-23 06:51:27.282+00
54	放下襟翼，飞机的阻力将（ ）？	增大	减小	保持不变	A	31	MEDIUM	10	保持不变	t	2026-07-23 06:51:27.283+00	2026-07-23 06:51:27.283+00
55	在进近和着陆时，襟翼的主要作用是（ ）？	允许以更大的指示空速接地	增加下降坡度而不增加空速	减小下降坡度而不增加空速	C	31	MEDIUM	10	减小下降坡度而不增加空速 答案解析：在进近和着陆时，襟翼的主要作用是增加机翼的升力系数和增加阻力，从而降低飞机的着陆速度并缩短滑跑距离。 具体作用解析： 增加升力，降低着陆速度 襟翼是安装在机翼后缘的可动翼面，放下时会增大机翼的面积和弯度（尤其是增大气翼的有效迎角），显著提高机翼的升力系数。这使得飞机在较低的空速下仍能产生足够的升力维持飞行，从而降低着陆所需的临界速度（接地速度），减少着陆时的冲击力和风险。 增加阻力，辅助减速 放下襟翼（尤其是富勒襟翼等大角度襟翼）时，机翼的气动外形变化会同时产生较大的附加阻力（包括诱导阻力和废阻力）。这种阻力可帮助飞机在进近阶段无需过多依赖刹车或反推，就能实现减速，便于飞行员控制下降率和进近轨迹，同时缩短着陆后的滑跑距离。 改善低速操纵性 进近和着陆阶段飞机速度较低，襟翼展开后能增强机翼附近的气流稳定性，提升副翼、升降舵等操纵面的气动效率，使飞行员在低速状态下仍能保持对飞机姿态的有效控制，确保进近路径的精准性。 综上，襟翼通过 "增升 + 增阻" 的双重作用，是飞机进近和着陆阶段保障安全的核心气动装置，不同类型的襟翼（如分裂襟翼、开缝襟翼、富勒襟翼等）在增升增阻效果上略有差异，但核心功能一致。	t	2026-07-23 06:51:27.284+00	2026-07-23 06:51:27.284+00
57	操纵方向舵时，飞机将绕（ ）？	横轴的俯仰运动	纵轴的滚转运动	立轴的偏转运动 \\[A\\]16、飞机下降（降落）时，其迎角（ ）？ A. 大于零 B、小于零 C、等于零	C	31	MEDIUM	10	立轴的偏转运动 \\[A\\]16、飞机下降（降落）时，其迎角（ ）？ A. 大于零 B、小于零 C、等于零	t	2026-07-23 06:51:27.285+00	2026-07-23 06:51:27.285+00
58	一"马赫"是（ ）意思?	表示每小时多少海里	表示每小时多少公里	表示声音一小时所传播的距离	C	31	MEDIUM	10	表示声音一小时所传播的距离	t	2026-07-23 06:51:27.285+00	2026-07-23 06:51:27.285+00
59	当出现右侧风时飞机落地时修正交叉需要向( )风向压盘向(	上 下	下 上	下 下	A	31	MEDIUM	10	下 下 答案解析：当出现右侧风时，飞机落地时修正交叉风，需要向右风向压盘，向左风向踩舵。 原理说明： 交叉风修正需通过 "协调转弯" 的反向操作实现，即 "压盘消除侧滑，蹬舵保持航向"： 向右压盘：右侧风会使飞机向左偏离跑道中线，向右压盘可让飞机倾斜，产生向右的升力水平分量，抵消侧风的横向推力，防止飞机被吹向左侧。此时飞机机翼右侧稍低，左侧稍高，形成抵御侧风的姿态。 向左踩舵：压盘倾斜会导致飞机有向右转弯的趋势，向左踩舵可通过方向舵产生向左的力矩，抵消转弯趋势，保持飞机航向沿跑道中线延伸，确保着陆方向正确。 这种 "上风压盘、下风蹬舵" 的配合（右侧风时，上风为右，下风为左），能使飞机在交叉风中既不偏离跑道，又无侧滑，实现平稳着陆。	t	2026-07-23 06:51:27.286+00	2026-07-23 06:51:27.286+00
60	飞机在空中飞行时害怕遇上飞行小鸟最重要的原因是（ ）?	小鸟撞破驾驶舱玻璃	小鸟容易被吸入飞机的发动机，造成飞机的故障	驾驶员害怕小鸟撞伤自己	B	31	MEDIUM	10	驾驶员害怕小鸟撞伤自己	t	2026-07-23 06:51:27.286+00	2026-07-23 06:51:27.286+00
61	飞机的坡度增加，升力的垂直分量（ ）？	增大	减小	保持不变	B	31	MEDIUM	10	保持不变 答案解析：飞机的坡度增加，升力的垂直分量减小。 原理说明： 升力是飞机机翼产生的垂直于相对气流方向的力，当飞机处于水平飞行时，升力方向垂直于地面，全部用于平衡飞机重力（此时升力 = 重力）。 当飞机倾斜形成坡度时，升力会被分解为两个分量： 垂直分量：垂直于地面，用于平衡重力； 水平分量：平行于地面，提供转弯所需的向心力。 根据力的分解原理，坡度 θ 越大，升力的垂直分量 = 升力总大小 × cosθ。由于 cosθ 的值随角度增大而减小（例如：θ=30° 时 cosθ≈0.866，θ=60° 时 cosθ=0.5），因此在升力总大小不变的情况下，坡度增加会导致垂直分量减小。 为避免飞机因垂直分量不足而下降，飞行员通常会在增大坡度的同时拉杆增大迎角，以提高升力总大小，使垂直分量仍能平衡重力，保持高度稳定。这也是转弯时需适当增加升力的原因。	t	2026-07-23 06:51:27.287+00	2026-07-23 06:51:27.287+00
62	民航客机和直升机的机翼主要的区别是（ ）？	带弯度的翼型和不带弯度的翼型	固定的机翼和旋转的机翼	可控的机翼和不可控的机翼	B	31	MEDIUM	10	可控的机翼和不可控的机翼	t	2026-07-23 06:51:27.287+00	2026-07-23 06:51:27.287+00
63	飞机左转弯，（ ）侧副翼向上翘？	左侧	右侧	两侧	A	31	MEDIUM	10	两侧	t	2026-07-23 06:51:27.288+00	2026-07-23 06:51:27.288+00
64	ka50直升机穿越障碍使用（ ）软件平台？	fc2	FSX	DCS	A	31	MEDIUM	10	DCS	t	2026-07-23 06:51:27.288+00	2026-07-23 06:51:27.288+00
65	su33航母着舰项目中的航母是使用（ ）方式使飞机起飞的？	滑跃式	弹射器	火箭助推器	A	31	MEDIUM	10	火箭助推器	t	2026-07-23 06:51:27.289+00	2026-07-23 06:51:27.289+00
66	航母着舰时挂住第（ ）个阻拦索是最标准的？	1	2	3	B	31	MEDIUM	10	3	t	2026-07-23 06:51:27.289+00	2026-07-23 06:51:27.289+00
67	航母着舰时 飞机靠（ ）钩住阻拦索。	着舰钩	前起落架	主起落架	A	31	MEDIUM	10	主起落架	t	2026-07-23 06:51:27.289+00	2026-07-23 06:51:27.289+00
68	重量相同的情况下，速度越小，翼尖涡越（ ）	弱	强	相同	B	31	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image1.png) 相同 答案解析：重量相同的情况下，速度越小，翼尖涡越强（或 "明显""显著"）。原理说明：翼尖涡的强度与机翼产生的升力以及飞行速度密切相关： 当飞机重量相同时，所需的升力基本不变（升力平衡重力）。根据升力公式![](/uploads/exam-questions/v1.3/image1.png){width="1.34375in" height="0.3229166666666667in"}（其中 L 为升力，ρ 为空气密度，V 为速度，S 为机翼面积，C L 为升力系数），速度 V 越小，为保持升力 L 不变，必须增大升力系数C L通常通过增大迎角实现）。升力系数增大时，机翼上下表面的压力差更显著，气流从下表面绕过翼尖向上表面流动的趋势更强，形成的翼尖涡也就更强烈。 因此，低速飞行（如起飞、着陆阶段）时，翼尖涡比高速巡航时更为明显，这也是大型飞机起降阶段需保持安全间隔（防止后机进入前机翼尖涡引发危险）的重要原因。	t	2026-07-23 06:51:27.29+00	2026-07-23 06:51:27.29+00
69	飞机的重心接近飞机的后重心极限，则飞机对于飞行员俯仰操纵的反应比正常情况（	快	慢	无变化	A	31	MEDIUM	10	无变化 答案解析：当飞机的重心接近后重心极限时，其对俯仰操纵的反应会表现出以下特点： 1. 俯仰操纵敏感性增强 更灵敏的响应：由于重心后移，水平尾翼（或升降舵）的力臂相对缩短，需要更小的舵面偏转即可产生相同的俯仰力矩。这会导致飞行员输入相同的操纵量时，飞机的俯仰反应比正常重心位置时更迅速、更强烈。 较小的杆力需求：飞行员可能需要更小的杆力即可实现俯仰变化，容易因过度操纵导致姿态剧烈变化。 2. 纵向稳定性降低 静稳定性减弱：重心后移会减小飞机的纵向静稳定性（甚至接近中性或负稳定）。飞机可能难以自动恢复到原平衡状态，需飞行员持续修正，增加工作负荷。 易诱发俯仰振荡：若飞行员操作过猛，飞机可能因稳定性不足而出现反复的俯仰摆动（如"飞行员诱发振荡"，PIO）。 3. 失速特性恶化 更低的速度裕度：后重心状态下，飞机需要更大的迎角来维持升力，接近失速时可能突然机头下坠（深失速风险增加），且恢复困难。 升降舵效能下降：失速时气流分离可能导致尾翼效能降低，进一步削弱俯仰控制能力。 4. 配平阻力增加 需更大配平偏转：为平衡后重心产生的低头力矩，水平尾翼需持续提供更大的升力（通常通过升降舵上偏），导致配平阻力增大，可能影响巡航效率。 飞行操作建议： 柔和操纵：避免粗猛拉杆或推杆，需以更精细的输入控制姿态。 加强速度监控：后重心下失速速度可能更高，需严格保持安全速度。 避免极端姿态：谨慎执行大迎角机动（如起飞、着陆），防止失控。 总结： 后重心极限下的飞机俯仰操纵会变得异常灵敏但稳定性下降，类似"平衡杆上的小球"，需飞行员高度警觉。这种状态通常需严格限制（如货载配平或燃油消耗计划），以确保飞行安全。	t	2026-07-23 06:51:27.291+00	2026-07-23 06:51:27.291+00
70	飞机在停机、滑行、起飞或着陆时重要的支撑部件是（ ）？	机翼	起落架	减速板	B	31	MEDIUM	10	减速板	t	2026-07-23 06:51:27.291+00	2026-07-23 06:51:27.291+00
71	副翼位于：	机身	机翼后缘	水平尾翼	B	31	MEDIUM	10	水平尾翼	t	2026-07-23 06:51:27.292+00	2026-07-23 06:51:27.292+00
72	下面哪项不可以通过人为控制来操纵飞机的飞行状态：	垂直安定面	副翼	方向舵	A	31	MEDIUM	10	方向舵	t	2026-07-23 06:51:27.292+00	2026-07-23 06:51:27.292+00
73	俯仰配平在以下哪个操纵面上：	副翼	方向舵	升降舵	C	31	MEDIUM	10	升降舵	t	2026-07-23 06:51:27.293+00	2026-07-23 06:51:27.293+00
74	通过驾驶盘或者操纵杆操纵副翼可以使飞机沿着（ ）滚转	横轴	纵轴	竖轴	B	31	MEDIUM	10	竖轴	t	2026-07-23 06:51:27.293+00	2026-07-23 06:51:27.293+00
75	能够控制飞机进行横滚的是以下哪个：	垂直安定面	副翼	方向舵	B	31	MEDIUM	10	方向舵	t	2026-07-23 06:51:27.293+00	2026-07-23 06:51:27.293+00
76	AOA攻角(迎角)是指什么？	飞机纵轴与地平线夹角	飞机横轴与天地线夹角	机翼弦线与相对来流夹角	C	31	MEDIUM	10	机翼弦线与相对来流夹角 答案解析：AOA 攻角（迎角） 是指飞机机翼弦线与相对气流之间的夹角。 通俗来说，就是气流迎面吹来的方向与飞机机翼前缘之间形成的夹角。 攻角对于飞机的飞行性能有着至关重要的影响。当攻角在一定范围内增加时，机翼上下表面的压力差增大，从而产生更大的升力，有助于飞机起飞和爬升。 例如，在飞机起飞阶段，飞行员会逐渐增加攻角来获得足够的升力使飞机离开地面。 然而，如果攻角过大，超过了飞机的临界攻角，气流会从机翼上表面分离，导致升力急剧下降，阻力大幅增加，从而可能引发失速。 比如，在某些极端情况下，飞行员操作不当或者遭遇特殊气象条件，导致攻角过大，飞机就可能失去控制。 总之，攻角是飞机飞行中一个关键的参数，飞行员需要时刻关注并将其控制在安全合理的范围内，以确保飞行的安全和稳定	t	2026-07-23 06:51:27.294+00	2026-07-23 06:51:27.294+00
77	当飞机在大坡度转弯中发生了失速时，改出失速的最重要动作是？	增加发动机功率	向前顶杆减小迎角	迅速改平坡度	B	31	MEDIUM	10	迅速改平坡度 答案解析：当飞机在大坡度转弯中发生失速时，改出失速的最重要动作是： 首先，立即减小飞机的迎角。这通常通过向前推杆来实现，以降低机头，减小攻角，恢复气流在机翼上的正常流动，从而重新获得升力。其次，减小坡度。将飞机的倾斜角度减小，使飞机恢复到较为水平的姿态，减少机翼的负载不均匀，有助于恢复升力和控制。同时，增加发动机推力。加大动力输出，为飞机提供更多的能量，帮助飞机恢复速度和升力。 例如，如果是小型通用飞机，飞行员迅速向前推杆，减小转弯坡度，并将油门推至最大，以增加动力和恢复速度。 再比如，对于大型商用客机，飞行员也会采取类似的动作，但操作的精度和力度需要根据飞机的特性和具体情况进行调整。 需要注意的是，在实际操作中，飞行员需要快速、准确地做出反应，并严格遵循飞机的操作手册和训练要求，以确保安全改出失速状态。	t	2026-07-23 06:51:27.295+00	2026-07-23 06:51:27.295+00
78	跑道编号为08，飞机处于该跑道的五边，当风向为100，风速10kts，使用航向法修正航迹保持在五边飞行时，飞机的纵轴指向在？	跑道左侧	跑道方向	跑道右侧	C	31	MEDIUM	10	跑道右侧 答案解析：首先，确定跑道编号为 08 所对应的磁方位角范围，即大于等于 075 度，小于 085 度。风向为 100 度，风速 10kts，飞机处于该跑道的五边飞行。在五边飞行中，飞机需要逆风降落，即机头应指向风向。由于风向为 100 度，而跑道磁方位角接近 080 度，所以为右侧顶风，飞机会向跑道左侧吹偏，机头必须朝着上风面就是跑道右侧微微改变航向，消除风的偏流影响。	t	2026-07-23 06:51:27.295+00	2026-07-23 06:51:27.295+00
79	为了让飞机机头下俯，需要将操纵杆( )？	后拉	前推	中置不动	B	31	MEDIUM	10	中置不动	t	2026-07-23 06:51:27.296+00	2026-07-23 06:51:27.296+00
80	侧风中巡航若右侧风则为了使飞机按计划航迹飞行机头指向偏在计划航迹磁航向的(	右侧	左侧	无变化	A	31	MEDIUM	10	无变化 答案解析：在右侧风情况下，为了使飞机保持计划航迹（Desired Track, DTK）飞行，机头需要指向计划航迹磁航向（MH）的右侧，即偏右（Wind Correction Angle, WCA 为正）。 具体分析： 右侧风的影响 右侧风会将飞机向左吹离计划航迹。 为了抵消风的影响，飞机需要向右偏转机头（即航向大于计划航迹磁航向），使风的分量将飞机推回原航迹。 修正方法（风修正角 WCA） 航向（MH）= 计划航迹磁航向（DTK）+ 风修正角（WCA） 右侧风时，WCA 为正（向右修正），因此： 实际航向=计划航迹+修正角度 例如：计划航迹 360°，右侧风，修正 5°，则实际航向 005°。 航迹保持（Track Made Good, TMG） 若修正正确，飞机的实际航迹（TMG）将与计划航迹（DTK）一致，但机头指向（MH）会偏右。 结论： 右侧风时，机头应指向计划航迹的右侧（MH \\> DTK）。 这样，风的侧向分量会抵消偏流，使飞机沿计划航迹飞行。 修正口诀： "风从哪边来，机头往哪边偏" （右侧风 → 机头右偏，左侧风 → 机头左偏） \\[B\\]40、地面效应一般从什么范围内开始产生作用，飞机距离地面的高度下降到（ ） A. 二分之一的翼展 B、一个翼展 C、三分之一的翼展 \\[C\\]41在五边目视进近时，要使飞机处在三度下降剖面下降，此时飞机的地速为150节，则估算的下降率应维持在 （ ）英尺每分钟。 A、500 B、600 C、800 答案解析：要计算飞机在 3° 下降剖面 且 地速（GS）为 150 节 时的目标下降率（下降速率，单位：英尺/分钟，ft/min），可以使用以下公式： 下降率(ft/min)=地速(节)×tan(下降角)×101.3 其中：101.3 是转换系数（1 节 ≈ 101.3 ft/min）。 tan(3°) ≈ 0.0524（3° 的正切值）。 计算步骤： 计算下降率：下降率=150×tan(3°)×101.3 下降率=150×tan(3°)×101.3 下降率=150×0.0524×101.3 下降率≈150×5.31 下降率≈796.5ft/min 简化估算方法（经验法则）： \\"地速 × 5\\" 是常用的近似计算方式（适用于 3° 下滑角）。 150 节 × 5 = 750 ft/min（接近精确计算结果）。 最终答案： 约 750--800 英尺/分钟（推荐取 800 ft/min 以确保稳定下降）。 注意事项： 实际飞行中需结合 高度检查（如 3° 下滑角对应每海里下降约 300 英尺）进行修正。 若地速变化（如遇顺风/逆风），需调整下降率以保持下滑道。	t	2026-07-23 06:51:27.296+00	2026-07-23 06:51:27.296+00
81	当飞机处于倒飞状态时，向后拉杆飞机会（ ）？	增加高度	向左飞行	降低高度	C	31	MEDIUM	10	降低高度	t	2026-07-23 06:51:27.297+00	2026-07-23 06:51:27.297+00
82	飞机操纵面不包括（）？	机翼	方向舵	起落架	C	31	MEDIUM	10	起落架	t	2026-07-23 06:51:27.298+00	2026-07-23 06:51:27.298+00
83	以下哪个部件不是飞机的主要结构组成部分：（ ）？	机翼	起落架	"黑匣子"	C	31	MEDIUM	10	"黑匣子"	t	2026-07-23 06:51:27.298+00	2026-07-23 06:51:27.298+00
84	能够控制飞机进行爬升下降的是以下哪个：	副翼	方向舵	升降舵	C	31	MEDIUM	10	升降舵	t	2026-07-23 06:51:27.298+00	2026-07-23 06:51:27.298+00
85	当飞机处于速度稳定的平直飞行时，油门大小不改变，向后拉杆使飞机从平飞变为爬升，则飞机的空速：	不变	增加	减小	C	31	MEDIUM	10	减小	t	2026-07-23 06:51:27.299+00	2026-07-23 06:51:27.299+00
86	图中第三个图标代表（ ）?	油门	刹车	进气压力	C	31	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image2.png) 进气压力	t	2026-07-23 06:51:27.299+00	2026-07-23 06:51:27.299+00
87	操纵杆中负责飞机俯仰运动的轴是（ ）?	纵轴	横轴	立轴	B	31	MEDIUM	10	立轴	t	2026-07-23 06:51:27.3+00	2026-07-23 06:51:27.3+00
88	红牛特技竞速项目中，开启氮气加速会快速提升飞行速度，但缺点是什么？	会损伤发动机	难以操控	容易产生爆炸	A	31	MEDIUM	10	容易产生爆炸	t	2026-07-23 06:51:27.3+00	2026-07-23 06:51:27.3+00
112	垂直速度表（VSI）测量的是什么？	飞机的地速	飞机爬升或下降的速率	飞机的俯仰角度	B	32	MEDIUM	10	飞机的俯仰角度	t	2026-07-23 06:51:27.312+00	2026-07-23 06:51:27.312+00
113	在高度表上设置"QNH"时，高度表显示的是？	相对于标准海平面的高度	相对于当前地面气压的高度	相对于飞行高度的气压	B	32	MEDIUM	10	相对于飞行高度的气压	t	2026-07-23 06:51:27.313+00	2026-07-23 06:51:27.313+00
114	陀螺地平仪（人工地平仪）在长时间飞行中可能出现误差，如何修正？	调整气压基准	参照磁罗盘进行校准	依赖飞行员目视修正	B	32	MEDIUM	10	依赖飞行员目视修正	t	2026-07-23 06:51:27.313+00	2026-07-23 06:51:27.313+00
115	真空速（TAS）与指示空速（IAS）的关系是？	TAS 总是小于IAS	TAS随高度增加而大于IAS	TAS和IAS在任何高度都相同 4. 航空气象，不同气象条件对飞机的影响	B	32	MEDIUM	10	TAS和IAS在任何高度都相同 4. 航空气象，不同气象条件对飞机的影响	t	2026-07-23 06:51:27.313+00	2026-07-23 06:51:27.313+00
170	那种情况让飞行员产生飞机比实际偏高的错觉（ ）	上坡的跑道	能见度较差的跑道	下坡的跑道	C	37	MEDIUM	10	下坡的跑道	t	2026-07-23 06:51:27.339+00	2026-07-23 06:51:27.339+00
89	当塞斯纳172飞行时，使用配平向下转动，使得飞机获得相当于拉杆的效果，则位于升降舵后弦的配平调整片？	向下偏转	向上偏转	不一定	A	31	MEDIUM	10	不一定 答案解析：配平系统的作用： 配平调整片（Trim Tab）用于减轻飞行员在操纵杆/盘上的持续压力，帮助飞机保持稳定的俯仰姿态。在塞斯纳172等小型飞机中，配平通常通过一个手轮或旋钮控制，调整升降舵后缘的配平片。 "配平向下转动"的含义： 在塞斯纳172中，"配平向下转动"（Trim Wheel Forward/Down）通常指飞行员向前推配平手轮（或向下拨动配平开关），目的是让飞机获得低头（Nose Down）趋势。 但题目提到"相当于拉杆的效果"（即机头抬头，Nose Up），这与常规操作相反，可能是表述上的混淆。需明确： 拉杆（Pull Yoke） → 升降舵向上偏转 → 机头抬头。 推杆（Push Yoke） → 升降舵向下偏转 → 机头低头。 配平调整片的运动逻辑： 配平调整片的偏转方向与升降舵相反（通过机械联动实现"反向助力"）。 若需要机头抬头（拉杆效果）： 升降舵向上偏转 → 配平调整片向下偏转（以减轻拉杆力）。 若需要机头低头（推杆效果）： 升降舵向下偏转 → 配平调整片向上偏转（以减轻推杆力）。 题目矛盾点与修正 题目描述"配平向下转动，使得飞机获得相当于拉杆的效果"可能存在以下两种理解： 表述错误：实际应为"配平向上转动"（Trim Wheel Up/Aft），此时配平调整片向下偏转，辅助拉杆（机头抬头）。 特殊操作：若强行"配平向下转动"却要求拉杆效果，则需配平调整片向上偏转（抵消推杆趋势），但这种情况非常规。 常规情况下的正确答案 假设题目意图为"配平调整片如何偏转才能辅助拉杆（机头抬头）"，则： 配平调整片应向下偏转（A选项），带动升降舵向上偏转，实现拉杆效果。 \\[A\\]51、舰载机起飞和着舰时，航空母舰应当？ A、向着风来向停止向前航行 B、向着风来向尽可能高速的向前航行 C、顺着风来向 尽可能高速的向前航行 \\[C\\]52.襟翼、副翼、升降舵的英文是？ A、flap aileron elevator B、wing aileron rudder C、flap aileron rudder 3. 飞行仪表原理与识读	t	2026-07-23 06:51:27.301+00	2026-07-23 06:51:27.301+00
90	姿态仪是用来测量飞机的（ ）？	转弯角	俯仰角和倾斜角	上升角和下降角	B	32	MEDIUM	10	上升角和下降角	t	2026-07-23 06:51:27.301+00	2026-07-23 06:51:27.301+00
91	姿态仪的英文是：	altimeter	heading indicator	attitude indicator	C	32	MEDIUM	10	attitude indicator	t	2026-07-23 06:51:27.302+00	2026-07-23 06:51:27.302+00
92	襟翼的英文是：	rudder	flap	aileron \\[C \\]4、下图的仪表名称是： ![](media/image3.png){width="2.079861111111111in" height="2.079861111111111in"} A. 空速表 B、高度表 C、侧滑仪（转弯协调仪）	B	32	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image3.png) aileron \\[C \\]4、下图的仪表名称是： ![](/uploads/exam-questions/v1.3/image3.png){width="2.079861111111111in" height="2.079861111111111in"} A. 空速表 B、高度表 C、侧滑仪（转弯协调仪）	t	2026-07-23 06:51:27.302+00	2026-07-23 06:51:27.302+00
93	下图的仪表名称是：	垂直速度表	高度表	侧滑仪（转弯协调仪）	A	32	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image4.png) 侧滑仪（转弯协调仪）	t	2026-07-23 06:51:27.303+00	2026-07-23 06:51:27.303+00
94	下图的仪表名称是：	垂直速度表	高度表	空速表	B	32	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image5.png) 空速表	t	2026-07-23 06:51:27.303+00	2026-07-23 06:51:27.303+00
95	下图的仪表名称是：	姿态仪	高度表	航向仪	A	32	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image6.png) 航向仪	t	2026-07-23 06:51:27.304+00	2026-07-23 06:51:27.304+00
96	航向仪中的W指示的是哪个方向：	东	南	西	C	32	MEDIUM	10	西	t	2026-07-23 06:51:27.304+00	2026-07-23 06:51:27.304+00
97	一般表示飞行器速度的单位是（ ）?	马赫	节	千米/小时	A	32	MEDIUM	10	千米/小时	t	2026-07-23 06:51:27.304+00	2026-07-23 06:51:27.304+00
98	空速表的英文是：	airspeed indicator	altimeter	heading indicator	A	32	MEDIUM	10	heading indicator	t	2026-07-23 06:51:27.305+00	2026-07-23 06:51:27.305+00
99	下图的仪表名称是：	高度表	姿态仪	航向仪	C	32	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image7.png) 航向仪	t	2026-07-23 06:51:27.305+00	2026-07-23 06:51:27.305+00
100	副翼的英文是：	rudder	flap	aileron	C	32	MEDIUM	10	aileron	t	2026-07-23 06:51:27.306+00	2026-07-23 06:51:27.306+00
101	高度表的英文是：	airspeed indicator	altimeter	heading indicator	B	32	MEDIUM	10	heading indicator	t	2026-07-23 06:51:27.306+00	2026-07-23 06:51:27.306+00
102	速度换算中 1节（knot）=（ ）公里\\|小时	2	1.732	1.852	C	32	MEDIUM	10	1.852	t	2026-07-23 06:51:27.307+00	2026-07-23 06:51:27.307+00
103	下图的仪表名称是：	空速表	高度表	姿态仪	B	32	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image8.png) 姿态仪	t	2026-07-23 06:51:27.307+00	2026-07-23 06:51:27.307+00
104	当姿态仪显示飞机仰角为10度，这时飞机的状态是？	上升	下降	不确定	C	32	MEDIUM	10	不确定 答案解析：当姿态仪显示飞机仰角为 10 度时，表示飞机的机头相对于地平线抬高了 10 度，即飞机处于机头向上倾斜 10 度的状态。 姿态仪的作用是向飞行员报告飞机相对于地平线的姿态。其原理是利用高速旋转的陀螺仪的定轴性，不论飞机的姿态如何变化，陀螺的定轴性在空间保持相对稳定，从而能够显示出飞机的俯仰（前后倾斜）及偏转（向一侧倾斜）状况。 在飞行中，飞行员需要参考姿态仪等飞行仪表的数据来准确判断飞机的姿态和状态，特别是在无外界视觉参考的仪表飞行或能见度差的情况下，姿态仪是重要的飞行工具。不过，具体的飞行状态还需要结合其他飞行仪表的数据，如空速表、高度表、垂直速率表等进行综合判断。同时，飞机的实际飞行状态还受到多种因素的影响，如飞行速度、大气条件、发动机推力等。 需要注意的是，不同飞机的姿态仪可能会有一些差异，具体的解读还需参考相应飞机的飞行手册和操作指南。如果你正在进行飞行训练或实际飞行，务必遵循专业指导和相关规定，确保飞行安全。	t	2026-07-23 06:51:27.308+00	2026-07-23 06:51:27.308+00
105	飞机在地面时，静压孔堵塞，随着起飞后高度不断增加，空速表的指示是否准确？	准确，空速表不受静压孔堵塞影响	不准确，指示空速小于飞机当前实际空速	不准确，指示空速大于飞机当前实际空速	B	32	MEDIUM	10	不准确，指示空速大于飞机当前实际空速 答案解析：飞机在地面时若静压孔堵塞，起飞后随着高度不断增加，空速表的指示不准确，会出现指示值偏低的现象。 具体原理分析： 静压的作用 空速表的测量基于 "总压 - 静压 = 动压" 的原理，其中静压反映了周围大气的静压（与高度直接相关）。正常情况下，静压孔会实时采集外界静压，确保空速计算准确。 静压孔堵塞后的变化 地面时静压孔堵塞，会 "锁定" 地面的静压值（此时高度低，静压较大）。 起飞后高度升高，外界实际静压随高度增加而降低，但堵塞的静压孔无法感知这一变化，仍向空速表传递地面的高静压值。 对空速指示的影响 空速表计算动压时，会错误地用 "地面高静压" 减去总压（总压随真空速变化），导致计算出的动压偏小，最终显示的表速低于实际表速。高度越高，外界实际静压与堵塞后的 "锁定静压" 差值越大，空速指示的误差就越显著。 因此，静压孔堵塞会导致空速表指示失真，严重影响飞行安全，属于需紧急处理的故障。 \\[B\\]18、转弯侧滑仪指示小飞机右倾，小球偏左，表示飞机（ ）？ A、内侧滑 B、外侧滑 C、无侧滑 答案解析：根据转弯侧滑仪（Turn Coordinator 或 Turn-and-Slip Indicator）的指示： 小飞机右倾（右坡度） → 飞机正在向右倾斜（右转）。 小球偏左 → 表示 外侧滑（外侧滑，即 \\"skid\\"），即飞机的转弯率不足，导致离心力向外侧（左侧）推小球。 内侧滑（Slip） vs. 外侧滑（Skid） 内侧滑（Slip） 小球偏向转弯内侧（如右转时小球偏右）。 原因：方向舵输入过多（如右转时蹬右舵过多），导致飞机"侧向滑动"向内。 修正方法：减少同向舵量（如右转时稍松右舵）。 外侧滑（Skid） 小球偏向转弯外侧（如右转时小球偏右）。 原因：方向舵输入不足（如右转时未蹬够右舵或仍带左舵），导致飞机"向外甩"。 修正方法：增加同向舵量（如右转时增加右舵）。 你的情况：右坡度 + 小球偏右 外侧滑（Skid）：飞机右转，但方向舵不足（或左舵未完全回中），导致离心力向右推小球。 修正方法：轻踩右舵，使小球回中，使转弯协调。 记忆技巧 "小球往哪边偏，就往哪边蹬舵"（偏右→右舵；偏左→左舵）。 "踩小球方向" 来消除侧滑。 \\[A\\]19、飞行中遇到左侧滑，机头（ ）？ A. 左偏B、右偏C、不偏 答案解析：在飞行中遇到左侧滑时，机头应向左偏转（即使用左舵）。 原因分析： 左侧滑（Left Slip）的定义 左侧滑是指飞机的相对气流来自左前方，导致飞机向左下方偏移。 此时，小球在侧滑仪中偏左，表明飞机存在左侧向力不平衡。 修正方法 蹬左舵（左方向舵）：使机头向左偏转，以抵消侧滑。 必要时配合右压盘（右副翼）：如果侧滑是由于坡度不正确（如左坡度过大），需调整横滚姿态。 目标 使小球回到中心（协调飞行），消除侧滑，保持稳定航向。 总结：左侧滑 → 机头向左偏（左舵）右侧滑 → 机头向右偏（右舵） 记忆口诀： "小球往哪跑，舵往哪蹬" （小球偏左 → 左舵；小球偏右 → 右舵）	t	2026-07-23 06:51:27.308+00	2026-07-23 06:51:27.308+00
106	当使用配平给飞机向上配平时升降舵配平调整片向（	下 上	上 下	左 右	A	32	MEDIUM	10	左 右 答案解析：当使用配平给飞机向上配平时，升降舵配平调整片向下偏转，升降舵向上偏转，从而使飞机增加抬头力矩。 原理说明： 配平调整片是附在升降舵后缘的小翼面，其作用是通过产生空气动力来 "带动" 主舵面偏转，减少飞行员操纵力。 当需要向上配平（抬头）时，配平调整片向下偏转，气流冲击调整片产生向上的力，迫使升降舵向上偏转。 升降舵上偏会使流经水平尾翼的气流产生向下的力，根据牛顿第三定律，水平尾翼会受到一个向上的反作用力，形成抬头力矩，使飞机保持抬头姿态。	t	2026-07-23 06:51:27.309+00	2026-07-23 06:51:27.309+00
107	气压高度表的工作原理是基于什么？	测量静压与动压之差	测量静压随高度的变化	测量大气压力随高度的变化	C	32	MEDIUM	10	测量大气压力随高度的变化	t	2026-07-23 06:51:27.31+00	2026-07-23 06:51:27.31+00
108	空速表（ASI）通过测量什么来计算指示空速（IAS）？	静压	动压（全压 - 静压）	外界温度	B	32	MEDIUM	10	外界温度	t	2026-07-23 06:51:27.31+00	2026-07-23 06:51:27.31+00
109	姿态仪（ADI）依靠什么保持稳定以显示飞机的俯仰和滚转？	气压变化	陀螺稳定性	磁感应	B	32	MEDIUM	10	磁感应	t	2026-07-23 06:51:27.311+00	2026-07-23 06:51:27.311+00
110	磁罗盘在飞行中可能出现误差，主要原因是？	温度变化	飞机加速度和转弯时的倾斜	高度变化	B	32	MEDIUM	10	高度变化	t	2026-07-23 06:51:27.311+00	2026-07-23 06:51:27.311+00
111	转弯协调仪（Turn Coordinator）中的小球偏右，飞行员应如何修正？	增加左舵	增加右舵	保持当前舵量	B	32	MEDIUM	10	保持当前舵量	t	2026-07-23 06:51:27.312+00	2026-07-23 06:51:27.312+00
116	逆风飞行会增加还是减小地速( )	增加	无影响	减小	C	33	MEDIUM	10	减小 答案解析：逆风飞行会减小地速。 地速是指飞机相对于地面的实际移动速度，其计算公式为： 地速 = 真空速 ± 风速（顺风时相加，逆风时相减） 当飞机逆风飞行时，风速与飞机的飞行方向相反，会抵消一部分真空速（飞机相对于空气的速度），导致地速降低。例如：若飞机真空速为 500 公里 / 小时，逆风风速为 50 公里 / 小时，其地速则为 450 公里 / 小时（500 - 50）。 这种地速的减小在起飞和降落阶段尤为重要（可缩短滑跑距离），但在巡航阶段可能会增加飞行时间（相同距离下，地速越低，耗时越长）。	t	2026-07-23 06:51:27.314+00	2026-07-23 06:51:27.314+00
117	气象风90度，跑道12/30，航空器在哪条跑道上降落（ ）？	12	30	12/30	A	33	MEDIUM	10	12/30	t	2026-07-23 06:51:27.314+00	2026-07-23 06:51:27.314+00
118	飞机由温暖区域飞入寒冷区域，实际飞行高度会（ ）	高于高度表指示	低于高度表指示	与高度表一直	B	33	MEDIUM	10	与高度表一直 答案解释：飞机由温暖区域飞入寒冷区域时，实际飞行高度会降低。这一现象与大气密度、气压以及飞行中使用的 "气压高度" 计算方式密切相关，具体原理如下： 1. 飞行高度的测量基础：气压高度 飞机的高度表本质上是一个气压计，通过测量周围大气的气压来换算高度（即 "气压高度"）。其换算依据是国际标准大气模型（ISA）： 标准大气中，气压随高度升高而降低，且温度随高度线性递减（每上升 1000 米，温度下降约 6.5℃）。 高度表的读数默认基于这一标准模型，即假设当前大气温度符合标准，通过气压反推高度。 2. 温度变化对实际高度的影响 当飞机从温暖区域进入寒冷区域时： 冷空气密度更高：相同气压下，冷空气的密度比暖空气大（因低温使空气分子间距缩小）。 气压高度与实际高度的偏差： 假设飞机保持高度表显示的 "气压高度" 不变（即气压值不变），但由于冷空气密度更大，实际对应的几何高度（真实高度）会低于气压高度的读数。 简单来说：在相同气压下，冷空气环境中，飞机的实际位置比高度表显示的更低。 3. 举例说明 假设飞机在温暖区域时，高度表显示 10000 米（气压高度），此时实际高度也为 10000 米（符合标准大气）。 当飞入寒冷区域后，大气温度低于标准： 若高度表仍显示 10000 米（气压未变），但因冷空气密度更高，实际几何高度会低于 10000 米（可能仅 9500 米）。 因此，从温暖区域进入寒冷区域时，在高度表读数不变的情况下，飞机的实际飞行高度会降低。这也是飞行员在跨温度区域飞行时需要修正高度表的原因，以避免与地形或其他飞机发生碰撞。	t	2026-07-23 06:51:27.315+00	2026-07-23 06:51:27.315+00
119	（ ）种天气现象被称为航空器的天敌?	雷暴天气	大风天气	雾霾天气	A	33	MEDIUM	10	雾霾天气 答案解释：雷电危害：雷暴中的雷电可能会击中飞机，损坏飞机的电子设备、通讯系统和机身结构等。即使飞机没有被直接击中，雷电产生的强大电磁场也可能会对飞机的电子系统造成干扰和损坏。 强对流影响：雷暴往往伴随着强烈的对流运动，会产生强大的上升气流和下沉气流。飞机在这样的气流中飞行，会受到巨大的垂直冲击力，导致飞行高度突然变化，严重影响飞行安全，甚至可能使飞机失去控制。 冰雹威胁：雷暴天气有时会伴有冰雹，冰雹可能会撞击飞机机身，损坏机翼、风挡玻璃等部件，影响飞机的空气动力学性能和结构完整性。	t	2026-07-23 06:51:27.316+00	2026-07-23 06:51:27.316+00
120	某机场公布的修正海压为1018,场压为1008，则该机场的机场标高为（	275	280	290	A	33	MEDIUM	10	290 答案解释：根据修正海平面气压（QNH）、场面气压（QFE）与机场标高的关系： 气压差每 1hPa 对应约 8.25 米的高度差（近地面近似关系），因此机场标高（米）=（QNH - QFE）×8.25。 已知 QNH=1018hPa，QFE=1008hPa，气压差为 10hPa，因此机场标高（米）=10×8.25=82.5 米。换算为英尺（1 米≈3.28084 英尺）：82.5×3.28084≈270 英尺。	t	2026-07-23 06:51:27.316+00	2026-07-23 06:51:27.316+00
121	当风的分量中有顶风时，则飞机的真空速比地速？	小	大	一样	B	33	MEDIUM	10	一样 答案解析：当风的分量中有顶风时，飞机的真空速比地速大。 真空速是指飞机相对于空气的运动速度，而地速是飞机相对于地面的运动速度。 顶风会阻碍飞机向前移动，使得飞机相对于地面的移动速度（地速）降低。但飞机发动机产生的动力使得飞机在空气中的运动速度（真空速）不变。 举个例子，假设飞机的真空速是 500 千米/小时，顶风风速为 100 千米/小时，那么此时飞机的地速就是 500 - 100 = 400 千米/小时。 再比如，如果真空速是 600 千米/小时，顶风风速为 200 千米/小时，地速就变为 600 - 200 = 400 千米/小时。 所以，只要有风的分量中有顶风，飞机的真空速就会大于地速。	t	2026-07-23 06:51:27.317+00	2026-07-23 06:51:27.317+00
122	积雨云（Cb）对飞行最危险的影响是？	导致能见度降低	引发强烈颠簸、雷击和冰雹	增加燃油消耗	B	33	MEDIUM	10	增加燃油消耗	t	2026-07-23 06:51:27.317+00	2026-07-23 06:51:27.317+00
123	在逆温层（Inversion Layer）中飞行，容易遇到什么现象？	强烈上升气流	低空风切变或雾的形成	晴空湍流（CAT） 在逆温层（Inversion Layer）中飞行时，由于温度随高度增加而上升（与正常大气情况相反），容易遇到以下现象： 1\\. 湍流与颠簸（Turbulence） 晴空湍流（CAT）：逆温层附近易形成风切变（风速/风向突变），导致飞机突然颠簸。 机械湍流：若逆温层下方有地形或障碍物，气流受阻后可能在逆温层底部形成乱流。 2\\. 能见度降低（Visibility Reduction） 雾或霾（Fog/Haze）：逆温层阻碍空气垂直运动，使水汽、污染物（如烟尘）积聚在低空，导致能见度下降。 平流雾（Advection Fog）：暖湿空气流经冷地表时，在逆温层下易形成持续雾层。 3\\. 飞机性能影响 异常密度高度（Density Altitude）：逆温层中空气密度可能突然变化，影响升力或发动机效率（如螺旋桨飞机推力下降）。 空速表误差：温度梯度变化可能导致皮托管（Pitot Tube）测量误差。 4\\. 积冰风险（Icing） 过冷水滴（Supercooled Water Droplets）：逆温层可能夹带未冻结的液态水，飞机穿越时易发生机翼或发动机积冰（尤其在温度接近0℃时）。 5\\. 异常声音传播 地面噪音反射：逆温层像"盖子"一样反射声音，可能导致地面噪音（如发动机声）在特定高度异常清晰。	C	33	MEDIUM	10	晴空湍流（CAT） 在逆温层（Inversion Layer）中飞行时，由于温度随高度增加而上升（与正常大气情况相反），容易遇到以下现象： 1\\. 湍流与颠簸（Turbulence） 晴空湍流（CAT）：逆温层附近易形成风切变（风速/风向突变），导致飞机突然颠簸。 机械湍流：若逆温层下方有地形或障碍物，气流受阻后可能在逆温层底部形成乱流。 2\\. 能见度降低（Visibility Reduction） 雾或霾（Fog/Haze）：逆温层阻碍空气垂直运动，使水汽、污染物（如烟尘）积聚在低空，导致能见度下降。 平流雾（Advection Fog）：暖湿空气流经冷地表时，在逆温层下易形成持续雾层。 3\\. 飞机性能影响 异常密度高度（Density Altitude）：逆温层中空气密度可能突然变化，影响升力或发动机效率（如螺旋桨飞机推力下降）。 空速表误差：温度梯度变化可能导致皮托管（Pitot Tube）测量误差。 4\\. 积冰风险（Icing） 过冷水滴（Supercooled Water Droplets）：逆温层可能夹带未冻结的液态水，飞机穿越时易发生机翼或发动机积冰（尤其在温度接近0℃时）。 5\\. 异常声音传播 地面噪音反射：逆温层像"盖子"一样反射声音，可能导致地面噪音（如发动机声）在特定高度异常清晰。	t	2026-07-23 06:51:27.318+00	2026-07-23 06:51:27.318+00
124	飞机在结冰条件下飞行，最容易在哪个部位积冰？	发动机尾喷口	机翼前缘、空速管和风挡	起落架轮胎	B	33	MEDIUM	10	起落架轮胎	t	2026-07-23 06:51:27.318+00	2026-07-23 06:51:27.318+00
125	低空风切变（Low-Level Wind Shear）对飞机起降的主要危害是？	空速突然变化，导致升力不足或失控	增加燃油消耗	影响导航系统精度	A	33	MEDIUM	10	影响导航系统精度	t	2026-07-23 06:51:27.319+00	2026-07-23 06:51:27.319+00
126	晴空湍流（CAT）通常发生在？	积雨云内部	高空急流（Jet Stream）附近	地面附近	B	33	MEDIUM	10	地面附近	t	2026-07-23 06:51:27.319+00	2026-07-23 06:51:27.319+00
127	雾（Fog）对飞行的影响主要是？	增加飞机阻力	降低能见度，影响起降安全	导致仪表误差	B	33	MEDIUM	10	导致仪表误差	t	2026-07-23 06:51:27.32+00	2026-07-23 06:51:27.32+00
128	雷暴（Thunderstorm）区域飞行的最大风险是？	燃油结冰	强烈颠簸、闪电和冰雹	发动机过热	B	33	MEDIUM	10	发动机过热	t	2026-07-23 06:51:27.32+00	2026-07-23 06:51:27.32+00
129	高空急流（Jet Stream）对长途飞行的影响是？	增加飞机结构负荷	顺风飞行节省燃油，逆风增加飞行时间	导致通讯系统失效	B	33	MEDIUM	10	导致通讯系统失效	t	2026-07-23 06:51:27.321+00	2026-07-23 06:51:27.321+00
130	火山灰云（Volcanic Ash）对飞机的危害不包括？	发动机吸入导致熄火	磨损飞机表面和风挡	提高燃油燃烧效率	C	33	MEDIUM	10	提高燃油燃烧效率	t	2026-07-23 06:51:27.321+00	2026-07-23 06:51:27.321+00
132	采用单发右旋螺旋桨发动机的飞机在起飞前滑跑时易（）。	向左偏转	向右偏转	无偏转	A	34	MEDIUM	10	无偏转	t	2026-07-23 06:51:27.322+00	2026-07-23 06:51:27.322+00
133	高度越高相同表速下真空速越( ) ？	大	小	不变	A	34	MEDIUM	10	不变 答案解析：高度越高，在相同表速下，真空速越大。 这一现象与大气密度随高度的变化密切相关，具体原理如下： 表速（指示空速）：飞机通过空速管测量气流的动压（空气相对运动产生的压力），并换算成表速。其数值主要反映气流对飞机的作用力（如升力），与大气密度直接相关。 真空速：飞机相对于空气的真实运动速度，即实际飞行速度。 随着高度升高，大气密度逐渐降低： 在相同表速下（动压相同），由于高空空气稀薄（密度小），飞机需要更高的真实速度（真空速）才能产生与低空相同的动压。例如，表速保持 300 公里 / 小时时，在 10000 米高空的真空速可能达到 500 公里 / 小时以上，远高于低空的真空速。 因此，高度越高，相同表速对应的真空速越大。这也是高空飞行时，飞机实际飞行速度（真空速）远大于表速的原因。	t	2026-07-23 06:51:27.322+00	2026-07-23 06:51:27.322+00
134	飞机降落是逆风还是顺风( )？	顺风	逆风	都可以	B	34	MEDIUM	10	都可以 答案解析：逆风降落是飞机着陆的标准操作，其核心目的是通过利用相对风速提升安全性和操控效率，而顺风降落仅在严格限制下作为应急选项，并非常规操作。 \\[A\\]4、 ka50项目中的直升机是否受地面效应的影响( )？ A. 不受 B、受 C、不一定	t	2026-07-23 06:51:27.323+00	2026-07-23 06:51:27.323+00
136	右转螺旋桨飞机，螺旋桨滑流使飞机有向什么方向转动的趋势?（ ）	绕立轴向右偏转，绕纵轴向左滚转	绕立轴向左偏转，绕纵轴向右滚转	绕立轴向左偏转，绕纵轴向左滚转 \\[D\\]7、机场的海拔越高，飞机起飞重量相同的情况下，起飞的表速（ ），地速（ ） A. 越大 越大 B、越小 越小 C、不变 越小 D、不变 越大	C	34	MEDIUM	10	绕立轴向左偏转，绕纵轴向左滚转 \\[D\\]7、机场的海拔越高，飞机起飞重量相同的情况下，起飞的表速（ ），地速（ ） A. 越大 越大 B、越小 越小 C、不变 越小 D、不变 越大	t	2026-07-23 06:51:27.324+00	2026-07-23 06:51:27.324+00
137	飞机是靠（ ）产生升力的?	机翼	发动机	尾翼	A	34	MEDIUM	10	尾翼	t	2026-07-23 06:51:27.324+00	2026-07-23 06:51:27.324+00
138	飞机能在太空中飞行吗（ ）?	能，只能在地球的大气层内飞行	能	不能，因为发动机效率不高	A	34	MEDIUM	10	不能，因为发动机效率不高	t	2026-07-23 06:51:27.325+00	2026-07-23 06:51:27.325+00
140	升力来自于根据机翼的设计特点，其产生的（ ）？	机翼上下表面的正压强	机翼下表面的负压和上表面的正压	机翼下表面的正压和上表面的负压	C	34	MEDIUM	10	机翼下表面的正压和上表面的负压 答案解析：升力的产生与机翼的设计特点密切相关，主要基于伯努利原理和牛顿第三定律，具体可从机翼的以下设计特点及其作用来理解： 1. 机翼的翼型设计（流线型与上下表面不对称） 机翼通常采用上凸下平（或下凹）的流线型翼型： 气流流经机翼上表面时，路径较长且弯曲，流速加快（根据伯努利原理，流体流速越快，压强越小），因此上表面形成低压区。 气流流经机翼下表面时，路径较短且平缓，流速较慢，形成高压区。 这种上下表面的压强差会产生一个向上的合力，即升力的主要来源。 2. 机翼的迎角（与气流的夹角） 机翼设计中，通过调整迎角（机翼弦线与相对气流的夹角）可进一步增强升力： 当迎角为正时（机翼前缘略高于后缘），气流冲击下表面会产生向上的反作用力（牛顿第三定律：力的作用是相互的），这部分力也是升力的重要组成部分。 适当增大迎角可增加上下表面的压强差和下表面的反作用力，但迎角过大会导致气流分离，升力骤降（失速），因此机翼设计会限定安全迎角范围。 3. 机翼的面积与展弦比 机翼面积越大，与气流接触的面积越广，能产生的压强差和反作用力也越大，升力随之增加（升力公式中升力与机翼面积成正比）。 展弦比（机翼展长与弦长的比值）影响升力效率：大展弦比机翼（如滑翔机）升力系数更高，适合低速飞行；小展弦比机翼（如战斗机）则更适合高速飞行。 综上，机翼通过翼型的压强差、迎角产生的反作用力以及面积和展弦比的优化，共同形成了向上的升力，使飞机能够克服重力升空并保持飞行。 6. 机场设施，陆空通话	t	2026-07-23 06:51:27.326+00	2026-07-23 06:51:27.326+00
142	RUNWAY15表示的是？	15号滑行道	15号停机位	15号跑道	C	35	MEDIUM	10	15号跑道 答案解析：相关术语： 跑道：Runway 停机坪：Apron (或 Ramp) 滑行道中线灯：Taxiway Centerline Lights 快速出口滑行道：High-Speed Taxiway (或 Rapid Exit Taxiway) 例句： \\"Follow Taxiway A to Runway 36L.\\" （沿滑行道A前往36L跑道。）	t	2026-07-23 06:51:27.327+00	2026-07-23 06:51:27.327+00
143	以下不属于机场"滑行道"（Taxiway）特点的是（）？	滑行道上的标志都是黄色的	滑行道的宽度由使用机场最大的飞机的轮距宽度决定	飞机可以在滑行道上起飞或着陆	C	35	MEDIUM	10	飞机可以在滑行道上起飞或着陆	t	2026-07-23 06:51:27.327+00	2026-07-23 06:51:27.327+00
144	图中设施（大型金属框架）的作用是？	气象监测	进近灯光系统	雷达监控滑行道	B	35	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image9.png) 雷达监控滑行道 解析：航向台（Localizer）提供跑道水平引导信号，频率108.10-111.95 MHz。	t	2026-07-23 06:51:27.328+00	2026-07-23 06:51:27.328+00
145	飞行员通话说\\"Request taxi to holding point Runway	申请起飞许可	请求滑行至18号跑道等待点	询问天气情况	B	35	MEDIUM	10	询问天气情况 解析：标准滑行请求用语，塔台会回复滑行路线（如\\"Taxi via A, B\\"）。	t	2026-07-23 06:51:27.328+00	2026-07-23 06:51:27.328+00
146	飞行员通话说\\"Mayday, Mayday, engine	询问航班号	指挥紧急着陆并清空跑道	提供天气预报	B	35	MEDIUM	10	提供天气预报 解析：\\"Mayday\\"是最高等级遇险信号，需立即启动应急程序。	t	2026-07-23 06:51:27.329+00	2026-07-23 06:51:27.329+00
141	劫机的应答机编码为（ ），航空器遇险应答机编码为（ )	7600 7500 7700	7500 7600 7700	7500 7700 7600	C	35	MEDIUM	10	7500 7700 7600	t	2026-07-23 06:51:27.326+00	2026-07-26 05:00:42.628377+00
147	图中红色框中设备的功能是？	给飞机加油	紧急拦停冲出跑道的飞机	测量跑道摩擦系数	B	35	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image10.png) 测量跑道摩擦系数 解析：EMAS（工程材料拦阻系统）通过可压碎材料减速飞机。	t	2026-07-23 06:51:27.329+00	2026-07-23 06:51:27.329+00
148	塔台指令\\"Cleared for the ILS approach Runway 27R\\"表示？	允许目视进近	允许按ILS仪表进近27R跑道	保持盘旋等待	B	35	MEDIUM	10	保持盘旋等待 解析：ILS进近需严格跟随航向道/下滑道信号。 7. 基础领航知识，机场标识及灯光	t	2026-07-23 06:51:27.33+00	2026-07-23 06:51:27.33+00
149	大型客机使用哪些导航方式( )？	惯性导航、无线电、GPS	地形匹配导航、无线电、GPS	星空导航、罗盘导航、GPS	A	36	MEDIUM	10	星空导航、罗盘导航、GPS	t	2026-07-23 06:51:27.33+00	2026-07-23 06:51:27.33+00
150	雷达是靠（ ）来探测到飞机的?	微波	无线电波	声波	B	36	MEDIUM	10	声波	t	2026-07-23 06:51:27.331+00	2026-07-23 06:51:27.331+00
151	人类用来探测和发现飞机的主要仪器是（ ）?	雷达	声纳	红外线	A	36	MEDIUM	10	红外线	t	2026-07-23 06:51:27.331+00	2026-07-23 06:51:27.331+00
152	至少( )颗卫星 才能给gps提供三维位置信息？	2	3	4	C	36	MEDIUM	10	4	t	2026-07-23 06:51:27.331+00	2026-07-23 06:51:27.331+00
153	如果跑道磁方向为268°，那么该跑道的号码为（ ）？	270	27	027	B	36	MEDIUM	10	027	t	2026-07-23 06:51:27.332+00	2026-07-23 06:51:27.332+00
154	跑道中线灯从最后（ ）米开始由白色变为红白相间，最后（	800 200	700 150	900 300	C	36	MEDIUM	10	900 300	t	2026-07-23 06:51:27.332+00	2026-07-23 06:51:27.332+00
155	风向袋吹平时的风速是（ ）？	10-12m/s	7-8m/s	5-6m/s	A	36	MEDIUM	10	5-6m/s	t	2026-07-23 06:51:27.332+00	2026-07-23 06:51:27.332+00
156	哪个速度为起飞安全速度（ ）	V2	V1	VR	A	36	MEDIUM	10	VR 答案解析：起飞安全速度（通常称为 V₂速度）是航空器在起飞阶段的一个关键速度，确保即使在单发失效的情况下，飞机也能保持足够的爬升性能。具体定义和数值因机型、重量、构型（如襟翼设定）和环境条件（如海拔、温度）而异，但以下是通用原则： 1. V₂的定义 V₂ 是起飞安全速度，指在起飞过程中，飞机达到 离地高度35英尺（10.7米） 时必须保持的最小速度，以确保：足够的爬升梯度（通常单发失效时至少 2.4%，双发以上飞机）。 操纵性和稳定性（高于失速速度的安全余量）。 2. 相关速度 V₁（决断速度）：起飞过程中若发动机失效，在此速度前可中止起飞，超过则继续起飞。 Vᵣ（抬轮速度）：飞行员开始拉杆使机头抬离跑道的速度。 V₂：离地35英尺时的目标速度，通常为 1.2倍失速速度（Vₛ） 或更高（具体由飞机制造商计算）。 3. 典型数值示例 波音737：V₂约为 130--150节（视重量和构型而定）。 空客A320：V₂约 140--160节。 小型通用航空飞机：可能低至 60--80节。 4. 法规依据 FAA/ICAO/EASA 要求：V₂必须确保飞机以最大起飞重量（MTOW）在单发失效时满足爬升梯度要求（如 FAR 25.121）。 5. 飞行员操作 飞行员根据《快速参考手册》（QRH）或飞行管理计算机（FMC）提供的速度卡计算V₂，考虑：跑道长度、坡度、风、温度、气压。如需具体机型的精确数值，需参考该机型的飞行手册或性能图表。	t	2026-07-23 06:51:27.333+00	2026-07-23 06:51:27.333+00
157	下图中表示该飞机位于（	停机位 跑道2L	滑行道 滑行道20R	滑行道 跑道20R或2L外	C	36	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image11.png) 滑行道 跑道20R或2L外	t	2026-07-23 06:51:27.334+00	2026-07-23 06:51:27.334+00
158	精密进近航道指示器"PAPI"两红两白代表（）？	飞行高度过低	飞行高度过高	飞行高度正常	C	36	MEDIUM	10	飞行高度正常 答案解析：PAPI 灯光示意图 飞行员视角（进近时）： □ □ ■ ■ （白）（白）（红）（红） （注：□=白色灯光，■=红色灯光） "两红两白"的含义 1.正确下滑道（On Glidepath） 灯光显示：2白 + 2红 意义：飞机正处于 3°标准下滑道（或机场设定的特定角度）。 飞行员操作：保持当前俯仰姿态。 2.原理图解 PAPI由4组灯具组成，通过红/白灯光组合指示飞机相对于下滑道的高低： 白色灯光：飞机 高于 下滑道（光线向上照射）。 红色灯光：飞机 低于 下滑道（光线向下照射）。 "两红两白"是理想状态，表示飞机恰好在上下灯光的临界位置（即下滑道上）。 完整PAPI灯光解读表 灯光组合 飞机位置 飞行员动作 □□□□ 远高于下滑道 大幅下降 □□□■ 稍高于下滑道 轻微下降 □□■■ 正确下滑道（两白两红） 保持姿态 □■■■ 稍低于下滑道 轻微上升 ■■■■ 远低于下滑道 立即上升（可能触地风险）	t	2026-07-23 06:51:27.334+00	2026-07-23 06:51:27.334+00
159	精密进近坡度指示器（PAPI）为四个灯具安放在一排，通常位于跑道左侧，如果航空器高度略低，则只有最左边一盏灯为（	绿色、黄色	白色、红色	红色、白色	B	36	MEDIUM	10	红色、白色	t	2026-07-23 06:51:27.335+00	2026-07-23 06:51:27.335+00
160	在一个机场的同一条跑道上，如果一端的标记为"15"，那么在另一端跑道的标记是（	15	24	33	C	36	MEDIUM	10	33	t	2026-07-23 06:51:27.335+00	2026-07-23 06:51:27.335+00
161	航向330是哪个方向？	西北	西南	东北	A	36	MEDIUM	10	东北	t	2026-07-23 06:51:27.335+00	2026-07-23 06:51:27.335+00
162	飞机在地图上用磁航向（MH）飞行时，参考的基准是？	地理北极	磁北极	机场跑道方向	B	36	MEDIUM	10	机场跑道方向 解析：磁航向以磁北极（Magnetic North）为基准，与地理北极存在磁差（Variation）。	t	2026-07-23 06:51:27.336+00	2026-07-23 06:51:27.336+00
163	五边进近（Final Approach）中，飞机通常保持的下滑角度是？	1°	3°	5°	B	36	MEDIUM	10	5° 解析：标准下滑角为3°，确保稳定下降且避免擦尾。	t	2026-07-23 06:51:27.336+00	2026-07-23 06:51:27.336+00
164	飞机在飞行中测量空速（Airspeed）的仪器是？	高度表	空速表	陀螺仪	B	36	MEDIUM	10	陀螺仪 解析：空速表通过皮托管（Pitot Tube）测量动压和静压计算空速。	t	2026-07-23 06:51:27.337+00	2026-07-23 06:51:27.337+00
165	以下哪种云对飞行威胁最大？	层云（Stratus）	积雨云（Cumulonimbus）	高积云（Altocumulus）	B	36	MEDIUM	10	高积云（Altocumulus） 解析：积雨云伴随湍流、积冰、雷暴，严禁穿越。	t	2026-07-23 06:51:27.337+00	2026-07-23 06:51:27.337+00
166	飞行中"磁差（Variation）"是指？	磁航向与真航向的夹角	磁北极与地理北极的偏差角	飞机俯仰角的变化	B	36	MEDIUM	10	飞机俯仰角的变化 解析：磁差因地磁场变化而异，需在航图中修正。	t	2026-07-23 06:51:27.337+00	2026-07-23 06:51:27.337+00
167	飞机在跑道上逆风起飞的好处是？	减少发动机噪音	增加升力并缩短起飞距离	节省燃油	B	36	MEDIUM	10	节省燃油 解析：逆风增加相对空速，提升机翼升力效率。	t	2026-07-23 06:51:27.338+00	2026-07-23 06:51:27.338+00
168	国际标准大气（ISA）下，海平面温度是多少？	0°C	15°C	25°C	B	36	MEDIUM	10	25°C 解析：ISA定义海平面温度为15°C，气压1013.25 hPa。	t	2026-07-23 06:51:27.338+00	2026-07-23 06:51:27.338+00
169	目视飞行规则（VFR）的基本要求是？	全程依赖仪表导航	保持目视参考地面/云层	仅限夜间飞行	B	36	MEDIUM	10	仅限夜间飞行 解析：VFR要求飞行员能见度良好，保持目视避障。 8. 夜间灯光标识，航空生理学	t	2026-07-23 06:51:27.339+00	2026-07-23 06:51:27.339+00
171	夜航时，发现远处一加飞机两侧的航灯为左绿右红，则（）	和自己同向而行	不能判断	和自己相向而行	C	37	MEDIUM	10	和自己相向而行	t	2026-07-23 06:51:27.34+00	2026-07-23 06:51:27.34+00
173	飞行员在缺氧初期最可能出现的症状是？	手脚发冷	欣快感和判断力下降	剧烈头痛	B	37	MEDIUM	10	剧烈头痛 解析：缺氧早期症状类似醉酒，易被忽视（需在5000英尺以上用氧）。	t	2026-07-23 06:51:27.341+00	2026-07-25 04:53:24.433792+00
172	图中飞机左翼尖的红色灯作用是？	照明驾驶舱	航行灯（左红右绿尾白）	警告鸟类	B	37	MEDIUM	10	![解析图片](/uploads/exam-questions/v1.3/image12.png) 警告鸟类 解析：位置及颜色：顺着飞机飞行的方向看去，左翼尖上有红灯，右翼尖上有绿灯，垂尾顶端则为白灯。简单地讲就是左红、右绿、尾白。之所以选择红、绿、白三种颜色，是因为它们在漆黑的夜里非常醒目，而且相互之间的差别很大，不会混淆。三盏灯可以连续燃亮，也可以间隙燃亮。夜间航行灯左红右绿，便于判断飞机朝向（记忆口诀：\\"红酒在左\\"）。	t	2026-07-23 06:51:27.34+00	2026-07-26 05:04:16.965241+00
135	采用襟翼的目的是为了 (       )。	改变俯仰状态	减小阻力	增加升力	C	34	MEDIUM	10	增加升力	t	2026-07-23 06:51:27.323+00	2026-07-26 04:52:14.323045+00
139	如果某机型襟翼放下时的最小失速速度为120节，该飞机襟翼收上，空速300节是否有可能会失速。（ ）	不会	会	不知道	A	34	MEDIUM	10	不知道 答案解析：失速速度与襟翼状态： 问题给出襟翼放下时的最小失速速度为120节。当襟翼放下时，机翼升力系数增加，失速速度降低（即最小失速速度出现在襟翼放下状态）。 当襟翼收上时，机翼升力系数减小，失速速度会高于襟翼放下时的值。例如，襟翼收上时的失速速度通常比襟翼放下时高20-30%（具体取决于机型），保守估计可能在144节以上（120节 × 1.2）。 因此，襟翼收上时的失速速度远低于300节（144节 \\< 300节）。 失速发生的条件： 失速取决于空速和迎角（angle of attack）。当空速高于当前配置的失速速度，且迎角未超过临界迎角时，飞机不会失速。 在正常飞行中，300节空速远高于襟翼收上时的失速速度（估计约144节以上），且此时迎角通常较小（如巡航或平飞状态），因此不会失速。 理论上，如果飞行员进行极端机动（如高速下急剧拉杆导致迎角过大），即使高空速也可能失速（称为"高速失速"），但这种情况非常罕见，且问题未提及异常操作或机动，故不考虑。 结论： 基于标准航空原理： 襟翼收上时的失速速度高于襟翼放下时的120节（估计约144-150节）。 300节空速远高于襟翼收上失速速度，且在正常飞行条件下迎角可控。 因此，飞机襟翼收上、空速300节时不会失速。	t	2026-07-23 06:51:27.325+00	2026-07-26 05:00:58.040098+00
37	在我国，正规的模拟飞行各类赛事官方主办单位为中国航空运动协会，中国航协的缩写是（ ）	AOPA	ASFC	FAA	B	30	MEDIUM	10	FAA	t	2026-07-23 06:51:27.273+00	2026-07-26 05:01:24.127523+00
23	飞机按用途可分为（ ）两大类?	军用飞机和民用飞机	运动类飞机和运输飞机	通航飞机和作战飞机	A	30	MEDIUM	10	通航飞机和作战飞机	t	2026-07-23 06:51:27.266+00	2026-07-26 05:12:36.773995+00
\.


--
-- Data for Name: exam_results; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.exam_results (id, attempt_id, question_id, selected_option, is_correct, points_earned, time_spent) FROM stdin;
211	23	14	B	f	0	\N
212	23	23	C	f	0	\N
213	23	30	C	f	0	\N
214	23	40	C	f	0	\N
215	23	71	B	t	10	\N
216	23	72	C	f	0	\N
217	23	115	B	t	10	\N
218	23	123	C	t	10	\N
219	23	137	B	f	0	\N
220	23	163	B	t	10	\N
221	25	8	C	t	10	\N
222	25	16	A	t	10	\N
223	25	30	C	f	0	\N
224	25	50	B	t	10	\N
225	25	66	B	t	10	\N
226	25	72	A	t	10	\N
227	25	75	B	t	10	\N
228	25	88	A	t	10	\N
229	25	111	A	f	0	\N
230	25	140	C	t	10	\N
231	24	47	\N	f	0	\N
232	24	60	\N	f	0	\N
233	24	64	\N	f	0	\N
234	24	94	\N	f	0	\N
235	24	106	\N	f	0	\N
236	24	115	\N	f	0	\N
237	24	121	\N	f	0	\N
238	24	137	\N	f	0	\N
239	24	138	\N	f	0	\N
240	24	139	\N	f	0	\N
241	26	10	A	t	10	\N
242	26	21	A	t	10	\N
243	26	31	C	t	10	\N
244	26	56	A	t	10	\N
245	26	75	B	t	10	\N
246	26	87	B	t	10	\N
247	26	108	B	t	10	\N
248	26	119	A	t	10	\N
249	26	145	A	f	0	\N
250	26	162	A	f	0	\N
251	27	4	C	t	10	\N
252	27	40	A	t	10	\N
253	27	61	B	t	10	\N
254	27	96	A	f	0	\N
255	27	104	A	f	0	\N
256	27	131	B	t	10	\N
257	27	133	B	f	0	\N
258	27	140	B	f	0	\N
259	27	151	A	t	10	\N
260	27	168	B	t	10	\N
261	29	10	A	t	10	\N
262	29	19	B	t	10	\N
263	29	20	B	t	10	\N
264	29	23	A	t	10	\N
265	29	42	B	t	10	\N
266	29	76	A	f	0	\N
267	29	81	C	t	10	\N
268	29	84	C	t	10	\N
269	29	110	B	t	10	\N
270	29	131	B	t	10	\N
271	30	21	A	t	10	\N
272	30	38	A	t	10	\N
273	30	47	B	t	10	\N
274	30	84	C	t	10	\N
275	30	87	B	t	10	\N
276	30	108	B	t	10	\N
277	30	116	A	f	0	\N
278	30	159	B	t	10	\N
279	30	162	B	t	10	\N
280	30	165	B	t	10	\N
281	31	45	B	t	10	\N
282	31	52	B	t	10	\N
283	31	65	A	t	10	\N
284	31	67	A	t	10	\N
285	31	92	B	t	10	\N
286	31	95	A	t	10	\N
287	31	109	B	t	10	\N
288	31	120	B	f	0	\N
289	31	141	A	f	0	\N
290	31	158	C	t	10	\N
291	32	23	A	t	10	\N
292	32	31	C	t	10	\N
293	32	48	B	t	10	\N
294	32	85	C	t	10	\N
295	32	90	B	t	10	\N
296	32	128	B	t	10	\N
297	32	134	B	t	10	\N
298	32	137	A	t	10	\N
299	32	143	A	f	0	\N
300	32	164	B	t	10	\N
301	33	17	A	t	10	\N
302	33	31	C	t	10	\N
303	33	42	A	f	0	\N
304	33	45	B	t	10	\N
305	33	58	C	t	10	\N
306	33	112	B	t	10	\N
307	33	130	C	t	10	\N
308	33	141	B	f	0	\N
309	33	158	C	t	10	\N
310	33	166	A	f	0	\N
311	36	20	B	t	10	\N
312	36	32	A	t	10	\N
313	36	34	B	t	10	\N
314	36	40	A	t	10	\N
315	36	65	A	t	10	\N
316	36	89	B	f	0	\N
317	36	99	B	f	0	\N
318	36	103	A	f	0	\N
319	36	116	A	f	0	\N
320	36	155	A	t	10	\N
321	34	1	C	t	10	\N
322	34	11	C	t	10	\N
323	34	30	B	t	10	\N
324	34	52	B	t	10	\N
325	34	72	A	t	10	\N
326	34	78	C	t	10	\N
327	34	93	B	f	0	\N
328	34	113	A	f	0	\N
329	34	145	B	t	10	\N
330	34	160	C	t	10	\N
331	37	7	B	t	10	\N
332	37	22	C	t	10	\N
333	37	59	A	t	10	\N
334	37	97	A	t	10	\N
335	37	127	B	t	10	\N
336	37	150	B	t	10	\N
337	37	166	B	t	10	\N
338	37	169	B	t	10	\N
339	37	171	C	t	10	\N
340	37	172	B	t	10	\N
341	38	12	C	t	10	\N
342	38	51	A	t	10	\N
343	38	76	C	t	10	\N
344	38	95	C	f	0	\N
345	38	116	A	f	0	\N
346	38	128	B	t	10	\N
347	38	130	C	t	10	\N
348	38	138	A	t	10	\N
349	38	152	C	t	10	\N
350	38	157	A	f	0	\N
351	39	7	B	t	10	\N
352	39	29	B	t	10	\N
353	39	40	A	t	10	\N
354	39	47	B	t	10	\N
355	39	56	A	t	10	\N
356	39	60	B	t	10	\N
357	39	61	A	f	0	\N
358	39	91	B	f	0	\N
359	39	133	A	t	10	\N
360	39	163	B	t	10	\N
361	41	25	B	t	10	\N
362	41	39	B	t	10	\N
363	41	43	C	t	10	\N
364	41	61	B	t	10	\N
365	41	73	C	t	10	\N
366	41	105	B	t	10	\N
367	41	109	B	t	10	\N
368	41	138	C	f	0	\N
369	41	147	B	t	10	\N
370	41	148	B	t	10	\N
371	42	10	A	t	10	\N
372	42	22	C	t	10	\N
373	42	56	A	t	10	\N
374	42	108	B	t	10	\N
375	42	109	B	t	10	\N
376	42	117	A	t	10	\N
377	42	125	A	t	10	\N
378	42	129	B	t	10	\N
379	42	136	A	f	0	\N
380	42	140	C	t	10	\N
381	43	1	C	t	10	\N
382	43	26	A	t	10	\N
383	43	77	B	t	10	\N
384	43	85	C	t	10	\N
385	43	93	C	f	0	\N
386	43	111	B	t	10	\N
387	43	115	B	t	10	\N
388	43	147	C	f	0	\N
389	43	158	C	t	10	\N
390	43	163	B	t	10	\N
391	40	4	C	t	10	\N
392	40	25	B	t	10	\N
393	40	31	C	t	10	\N
394	40	46	B	t	10	\N
395	40	107	C	t	10	\N
396	40	114	B	t	10	\N
397	40	132	A	t	10	\N
398	40	137	A	t	10	\N
399	40	142	C	t	10	\N
400	40	156	A	t	10	\N
401	44	6	C	t	10	\N
402	44	8	C	t	10	\N
403	44	25	B	t	10	\N
404	44	26	A	t	10	\N
405	44	32	A	t	10	\N
406	44	33	B	t	10	\N
407	44	55	C	t	10	\N
408	44	58	C	t	10	\N
409	44	60	B	t	10	\N
410	44	170	C	t	10	\N
411	47	1	C	t	10	\N
412	47	13	B	t	10	\N
413	47	74	A	f	0	\N
414	47	90	B	t	10	\N
415	47	91	C	t	10	\N
416	47	100	C	t	10	\N
417	47	114	B	t	10	\N
418	47	126	B	t	10	\N
419	47	132	A	t	10	\N
420	47	142	A	f	0	\N
421	46	24	A	t	10	\N
422	46	64	C	f	0	\N
423	46	68	B	t	10	\N
424	46	71	B	t	10	\N
425	46	73	C	t	10	\N
426	46	82	C	t	10	\N
427	46	100	B	f	0	\N
428	46	117	A	t	10	\N
429	46	153	B	t	10	\N
430	46	167	B	t	10	\N
431	45	30	B	t	10	\N
432	45	48	A	f	0	\N
433	45	59	A	t	10	\N
434	45	100	A	f	0	\N
435	45	114	B	t	10	\N
436	45	138	C	f	0	\N
437	45	139	A	t	10	\N
438	45	142	C	t	10	\N
439	45	151	A	t	10	\N
440	45	168	B	t	10	\N
441	48	43	C	t	10	\N
442	48	45	A	f	0	\N
443	48	56	A	t	10	\N
444	48	62	B	t	10	\N
445	48	90	B	t	10	\N
446	48	111	B	t	10	\N
447	48	129	B	t	10	\N
448	48	141	B	f	0	\N
449	48	167	B	t	10	\N
450	48	171	C	t	10	\N
451	52	46	B	t	10	\N
452	52	48	B	t	10	\N
453	52	60	B	t	10	\N
454	52	63	B	f	0	\N
455	52	73	C	t	10	\N
456	52	74	A	f	0	\N
457	52	81	A	f	0	\N
458	52	121	B	t	10	\N
459	52	131	B	t	10	\N
460	52	135	C	t	10	\N
461	50	6	C	t	10	\N
462	50	15	A	t	10	\N
463	50	19	B	t	10	\N
464	50	23	A	t	10	\N
465	50	32	A	t	10	\N
466	50	41	B	t	10	\N
467	50	43	C	t	10	\N
468	50	81	C	t	10	\N
469	50	83	C	t	10	\N
470	50	106	A	t	10	\N
471	53	49	A	t	10	\N
472	53	53	A	t	10	\N
473	53	54	A	t	10	\N
474	53	67	A	t	10	\N
475	53	68	B	t	10	\N
476	53	72	A	t	10	\N
477	53	93	B	f	0	\N
478	53	115	B	t	10	\N
479	53	125	A	t	10	\N
480	53	126	B	t	10	\N
481	51	20	B	t	10	\N
482	51	38	A	t	10	\N
483	51	46	B	t	10	\N
484	51	69	A	t	10	\N
485	51	79	B	t	10	\N
486	51	88	A	t	10	\N
487	51	96	C	t	10	\N
488	51	101	B	t	10	\N
489	51	116	C	t	10	\N
490	51	122	B	t	10	\N
491	54	26	A	t	10	\N
492	54	29	B	t	10	\N
493	54	57	C	t	10	\N
494	54	58	C	t	10	\N
495	54	60	B	t	10	\N
496	54	72	A	t	10	\N
497	54	77	B	t	10	\N
498	54	96	C	t	10	\N
499	54	110	B	t	10	\N
500	54	165	B	t	10	\N
501	55	5	B	t	10	\N
502	55	28	A	t	10	\N
503	55	34	B	t	10	\N
504	55	51	A	t	10	\N
505	55	59	A	t	10	\N
506	55	78	C	t	10	\N
507	55	85	C	t	10	\N
508	55	111	A	f	0	\N
509	55	136	C	t	10	\N
510	55	153	A	f	0	\N
511	56	4	C	t	10	\N
512	56	26	A	t	10	\N
513	56	86	C	t	10	\N
514	56	90	B	t	10	\N
515	56	104	C	t	10	\N
516	56	127	B	t	10	\N
517	56	139	B	f	0	\N
518	56	153	A	f	0	\N
519	56	155	A	t	10	\N
520	56	171	A	f	0	\N
521	57	31	C	t	10	\N
522	57	55	B	f	0	\N
523	57	61	A	f	0	\N
524	57	85	C	t	10	\N
525	57	102	B	f	0	\N
526	57	108	B	t	10	\N
527	57	116	C	t	10	\N
528	57	139	A	t	10	\N
529	57	140	B	f	0	\N
530	57	161	A	t	10	\N
531	58	6	C	t	10	\N
532	58	9	A	t	10	\N
533	58	31	C	t	10	\N
534	58	40	A	t	10	\N
535	58	52	B	t	10	\N
536	58	93	A	t	10	\N
537	58	120	B	f	0	\N
538	58	140	C	t	10	\N
539	58	146	B	t	10	\N
540	58	172	B	t	10	\N
541	59	13	B	t	10	\N
542	59	42	B	t	10	\N
543	59	53	A	t	10	\N
544	59	63	A	t	10	\N
545	59	97	A	t	10	\N
546	59	112	B	t	10	\N
547	59	121	B	t	10	\N
548	59	127	B	t	10	\N
549	59	132	A	t	10	\N
550	59	136	B	f	0	\N
551	60	6	C	t	10	\N
552	60	22	C	t	10	\N
553	60	50	B	t	10	\N
554	60	52	B	t	10	\N
555	60	79	B	t	10	\N
556	60	105	C	f	0	\N
557	60	128	B	t	10	\N
558	60	146	B	t	10	\N
559	60	156	A	t	10	\N
560	60	157	C	t	10	\N
\.


--
-- Data for Name: exam_sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.exam_sessions (id, exam_id, student_id, scheduled_at, started_at, completed_at, status, room, supervisor, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: exam_suspicious_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.exam_suspicious_events (id, attempt_id, student_id, event_type, payload, occurred_at) FROM stdin;
4	35	55	VISIBILITY_HIDDEN	\N	2026-07-26 08:35:42.308+00
\.


--
-- Data for Name: exams; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.exams (id, title, description, category_id, total_questions, duration_minutes, passing_score, max_attempts, is_active, start_date, end_date, created_at, updated_at) FROM stdin;
1	ASFC 模拟飞行理论初考	ASFC 模拟飞行基础理论考试	4	10	30	80	3	t	\N	\N	2026-07-23 06:48:03.086967+00	2026-07-26 07:44:45.884227+00
4	ASFC飞行学员理论知识考核	基于官方题库随机抽取10题，每题10分，80分及格。	5	10	30	80	1	t	\N	\N	2026-07-26 08:34:44.671+00	2026-07-26 08:34:44.671+00
\.


--
-- Data for Name: grades; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.grades (id, student_id, course_id, exam_name, score, total_score, exam_date, comments, created_at) FROM stdin;
\.


--
-- Data for Name: news; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.news (id, title, content, cover_image, author, view_count, is_published, published_at, created_at, updated_at) FROM stdin;
1	起飞航空航天荣获教育奖项	起飞航空航天在年度评选中获得优秀教育机构称号。	\N	宣传部	0	t	2026-01-24 02:35:49.809	2026-01-24 02:35:49.81	2026-01-24 02:35:49.81
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, user_id, title, content, type, is_read, read_at, created_at) FROM stdin;
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_items (id, order_id, product_id, course_id, quantity, unit_price, subtotal, "createdAt") FROM stdin;
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, user_id, order_number, type, total_amount, status, shipping_address, contact_phone, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: partner_applications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.partner_applications (id, organization_name, contact_name, contact_phone, contact_email, description, status, admin_notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payments (id, order_id, transaction_id, payment_method, amount, status, paid_at, "createdAt") FROM stdin;
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.products (id, name, description, price, stock, category, images, specifications, is_active, created_at, updated_at) FROM stdin;
1	歼-20合金模型	高品质航空模型	399.00	50	模型	["https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80"]	\N	t	2026-01-24 02:35:49.807	2026-01-24 02:35:49.807
2	飞行员夹克	航空主题服装	299.00	80	服装	["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80"]	\N	t	2026-01-24 02:35:49.807	2026-01-24 02:35:49.807
\.


--
-- Data for Name: question_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.question_categories (id, name, description, parent_id, is_active, created_at, updated_at) FROM stdin;
30	题库V1.3：航空发展史，航空器分类及辨识	按等级内容分类的航空知识题库 V1.3	\N	t	2026-07-23 06:51:27.249+00	2026-07-23 06:51:27.249+00
31	题库V1.3：飞机的结构，飞机的基本操纵方法	按等级内容分类的航空知识题库 V1.3	\N	t	2026-07-23 06:51:27.25+00	2026-07-23 06:51:27.25+00
32	题库V1.3：飞行仪表原理与识读	按等级内容分类的航空知识题库 V1.3	\N	t	2026-07-23 06:51:27.251+00	2026-07-23 06:51:27.251+00
33	题库V1.3：航空气象，不同气象条件对飞机的影响	按等级内容分类的航空知识题库 V1.3	\N	t	2026-07-23 06:51:27.252+00	2026-07-23 06:51:27.252+00
34	题库V1.3：空气动力学，特情处理	按等级内容分类的航空知识题库 V1.3	\N	t	2026-07-23 06:51:27.252+00	2026-07-23 06:51:27.252+00
35	题库V1.3：机场设施，陆空通话	按等级内容分类的航空知识题库 V1.3	\N	t	2026-07-23 06:51:27.253+00	2026-07-23 06:51:27.253+00
36	题库V1.3：基础领航知识，机场标识及灯光	按等级内容分类的航空知识题库 V1.3	\N	t	2026-07-23 06:51:27.253+00	2026-07-23 06:51:27.253+00
37	题库V1.3：夜间灯光标识，航空生理学	按等级内容分类的航空知识题库 V1.3	\N	t	2026-07-23 06:51:27.254+00	2026-07-23 06:51:27.254+00
\.


--
-- Data for Name: schedules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.schedules (id, course_id, start_time, end_time, location, instructor, created_at) FROM stdin;
\.


--
-- Data for Name: science_contents; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.science_contents (id, title, content, category, cover_image, view_count, is_published, published_at, created_at, updated_at) FROM stdin;
1	火箭如何起飞	介绍火箭发射的基础原理。	AEROSPACE	\N	0	t	2026-01-24 02:35:49.811	2026-01-24 02:35:49.811	2026-01-24 02:35:49.811
\.


--
-- Data for Name: star_pilot_profiles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.star_pilot_profiles (id, student_id, gender, enrollment_date, current_school, grade_level, class_name, guardian_name, guardian_relation, guardian_employer, guardian_job_title, guardian_status, guardian_phone, guardian_wechat, guardian_email, training_courses, certificates, flight_hours, honors, status, avatar_url, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: students; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.students (id, parent_id, name, birth_date, school, grade_level, photo_url, home_address, guardian_name, guardian_employer, guardian_job_title, guardian_phone, id_number, created_at, updated_at, student_no, password_hash, is_public_photo) FROM stdin;
14	\N	测试	2005-05-24 00:00:00	苏州职业技术大学	1	/uploads/student-photos/1784889077364-bqhqkgrac4.png	江苏省苏州市工业园区星湖街555号独墅湖影剧院	123	123	123	12345679812	350305200505241444	2026-07-24 05:23:39.493	2026-07-26 05:08:00.189	123456	$2b$10$puNW4EoV49/AsLcAXLOE/OFyTPFVYLOV5jFbybSEKKTOoi7GrXlKq	f
18	\N	耿默涵	2018-01-29 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201801290052	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	608672	\N	f
19	\N	王子安	2018-12-25 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	340828201812255818	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	899553	\N	f
20	\N	赵书雅	2016-09-17 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	370829201609174643	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	248581	\N	f
21	\N	赵宇晴	2017-05-14 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	32058320170514034X	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	627871	\N	f
22	\N	徐张涵庭	2016-10-12 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320583201610120290	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	224014	\N	f
23	\N	张愿宁	2017-04-20 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201704200051	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	626263	\N	f
24	\N	耿瑞江	2016-06-23 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320583201606230091	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	117165	\N	f
25	\N	陈逸凌	2016-12-24 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320583201612240392	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	914205	\N	f
26	\N	杜苏清	2016-10-04 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201610040130	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	923914	\N	f
27	\N	唐铭泽	1986-04-21 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320381198604214129	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	128514	\N	f
28	\N	杨俊熹	2016-06-28 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320507201606280017	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	566998	\N	f
29	\N	刘育衡	2016-08-10 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320584201608100174	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	875408	\N	f
30	\N	刘琋玥	2019-06-23 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320583201906230309	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	326391	\N	f
31	\N	李澈	2019-07-30 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320584201907300176	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	406198	\N	f
32	\N	刘沐宸	2019-12-06 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	310105201912064025	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	695873	\N	f
33	\N	张涵	2017-08-19 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201708190145	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	327384	\N	f
34	\N	傅之恒	2017-10-20 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	350206201710201078	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	429934	\N	f
35	\N	肖恩俊	2017-06-29 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201706290273	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	856127	\N	f
36	\N	陈子玚	2015-05-18 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201505180035	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	401951	\N	f
37	\N	姚宥宏	2018-05-11 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320584201805110216	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	161707	\N	f
38	\N	王梓尧	2018-05-15 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320322201805150234	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	465931	\N	f
39	\N	张子铭	2017-12-06 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320505201712060074	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	805906	\N	f
40	\N	吴修远	2017-12-14 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	450512201712141272	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	776178	\N	f
41	\N	宋嘉乐	2016-06-08 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320584201606080130	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	298334	\N	f
42	\N	陆吴韬	2017-11-24 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320585201711240016	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	170013	\N	f
43	\N	任家熠	2015-08-18 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320505201508180159	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	475107	\N	f
44	\N	蔡嘉易	2015-07-25 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320502201507250013	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	635697	\N	f
45	\N	张壹科	2017-10-03 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	340122201710034815	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	273654	\N	f
46	\N	周思源	2015-12-04 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320506201512040219	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	324496	\N	f
47	\N	张艺豪	2015-04-10 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201504100072	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	326450	\N	f
48	\N	季一凡	2014-12-02 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201412020139	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	467750	\N	f
49	\N	朱航江	2013-05-17 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	321181201305170116	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	801962	\N	f
50	\N	汤浩宇	2015-11-06 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	41142420151106071X	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	710391	\N	f
51	\N	刘云歌	2016-08-08 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	440306201608080422	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	449030	\N	f
52	\N	刘飒宁	2015-01-29 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	44030620150129042X	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	936121	\N	f
53	\N	李鸿骏	2014-12-16 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201412160270	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	596120	\N	f
54	\N	蔡佳睿	2014-02-28 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201402280156	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	662720	\N	f
55	\N	李梓豪	2009-12-01 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320502200912011759	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	283742	\N	f
56	\N	侯思翰	2013-08-28 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	370613201308283537	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	582516	\N	f
57	\N	华鑫凌	2014-10-13 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	230605201410131010	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	933600	\N	f
58	\N	王敬之	2009-09-27 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320502200909271250	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	881586	\N	f
59	\N	王资贺	2017-05-31 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	32050120170531013X	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	340172	\N	f
60	\N	刘宇晨	2016-07-02 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320505201607020134	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	977001	\N	f
61	\N	曹知远	2011-12-19 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	32050120111219011X	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	302523	\N	f
62	\N	周子禛	2012-09-03 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	310101201209033758	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	119033	\N	f
63	\N	陶博文	2010-11-24 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201011240050	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	693119	\N	f
64	\N	童安昕	2014-09-25 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320506201409250349	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	604812	\N	f
65	\N	吴易煊	2012-04-19 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320501201204190053	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	137072	\N	f
66	\N	韦奇	2009-10-15 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320502200910153534	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	972218	\N	f
67	\N	龚嵩恒	2016-08-07 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	640521201608071130	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	833270	\N	f
68	\N	周翰明	2014-06-18 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	44030720140618027X	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	452873	\N	f
69	\N	王智宇	2012-05-21 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	430223201205210252	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	770959	\N	f
70	\N	周云飞	2014-12-10 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320506201412100173	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	235630	\N	f
71	\N	郁承玥	2014-04-18 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	32050520140418004X	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	420064	\N	f
72	\N	郁承飏	2014-04-18 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320505201404180015	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	286837	\N	f
73	\N	王彦辰	2013-12-19 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	320902201312190075	2026-07-26 04:48:07.644	2026-07-26 04:48:07.644	616534	\N	f
75	\N	周王子易	2014-03-31 00:00:00	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-07-26 08:46:11.519	2026-07-26 08:46:11.519	606940	\N	f
\.


--
-- Data for Name: support_messages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.support_messages (id, user_id, message, is_from_user, created_at) FROM stdin;
\.


--
-- Data for Name: training_records; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.training_records (id, student_id, course_id, training_date, content, feedback, score, created_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, phone, email, password_hash, name, role, created_at, updated_at, is_active) FROM stdin;
1	13800000001	liuchen@example.com	$2b$10$CLrgrmzliCqa0whyQIwKSe/A48Ek/UUW5Df8csIyBYeMYfoUwGJpa	刘晨	PARENT	2026-01-22 06:31:27.985	2026-01-22 06:32:12.732	t
3	13800000002	wangmin@example.com	$2b$10$cec4P5gjhVUifOKx0ZBcfunCSkzi/JMU.gF3WUZZeaPvW/oSjYT4i	王敏	PARENT	2026-01-22 06:32:12.795	2026-01-22 06:32:12.795	t
4	admin	admin@qifeiaero.com	$2b$10$qhiWytdNHJm4wR9lv/0cA.6AWa4IwtUGIH2vHoU7GbH/AXOv5PdAS	题库管理员	ADMIN	2026-01-22 06:32:28.005	2026-07-23 06:54:00.797	t
\.


--
-- Data for Name: wrong_questions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wrong_questions (id, student_id, question_id, created_at, removed_at, consecutive_correct_count) FROM stdin;
73	73	56	2026-07-26 04:53:44.419+00	\N	0
74	73	103	2026-07-26 04:53:44.419+00	\N	0
75	73	95	2026-07-26 04:53:44.419+00	\N	0
76	73	112	2026-07-26 04:53:44.419+00	\N	0
77	73	134	2026-07-26 04:53:44.419+00	\N	0
78	73	32	2026-07-26 04:53:44.419+00	\N	0
79	73	39	2026-07-26 04:55:55.064+00	\N	0
80	73	154	2026-07-26 04:55:55.064+00	\N	0
81	73	171	2026-07-26 04:55:55.064+00	\N	0
82	73	102	2026-07-26 04:55:55.064+00	\N	0
83	73	20	2026-07-26 04:55:55.064+00	\N	0
84	73	34	2026-07-26 04:55:55.064+00	\N	0
85	14	8	2026-07-26 05:06:37.021+00	\N	0
87	14	13	2026-07-26 05:06:37.021+00	\N	0
89	14	101	2026-07-26 05:06:37.021+00	\N	0
90	14	12	2026-07-26 05:06:37.021+00	\N	0
91	14	36	2026-07-26 05:06:37.021+00	\N	0
92	14	157	2026-07-26 05:06:37.021+00	\N	0
93	14	172	2026-07-26 05:06:37.021+00	\N	0
94	14	16	2026-07-26 05:06:37.021+00	\N	0
95	14	6	2026-07-26 05:10:02.239+00	\N	0
96	14	9	2026-07-26 05:10:02.239+00	\N	0
97	14	34	2026-07-26 05:10:02.239+00	\N	0
98	14	50	2026-07-26 05:10:02.239+00	\N	0
100	14	65	2026-07-26 05:10:02.239+00	\N	0
101	14	87	2026-07-26 05:10:02.239+00	\N	0
102	14	93	2026-07-26 05:10:02.239+00	\N	0
103	14	99	2026-07-26 05:10:02.239+00	\N	0
104	14	104	2026-07-26 05:10:02.239+00	\N	0
105	14	107	2026-07-26 05:10:02.239+00	\N	0
107	14	130	2026-07-26 05:10:02.239+00	\N	0
109	14	152	2026-07-26 05:10:02.239+00	\N	0
110	14	72	2026-07-26 05:11:00.544+00	\N	0
88	14	14	2026-07-26 05:06:37.021+00	\N	0
112	14	40	2026-07-26 05:11:00.544+00	\N	0
114	14	23	2026-07-26 05:11:00.544+00	\N	0
115	14	30	2026-07-26 05:11:00.544+00	\N	0
86	14	47	2026-07-26 05:06:37.021+00	\N	0
117	14	138	2026-07-26 05:51:24.997+00	\N	0
118	14	60	2026-07-26 05:51:24.997+00	\N	0
108	14	139	2026-07-26 05:10:02.239+00	\N	0
120	14	94	2026-07-26 05:51:24.997+00	\N	0
121	14	121	2026-07-26 05:51:24.997+00	\N	0
122	14	106	2026-07-26 05:51:24.997+00	\N	0
106	14	115	2026-07-26 05:10:02.239+00	\N	0
99	14	64	2026-07-26 05:10:02.239+00	\N	0
113	14	137	2026-07-26 05:11:00.544+00	\N	0
126	43	69	2026-07-26 06:55:29.98+00	\N	0
127	43	80	2026-07-26 06:55:29.98+00	\N	0
129	43	106	2026-07-26 06:55:29.98+00	\N	0
130	43	162	2026-07-26 06:57:08.94+00	\N	0
131	43	145	2026-07-26 06:57:08.94+00	\N	0
132	43	140	2026-07-26 06:58:30.802+00	\N	0
133	43	133	2026-07-26 06:58:30.802+00	\N	0
134	43	104	2026-07-26 06:58:30.802+00	\N	0
128	43	96	2026-07-26 06:55:29.98+00	\N	0
136	72	76	2026-07-26 07:23:55.721+00	\N	0
137	72	116	2026-07-26 07:26:49.895+00	\N	0
138	40	14	2026-07-26 08:30:55.694+00	\N	0
139	40	32	2026-07-26 08:30:55.694+00	\N	0
140	40	45	2026-07-26 08:30:55.694+00	\N	0
141	40	46	2026-07-26 08:30:55.694+00	\N	0
142	40	70	2026-07-26 08:30:55.694+00	\N	0
143	40	71	2026-07-26 08:30:55.694+00	\N	0
144	40	73	2026-07-26 08:30:55.694+00	\N	0
145	40	78	2026-07-26 08:30:55.694+00	\N	0
146	40	86	2026-07-26 08:30:55.694+00	\N	0
147	40	105	2026-07-26 08:30:55.694+00	\N	0
148	40	121	2026-07-26 08:30:55.694+00	\N	0
149	40	149	2026-07-26 08:30:55.694+00	\N	0
150	40	155	2026-07-26 08:30:55.694+00	\N	0
151	40	157	2026-07-26 08:30:55.694+00	\N	0
155	55	42	2026-07-26 08:34:56.451+00	\N	0
156	55	141	2026-07-26 08:34:56.451+00	\N	0
157	55	166	2026-07-26 08:34:56.451+00	\N	0
159	46	93	2026-07-26 08:37:15.081+00	\N	0
165	46	138	2026-07-26 08:40:48.449+00	\N	0
179	46	107	2026-07-26 08:51:02.345+00	\N	0
163	68	61	2026-07-26 08:38:54.325+00	2026-07-26 08:45:43.267+00	3
166	68	136	2026-07-26 08:41:33.807+00	2026-07-26 08:45:48.347+00	3
154	68	143	2026-07-26 08:34:48.833+00	2026-07-26 08:45:51.971+00	3
161	68	157	2026-07-26 08:37:27.522+00	2026-07-26 08:45:54.235+00	3
164	68	91	2026-07-26 08:38:54.325+00	2026-07-26 08:46:15.291+00	3
174	68	98	2026-07-26 08:48:10.326+00	\N	0
167	46	64	2026-07-26 08:45:04.758+00	\N	0
168	46	91	2026-07-26 08:45:04.758+00	\N	0
169	46	99	2026-07-26 08:45:04.758+00	\N	0
170	46	103	2026-07-26 08:45:04.758+00	\N	0
153	46	141	2026-07-26 08:33:40.169+00	\N	0
172	46	147	2026-07-26 08:45:04.758+00	\N	0
173	46	171	2026-07-26 08:45:04.758+00	\N	0
175	68	105	2026-07-26 08:48:10.326+00	\N	0
198	72	51	2026-07-26 09:05:20.024+00	\N	0
199	72	80	2026-07-26 09:05:20.024+00	\N	0
200	72	87	2026-07-26 09:05:20.024+00	\N	0
160	68	95	2026-07-26 08:37:27.522+00	\N	2
162	68	116	2026-07-26 08:37:27.522+00	\N	1
201	72	89	2026-07-26 09:05:20.024+00	\N	0
176	68	145	2026-07-26 08:48:10.326+00	\N	0
177	71	100	2026-07-26 08:48:50.128+00	\N	0
178	71	64	2026-07-26 08:48:50.128+00	\N	0
158	46	113	2026-07-26 08:37:15.081+00	\N	0
152	46	120	2026-07-26 08:33:40.169+00	\N	0
182	68	59	2026-07-26 08:55:36.246+00	\N	0
202	72	93	2026-07-26 09:05:20.024+00	\N	0
183	68	71	2026-07-26 08:55:36.246+00	\N	0
184	68	75	2026-07-26 08:55:36.246+00	\N	0
185	68	96	2026-07-26 08:55:36.246+00	\N	0
186	68	160	2026-07-26 08:55:36.246+00	\N	0
187	71	103	2026-07-26 08:56:15.12+00	\N	0
188	71	132	2026-07-26 08:56:15.12+00	\N	0
189	71	153	2026-07-26 09:00:12.763+00	\N	0
190	71	111	2026-07-26 09:00:12.763+00	\N	0
191	72	153	2026-07-26 09:01:24.889+00	\N	0
192	72	171	2026-07-26 09:01:24.889+00	\N	0
193	72	139	2026-07-26 09:01:24.889+00	\N	0
194	72	120	2026-07-26 09:02:46.658+00	\N	0
195	46	80	2026-07-26 09:02:50.754+00	\N	0
196	46	100	2026-07-26 09:02:50.754+00	\N	0
\.


--
-- Name: activities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.activities_id_seq', 1, true);


--
-- Name: activity_registrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.activity_registrations_id_seq', 1, false);


--
-- Name: attendances_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.attendances_id_seq', 1, false);


--
-- Name: badges_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.badges_id_seq', 1, false);


--
-- Name: cart_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cart_items_id_seq', 1, false);


--
-- Name: certificates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.certificates_id_seq', 1, false);


--
-- Name: challenge_progress_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.challenge_progress_id_seq', 1, false);


--
-- Name: challenges_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.challenges_id_seq', 1, true);


--
-- Name: competition_registrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.competition_registrations_id_seq', 1, false);


--
-- Name: competitions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.competitions_id_seq', 1, true);


--
-- Name: courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.courses_id_seq', 2, true);


--
-- Name: enrollments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.enrollments_id_seq', 1, false);


--
-- Name: exam_attempts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exam_attempts_id_seq', 60, true);


--
-- Name: exam_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exam_categories_id_seq', 5, true);


--
-- Name: exam_questions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exam_questions_id_seq', 174, true);


--
-- Name: exam_results_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exam_results_id_seq', 560, true);


--
-- Name: exam_sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exam_sessions_id_seq', 1, false);


--
-- Name: exam_suspicious_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exam_suspicious_events_id_seq', 4, true);


--
-- Name: exams_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exams_id_seq', 4, true);


--
-- Name: grades_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.grades_id_seq', 1, false);


--
-- Name: news_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.news_id_seq', 1, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 1, false);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_items_id_seq', 1, false);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 1, false);


--
-- Name: partner_applications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.partner_applications_id_seq', 1, false);


--
-- Name: payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payments_id_seq', 1, false);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 2, true);


--
-- Name: question_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.question_categories_id_seq', 37, true);


--
-- Name: schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.schedules_id_seq', 1, false);


--
-- Name: science_contents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.science_contents_id_seq', 1, true);


--
-- Name: star_pilot_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.star_pilot_profiles_id_seq', 1, false);


--
-- Name: students_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.students_id_seq', 75, true);


--
-- Name: support_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.support_messages_id_seq', 1, false);


--
-- Name: training_records_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.training_records_id_seq', 1, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 5, true);


--
-- Name: wrong_questions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.wrong_questions_id_seq', 202, true);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: activities activities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activities
    ADD CONSTRAINT activities_pkey PRIMARY KEY (id);


--
-- Name: activity_registrations activity_registrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_registrations
    ADD CONSTRAINT activity_registrations_pkey PRIMARY KEY (id);


--
-- Name: attendances attendances_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendances
    ADD CONSTRAINT attendances_pkey PRIMARY KEY (id);


--
-- Name: badges badges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.badges
    ADD CONSTRAINT badges_pkey PRIMARY KEY (id);


--
-- Name: cart_items cart_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_pkey PRIMARY KEY (id);


--
-- Name: certificates certificates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_pkey PRIMARY KEY (id);


--
-- Name: challenge_progress challenge_progress_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenge_progress
    ADD CONSTRAINT challenge_progress_pkey PRIMARY KEY (id);


--
-- Name: challenges challenges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenges
    ADD CONSTRAINT challenges_pkey PRIMARY KEY (id);


--
-- Name: competition_registrations competition_registrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.competition_registrations
    ADD CONSTRAINT competition_registrations_pkey PRIMARY KEY (id);


--
-- Name: competitions competitions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.competitions
    ADD CONSTRAINT competitions_pkey PRIMARY KEY (id);


--
-- Name: courses courses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_pkey PRIMARY KEY (id);


--
-- Name: enrollments enrollments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_pkey PRIMARY KEY (id);


--
-- Name: exam_attempts exam_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_attempts
    ADD CONSTRAINT exam_attempts_pkey PRIMARY KEY (id);


--
-- Name: exam_categories exam_categories_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_categories
    ADD CONSTRAINT exam_categories_name_key UNIQUE (name);


--
-- Name: exam_categories exam_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_categories
    ADD CONSTRAINT exam_categories_pkey PRIMARY KEY (id);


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
-- Name: exam_sessions exam_sessions_exam_id_student_id_scheduled_at_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_sessions
    ADD CONSTRAINT exam_sessions_exam_id_student_id_scheduled_at_key UNIQUE (exam_id, student_id, scheduled_at);


--
-- Name: exam_sessions exam_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_sessions
    ADD CONSTRAINT exam_sessions_pkey PRIMARY KEY (id);


--
-- Name: exam_suspicious_events exam_suspicious_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_suspicious_events
    ADD CONSTRAINT exam_suspicious_events_pkey PRIMARY KEY (id);


--
-- Name: exams exams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams
    ADD CONSTRAINT exams_pkey PRIMARY KEY (id);


--
-- Name: grades grades_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_pkey PRIMARY KEY (id);


--
-- Name: news news_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.news
    ADD CONSTRAINT news_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: partner_applications partner_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.partner_applications
    ADD CONSTRAINT partner_applications_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: question_categories question_categories_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_categories
    ADD CONSTRAINT question_categories_name_key UNIQUE (name);


--
-- Name: question_categories question_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_categories
    ADD CONSTRAINT question_categories_pkey PRIMARY KEY (id);


--
-- Name: schedules schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT schedules_pkey PRIMARY KEY (id);


--
-- Name: science_contents science_contents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.science_contents
    ADD CONSTRAINT science_contents_pkey PRIMARY KEY (id);


--
-- Name: star_pilot_profiles star_pilot_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.star_pilot_profiles
    ADD CONSTRAINT star_pilot_profiles_pkey PRIMARY KEY (id);


--
-- Name: students students_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);


--
-- Name: support_messages support_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.support_messages
    ADD CONSTRAINT support_messages_pkey PRIMARY KEY (id);


--
-- Name: training_records training_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_records
    ADD CONSTRAINT training_records_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: wrong_questions wrong_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wrong_questions
    ADD CONSTRAINT wrong_questions_pkey PRIMARY KEY (id);


--
-- Name: activity_registrations_activity_id_user_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX activity_registrations_activity_id_user_id_key ON public.activity_registrations USING btree (activity_id, user_id);


--
-- Name: cart_items_user_id_product_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX cart_items_user_id_product_id_key ON public.cart_items USING btree (user_id, product_id);


--
-- Name: certificates_certificate_number_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX certificates_certificate_number_key ON public.certificates USING btree (certificate_number);


--
-- Name: challenge_progress_student_id_challenge_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX challenge_progress_student_id_challenge_id_key ON public.challenge_progress USING btree (student_id, challenge_id);


--
-- Name: challenges_difficulty_order_index_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX challenges_difficulty_order_index_idx ON public.challenges USING btree (difficulty, order_index);


--
-- Name: challenges_order_index_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX challenges_order_index_idx ON public.challenges USING btree (order_index);


--
-- Name: competition_registrations_competition_id_student_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX competition_registrations_competition_id_student_id_key ON public.competition_registrations USING btree (competition_id, student_id);


--
-- Name: courses_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX courses_is_active_idx ON public.courses USING btree (is_active);


--
-- Name: courses_type_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX courses_type_idx ON public.courses USING btree (type);


--
-- Name: enrollments_student_id_course_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX enrollments_student_id_course_id_key ON public.enrollments USING btree (student_id, course_id);


--
-- Name: exam_attempts_exam_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_attempts_exam_id_idx ON public.exam_attempts USING btree (exam_id);


--
-- Name: exam_attempts_student_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_attempts_student_id_idx ON public.exam_attempts USING btree (student_id);


--
-- Name: exam_categories_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_categories_is_active_idx ON public.exam_categories USING btree (is_active);


--
-- Name: exam_questions_category_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_questions_category_id_idx ON public.exam_questions USING btree (category_id);


--
-- Name: exam_questions_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_questions_is_active_idx ON public.exam_questions USING btree (is_active);


--
-- Name: exam_sessions_exam_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_sessions_exam_id_idx ON public.exam_sessions USING btree (exam_id);


--
-- Name: exam_sessions_scheduled_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_sessions_scheduled_at_idx ON public.exam_sessions USING btree (scheduled_at);


--
-- Name: exam_sessions_student_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_sessions_student_id_idx ON public.exam_sessions USING btree (student_id);


--
-- Name: exam_suspicious_events_attempt_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_suspicious_events_attempt_idx ON public.exam_suspicious_events USING btree (attempt_id);


--
-- Name: exam_suspicious_events_student_occurred_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exam_suspicious_events_student_occurred_idx ON public.exam_suspicious_events USING btree (student_id, occurred_at);


--
-- Name: exams_category_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exams_category_id_idx ON public.exams USING btree (category_id);


--
-- Name: exams_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX exams_is_active_idx ON public.exams USING btree (is_active);


--
-- Name: news_is_published_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX news_is_published_idx ON public.news USING btree (is_published);


--
-- Name: news_published_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX news_published_at_idx ON public.news USING btree (published_at);


--
-- Name: orders_order_number_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX orders_order_number_key ON public.orders USING btree (order_number);


--
-- Name: payments_order_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX payments_order_id_key ON public.payments USING btree (order_id);


--
-- Name: payments_transaction_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX payments_transaction_id_key ON public.payments USING btree (transaction_id);


--
-- Name: products_category_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX products_category_idx ON public.products USING btree (category);


--
-- Name: products_is_active_category_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX products_is_active_category_idx ON public.products USING btree (is_active, category);


--
-- Name: question_categories_is_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX question_categories_is_active_idx ON public.question_categories USING btree (is_active);


--
-- Name: question_categories_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX question_categories_parent_id_idx ON public.question_categories USING btree (parent_id);


--
-- Name: science_contents_category_is_published_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX science_contents_category_is_published_idx ON public.science_contents USING btree (category, is_published);


--
-- Name: science_contents_is_published_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX science_contents_is_published_idx ON public.science_contents USING btree (is_published);


--
-- Name: science_contents_published_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX science_contents_published_at_idx ON public.science_contents USING btree (published_at);


--
-- Name: star_pilot_profiles_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX star_pilot_profiles_status_idx ON public.star_pilot_profiles USING btree (status);


--
-- Name: star_pilot_profiles_student_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX star_pilot_profiles_student_id_key ON public.star_pilot_profiles USING btree (student_id);


--
-- Name: students_student_no_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX students_student_no_key ON public.students USING btree (student_no);


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: users_phone_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_phone_key ON public.users USING btree (phone);


--
-- Name: wrong_questions_created_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX wrong_questions_created_idx ON public.wrong_questions USING btree (created_at);


--
-- Name: wrong_questions_student_question_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX wrong_questions_student_question_key ON public.wrong_questions USING btree (student_id, question_id);


--
-- Name: wrong_questions_student_removed_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX wrong_questions_student_removed_idx ON public.wrong_questions USING btree (student_id, removed_at);


--
-- Name: exam_categories update_exam_categories_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_exam_categories_updated_at BEFORE UPDATE ON public.exam_categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: exam_questions update_exam_questions_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_exam_questions_updated_at BEFORE UPDATE ON public.exam_questions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: exam_sessions update_exam_sessions_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_exam_sessions_updated_at BEFORE UPDATE ON public.exam_sessions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: exams update_exams_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON public.exams FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: question_categories update_question_categories_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_question_categories_updated_at BEFORE UPDATE ON public.question_categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: activity_registrations activity_registrations_activity_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_registrations
    ADD CONSTRAINT activity_registrations_activity_id_fkey FOREIGN KEY (activity_id) REFERENCES public.activities(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: activity_registrations activity_registrations_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activity_registrations
    ADD CONSTRAINT activity_registrations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: attendances attendances_schedule_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendances
    ADD CONSTRAINT attendances_schedule_id_fkey FOREIGN KEY (schedule_id) REFERENCES public.schedules(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: attendances attendances_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendances
    ADD CONSTRAINT attendances_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: badges badges_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.badges
    ADD CONSTRAINT badges_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: cart_items cart_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: cart_items cart_items_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: certificates certificates_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: challenge_progress challenge_progress_challenge_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenge_progress
    ADD CONSTRAINT challenge_progress_challenge_id_fkey FOREIGN KEY (challenge_id) REFERENCES public.challenges(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: challenge_progress challenge_progress_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.challenge_progress
    ADD CONSTRAINT challenge_progress_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: competition_registrations competition_registrations_competition_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.competition_registrations
    ADD CONSTRAINT competition_registrations_competition_id_fkey FOREIGN KEY (competition_id) REFERENCES public.competitions(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: competition_registrations competition_registrations_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.competition_registrations
    ADD CONSTRAINT competition_registrations_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: competition_registrations competition_registrations_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.competition_registrations
    ADD CONSTRAINT competition_registrations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: enrollments enrollments_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: enrollments enrollments_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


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
-- Name: exam_questions exam_questions_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_questions
    ADD CONSTRAINT exam_questions_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.question_categories(id) ON DELETE SET NULL;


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


--
-- Name: exam_sessions exam_sessions_exam_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_sessions
    ADD CONSTRAINT exam_sessions_exam_id_fkey FOREIGN KEY (exam_id) REFERENCES public.exams(id) ON DELETE RESTRICT;


--
-- Name: exam_sessions exam_sessions_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_sessions
    ADD CONSTRAINT exam_sessions_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE RESTRICT;


--
-- Name: exam_suspicious_events exam_suspicious_events_attempt_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_suspicious_events
    ADD CONSTRAINT exam_suspicious_events_attempt_id_fkey FOREIGN KEY (attempt_id) REFERENCES public.exam_attempts(id) ON DELETE CASCADE;


--
-- Name: exam_suspicious_events exam_suspicious_events_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exam_suspicious_events
    ADD CONSTRAINT exam_suspicious_events_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- Name: exams exams_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.exams
    ADD CONSTRAINT exams_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.exam_categories(id) ON DELETE RESTRICT;


--
-- Name: grades grades_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: grades grades_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.grades
    ADD CONSTRAINT grades_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_items order_items_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: order_items order_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: orders orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: payments payments_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: question_categories question_categories_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.question_categories
    ADD CONSTRAINT question_categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.question_categories(id) ON DELETE SET NULL;


--
-- Name: schedules schedules_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT schedules_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: star_pilot_profiles star_pilot_profiles_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.star_pilot_profiles
    ADD CONSTRAINT star_pilot_profiles_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: students students_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: support_messages support_messages_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.support_messages
    ADD CONSTRAINT support_messages_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: training_records training_records_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_records
    ADD CONSTRAINT training_records_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.courses(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: training_records training_records_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_records
    ADD CONSTRAINT training_records_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: wrong_questions wrong_questions_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wrong_questions
    ADD CONSTRAINT wrong_questions_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.exam_questions(id) ON DELETE CASCADE;


--
-- Name: wrong_questions wrong_questions_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wrong_questions
    ADD CONSTRAINT wrong_questions_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict t6Nrdjnn6aRehmm6wAzMaOk2f8ZJXyG0liokQnofM6kt02PlrrWULRvgpf5kR56

