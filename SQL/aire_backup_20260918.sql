--
-- PostgreSQL database dump
--

\restrict csQ8ygh49OlOyykg8hMa6ySsqJBMNjfncev3N93QbdcuGLDnGFVacVJLPNHUnyG

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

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

ALTER TABLE IF EXISTS ONLY public.vocabularies DROP CONSTRAINT IF EXISTS vocabularies_module_id_fkey;
ALTER TABLE IF EXISTS ONLY public.sentences DROP CONSTRAINT IF EXISTS sentences_module_id_fkey;
ALTER TABLE IF EXISTS ONLY public.questions DROP CONSTRAINT IF EXISTS questions_module_id_fkey;
ALTER TABLE IF EXISTS ONLY public.practice_records DROP CONSTRAINT IF EXISTS practice_records_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.practice_records DROP CONSTRAINT IF EXISTS practice_records_module_id_fkey;
ALTER TABLE IF EXISTS ONLY public.learning_history DROP CONSTRAINT IF EXISTS learning_history_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.learning_history DROP CONSTRAINT IF EXISTS learning_history_module_id_fkey;
ALTER TABLE IF EXISTS ONLY public.goals DROP CONSTRAINT IF EXISTS goals_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.goals DROP CONSTRAINT IF EXISTS goals_module_id_fkey;
DROP TRIGGER IF EXISTS trigger_users_updated_at ON public.users;
DROP INDEX IF EXISTS public.idx_vocabularies_module_order;
DROP INDEX IF EXISTS public.idx_users_level;
DROP INDEX IF EXISTS public.idx_sentences_module_order;
DROP INDEX IF EXISTS public.idx_questions_source_tag;
DROP INDEX IF EXISTS public.idx_questions_module_active;
DROP INDEX IF EXISTS public.idx_practice_user_module_created;
DROP INDEX IF EXISTS public.idx_practice_user_created;
DROP INDEX IF EXISTS public.idx_practice_user_correct;
DROP INDEX IF EXISTS public.idx_modules_active_order;
DROP INDEX IF EXISTS public.idx_history_user_created;
DROP INDEX IF EXISTS public.idx_history_module_created;
DROP INDEX IF EXISTS public.idx_goals_user_status_created;
DROP INDEX IF EXISTS public.idx_goals_module;
ALTER TABLE IF EXISTS ONLY public.vocabularies DROP CONSTRAINT IF EXISTS vocabularies_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_username_key;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.vocabularies DROP CONSTRAINT IF EXISTS uq_vocab_module_word;
ALTER TABLE IF EXISTS ONLY public.sentences DROP CONSTRAINT IF EXISTS uq_sentence_module_english;
ALTER TABLE IF EXISTS ONLY public.questions DROP CONSTRAINT IF EXISTS uq_question_module_text;
ALTER TABLE IF EXISTS ONLY public.sentences DROP CONSTRAINT IF EXISTS sentences_pkey;
ALTER TABLE IF EXISTS ONLY public.questions DROP CONSTRAINT IF EXISTS questions_pkey;
ALTER TABLE IF EXISTS ONLY public.practice_records DROP CONSTRAINT IF EXISTS practice_records_pkey;
ALTER TABLE IF EXISTS ONLY public.modules DROP CONSTRAINT IF EXISTS modules_pkey;
ALTER TABLE IF EXISTS ONLY public.modules DROP CONSTRAINT IF EXISTS modules_code_key;
ALTER TABLE IF EXISTS ONLY public.learning_history DROP CONSTRAINT IF EXISTS learning_history_pkey;
ALTER TABLE IF EXISTS ONLY public.goals DROP CONSTRAINT IF EXISTS goals_pkey;
DROP TABLE IF EXISTS public.vocabularies;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.sentences;
DROP TABLE IF EXISTS public.questions;
DROP TABLE IF EXISTS public.practice_records;
DROP TABLE IF EXISTS public.modules;
DROP TABLE IF EXISTS public.learning_history;
DROP TABLE IF EXISTS public.goals;
DROP FUNCTION IF EXISTS public.update_updated_at();
DROP EXTENSION IF EXISTS pgcrypto;
--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: update_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: goals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.goals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name character varying(200) NOT NULL,
    module_id uuid,
    target_score integer DEFAULT 80 NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    vocab_learned integer DEFAULT 0 NOT NULL,
    sentences_learned integer DEFAULT 0 NOT NULL,
    test_score integer DEFAULT 0 NOT NULL,
    completed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT goals_sentences_learned_check CHECK ((sentences_learned >= 0)),
    CONSTRAINT goals_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'completed'::character varying, 'abandoned'::character varying])::text[]))),
    CONSTRAINT goals_target_score_check CHECK (((target_score >= 0) AND (target_score <= 100))),
    CONSTRAINT goals_test_score_check CHECK (((test_score >= 0) AND (test_score <= 100))),
    CONSTRAINT goals_vocab_learned_check CHECK ((vocab_learned >= 0))
);


--
-- Name: learning_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.learning_history (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    module_id uuid,
    action_type character varying(50) NOT NULL,
    action_detail jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: modules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.modules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code character varying(10) NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    icon character varying(50),
    vocab_count integer DEFAULT 0 NOT NULL,
    sentence_count integer DEFAULT 0 NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT modules_sentence_count_check CHECK ((sentence_count >= 0)),
    CONSTRAINT modules_vocab_count_check CHECK ((vocab_count >= 0))
);


--
-- Name: practice_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.practice_records (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    question_id character varying(64) NOT NULL,
    module_id uuid NOT NULL,
    score integer DEFAULT 0 NOT NULL,
    user_answer jsonb DEFAULT 'null'::jsonb NOT NULL,
    is_correct boolean NOT NULL,
    time_spent integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT practice_records_score_check CHECK (((score >= 0) AND (score <= 100))),
    CONSTRAINT practice_records_time_spent_check CHECK ((time_spent >= 0))
);


--
-- Name: questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.questions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    module_id uuid NOT NULL,
    question_text text NOT NULL,
    options jsonb NOT NULL,
    correct_answer text NOT NULL,
    explanation text,
    difficulty character varying(20) DEFAULT 'easy'::character varying NOT NULL,
    source_tag character varying(50) DEFAULT 'LOCAL_CURRICULUM'::character varying NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT questions_difficulty_check CHECK (((difficulty)::text = ANY ((ARRAY['easy'::character varying, 'medium'::character varying, 'hard'::character varying])::text[])))
);


--
-- Name: sentences; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sentences (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    module_id uuid NOT NULL,
    english character varying(255) NOT NULL,
    chinese character varying(255) NOT NULL,
    audio_url character varying(255),
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    username character varying(50) NOT NULL,
    password_hash character varying(255) NOT NULL,
    nickname character varying(50) NOT NULL,
    avatar_url character varying(255),
    title character varying(50) DEFAULT '新手飞行员'::character varying NOT NULL,
    level integer DEFAULT 1 NOT NULL,
    exp integer DEFAULT 0 NOT NULL,
    streak_days integer DEFAULT 0 NOT NULL,
    badges jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT users_exp_check CHECK ((exp >= 0)),
    CONSTRAINT users_level_check CHECK ((level > 0)),
    CONSTRAINT users_streak_days_check CHECK ((streak_days >= 0))
);


--
-- Name: vocabularies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.vocabularies (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    module_id uuid NOT NULL,
    word character varying(100) NOT NULL,
    translation character varying(100) NOT NULL,
    image_url character varying(255),
    audio_url character varying(255),
    example_sentence text,
    display_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Data for Name: goals; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.goals (id, user_id, name, module_id, target_score, status, vocab_learned, sentences_learned, test_score, completed_at, created_at) FROM stdin;
\.


--
-- Data for Name: learning_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.learning_history (id, user_id, module_id, action_type, action_detail, created_at) FROM stdin;
\.


--
-- Data for Name: modules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.modules (id, code, name, description, icon, vocab_count, sentence_count, display_order, is_active, created_at) FROM stdin;
13663a5c-2f89-49da-9e7d-3caf0a2405e5	M1	飞机认知	学习飞机各部件的英文名称	✈️	6	3	1	t	2026-05-18 23:51:26.433604+00
9b81cecb-c462-457a-8c47-dc3f891afc1c	M2	机场流程	掌握机场常用英语表达	🏢	5	3	2	t	2026-05-18 23:51:26.433604+00
63df1f08-77b2-43cb-b0d6-0719acc7420b	M3	塔台通信	学习塔台标准通话用语	📡	4	4	3	t	2026-05-18 23:51:26.433604+00
afb9a499-36dd-4c68-826b-e4d70308fc70	M4	航空天气	了解天气对飞行的影响	🌤️	8	6	4	t	2026-05-18 23:51:26.433604+00
2f840ca6-2a33-4431-9875-653dd1bbf18c	M5	紧急情况	学习紧急通话与应急处置英语	🚨	6	4	5	t	2026-05-18 23:51:26.433604+00
\.


--
-- Data for Name: practice_records; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.practice_records (id, user_id, question_id, module_id, score, user_answer, is_correct, time_spent, created_at) FROM stdin;
\.


--
-- Data for Name: questions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.questions (id, module_id, question_text, options, correct_answer, explanation, difficulty, source_tag, is_active, display_order, created_at) FROM stdin;
0b20d09b-c409-4a15-b238-3a8f62b83d81	13663a5c-2f89-49da-9e7d-3caf0a2405e5	Which aircraft part is used to steer left or right around the vertical axis?	["Rudder", "Aileron", "Flap", "Spoiler"]	Rudder	rudder（方向舵）主要控制偏航。	medium	LOCAL_CURRICULUM	t	6	2026-05-18 23:51:26.433604+00
78b9c6a9-d0cd-44ba-8946-58a434c82647	13663a5c-2f89-49da-9e7d-3caf0a2405e5	What does "fuselage" mean?	["机翼", "机身", "尾翼", "起落架"]	机身	fuselage 指飞机主体机身。	easy	LOCAL_CURRICULUM	t	5	2026-05-18 23:51:26.433604+00
e7a23c48-73b3-4723-adff-68e7084474ae	13663a5c-2f89-49da-9e7d-3caf0a2405e5	What is the ICAO phonetic word for the letter Q?	["Quebec", "Quick", "Quarter", "Queen"]	Quebec	ICAO 字母表中 Q 对应 Quebec。	easy	ICAO_DOC	t	4	2026-05-18 23:51:26.433604+00
d62bd5aa-1d37-4e4b-b679-80ff7e38e64f	13663a5c-2f89-49da-9e7d-3caf0a2405e5	The engine powers the _____.	["aircraft", "runway", "terminal", "gate"]	aircraft	发动机为 aircraft 提供动力。	easy	LOCAL_CURRICULUM	t	3	2026-05-18 23:51:26.433604+00
88b75ced-c6d3-4cab-852b-b6d3f27f98f3	13663a5c-2f89-49da-9e7d-3caf0a2405e5	Where does the pilot sit?	["机库", "驾驶舱", "客舱", "货舱"]	驾驶舱	Pilot works in the cockpit.	easy	LOCAL_CURRICULUM	t	2	2026-05-18 23:51:26.433604+00
661767e1-93c7-40ee-9bdb-2dceb9faf4dd	13663a5c-2f89-49da-9e7d-3caf0a2405e5	What does "runway" mean?	["跑道", "机翼", "驾驶舱", "螺旋桨"]	跑道	Runway 是飞机起飞和降落的跑道。	easy	LOCAL_CURRICULUM	t	1	2026-05-18 23:51:26.433604+00
890b7459-9bf9-4dad-8702-f2aa9363f933	9b81cecb-c462-457a-8c47-dc3f891afc1c	Which phrase is used when you need ATC to repeat a transmission?	["Say again", "Standby", "Affirm", "Maintain"]	Say again	“Say again”用于请求重复上一条信息。	easy	LOCAL_CURRICULUM	t	5	2026-05-18 23:51:26.433604+00
85e20aa1-3c96-4218-9626-1a06813532ca	9b81cecb-c462-457a-8c47-dc3f891afc1c	Where do passengers usually go right before boarding?	["Runway", "Gate", "Control tower", "Hangar"]	Gate	登机前旅客在登机口等待。	easy	LOCAL_CURRICULUM	t	4	2026-05-18 23:51:26.433604+00
167bc1c1-4337-4bee-8438-5568bcb08864	9b81cecb-c462-457a-8c47-dc3f891afc1c	“Where is baggage claim?” means:	["登机口在哪里？", "行李提取处在哪里？", "安检在哪里？", "塔台在哪里？"]	行李提取处在哪里？	baggage claim 即行李提取处。	easy	LOCAL_CURRICULUM	t	3	2026-05-18 23:51:26.433604+00
043578b4-969c-4f70-9be8-79ff9c8da526	9b81cecb-c462-457a-8c47-dc3f891afc1c	Passengers wait at the ____ before boarding.	["runway", "hangar", "gate", "tower"]	gate	登机前通常在 gate 等候。	easy	LOCAL_CURRICULUM	t	2	2026-05-18 23:51:26.433604+00
71de64ca-db82-40bc-8d15-609ca9fa3fae	9b81cecb-c462-457a-8c47-dc3f891afc1c	What is "boarding pass" in Chinese?	["安检", "登机牌", "航站楼", "值机柜台"]	登机牌	Boarding pass 指登机牌。	easy	LOCAL_CURRICULUM	t	1	2026-05-18 23:51:26.433604+00
d2cfa42c-767a-4ccb-b736-6dd53295dfff	63df1f08-77b2-43cb-b0d6-0719acc7420b	Which phrase is used to request repetition of all after a specific word?	["Read back", "All before", "Say again all after", "Wilco"]	Say again all after	用于请求从某一词之后全部重说。	hard	FAA_PCG	t	10	2026-05-18 23:51:26.433604+00
253289e2-1e32-4890-a630-e277f265788e	63df1f08-77b2-43cb-b0d6-0719acc7420b	In standard phraseology, what does "Stand by" mean?	["I cannot hear you", "Wait and I will call you back", "Cleared to proceed", "Say again all after"]	Wait and I will call you back	Stand by 用于要求对方等待，稍后回复。	medium	FAA_PCG	t	9	2026-05-18 23:51:26.433604+00
650df74d-3c41-4a59-80f9-8f0d08f9fe63	63df1f08-77b2-43cb-b0d6-0719acc7420b	Which phrase asks ATC to repeat because communication is difficult?	["Negative", "Words twice", "Maintain", "Expedite"]	Words twice	FAA PCG: “Words twice”用于请求每句话说两遍。	hard	FAA_PCG	t	8	2026-05-18 23:51:26.433604+00
939bdd0b-a58a-41b2-97a4-7b8e8005561e	63df1f08-77b2-43cb-b0d6-0719acc7420b	ATC says "line up and wait runway 27". What should the pilot do?	["Taxi back to gate", "Enter runway 27 and wait for takeoff clearance", "Take off immediately", "Hold short of runway 27"]	Enter runway 27 and wait for takeoff clearance	进入跑道等待，不等同于起飞许可。	medium	FAA_PCG	t	7	2026-05-18 23:51:26.433604+00
dadf6dcb-0a64-4511-b3be-4786e61ba7d1	63df1f08-77b2-43cb-b0d6-0719acc7420b	In FAA glossary, "Affirmative" means:	["Stand by", "Maybe", "Yes", "Message received"]	Yes	FAA PCG: Affirmative = Yes。	easy	FAA_PCG	t	6	2026-05-18 23:51:26.433604+00
323c04fb-f912-46f4-b34c-4338e9b1c986	63df1f08-77b2-43cb-b0d6-0719acc7420b	In standard ATC phraseology, "Wilco" means:	["Wait for my call", "I have received your message, understand it, and will comply", "Repeat your message", "Unable to comply"]	I have received your message, understand it, and will comply	FAA PCG: Wilco = will comply。	medium	FAA_PCG	t	5	2026-05-18 23:51:26.433604+00
98ce1e0d-f3a8-44a9-b4b0-01408c9305bb	63df1f08-77b2-43cb-b0d6-0719acc7420b	In standard ATC phraseology, "Roger" means:	["Yes", "No", "I have received all of your last transmission", "I will comply with your instruction"]	I have received all of your last transmission	FAA PCG: Roger 仅表示“收到”，不用于回答是/否。	medium	FAA_PCG	t	4	2026-05-18 23:51:26.433604+00
5ee218b3-ce7f-4c96-b5ed-dcc33d8835b6	63df1f08-77b2-43cb-b0d6-0719acc7420b	What does "takeoff" mean?	["滑行", "复飞", "起飞", "着陆"]	起飞	takeoff 即起飞。	easy	LOCAL_CURRICULUM	t	3	2026-05-18 23:51:26.433604+00
ee3ed8f8-a7e6-4460-8a37-f5d2f71f3100	63df1f08-77b2-43cb-b0d6-0719acc7420b	“Maintain heading 090.” means:	["保持高度 9000", "保持速度 90", "保持航向 090", "向右转 90 度"]	保持航向 090	heading 是航向。	medium	LOCAL_CURRICULUM	t	2	2026-05-18 23:51:26.433604+00
b1625bf7-3be4-4305-98b6-b365604b3930	63df1f08-77b2-43cb-b0d6-0719acc7420b	Request landing _____.	["gate", "clearance", "weather", "fuel"]	clearance	标准说法是 request landing clearance。	easy	LOCAL_CURRICULUM	t	1	2026-05-18 23:51:26.433604+00
9a03d603-8f64-4c83-85d1-725218d4d48f	afb9a499-36dd-4c68-826b-e4d70308fc70	Which METAR weather code means fog?	["BR", "FG", "HZ", "RA"]	FG	FG 表示雾（fog）。	easy	AVWX_DATA	t	14	2026-05-18 23:51:26.433604+00
50ab4b93-2b23-4a0d-a7f9-2c17cdcb931a	afb9a499-36dd-4c68-826b-e4d70308fc70	In METAR, what does BKN030 indicate?	["Broken cloud base at 3000 feet", "Visibility 3000 meters", "Wind 030 at 30 knots", "Temperature 30C"]	Broken cloud base at 3000 feet	BKN030 表示 3000 英尺多云（broken）。	medium	AVWX_DATA	t	13	2026-05-18 23:51:26.433604+00
07fccee5-c391-4cf8-b2ec-de0cd781f28f	afb9a499-36dd-4c68-826b-e4d70308fc70	Scheduled TAF issuance times are typically:	["Every 3 hours at 0300/0900/1500/2100Z", "Every 6 hours at 0000/0600/1200/1800Z", "Only once daily at 1200Z", "Every hour on the hour"]	Every 6 hours at 0000/0600/1200/1800Z	常规 TAF 一般每 6 小时发布一次。	hard	AVWX_DATA	t	12	2026-05-18 23:51:26.433604+00
e987c878-e6d3-41ed-82d0-d582506eecb4	afb9a499-36dd-4c68-826b-e4d70308fc70	Which statement best describes METAR?	["Airport forecast for tomorrow", "Observed weather report for an aerodrome", "Upper-air turbulence warning", "Runway maintenance notice"]	Observed weather report for an aerodrome	METAR 是机场例行实况天气报告。	medium	AVWX_DATA	t	11	2026-05-18 23:51:26.433604+00
10d00021-0d84-405f-8c9c-3802692e8afd	afb9a499-36dd-4c68-826b-e4d70308fc70	In METAR code 27015G25KT, what does G25 mean?	["Wind 25 degrees", "Gusting to 25 knots", "Ground speed 25 knots", "Temperature 25C"]	Gusting to 25 knots	G 后数字表示阵风峰值速度。	medium	AVWX_DATA	t	10	2026-05-18 23:51:26.433604+00
5b20ca12-74aa-42b5-b015-2c9680079790	afb9a499-36dd-4c68-826b-e4d70308fc70	What does CAVOK stand for?	["Cloud And Visibility Overcast", "Ceiling And Visibility OK", "Calm Air Visibility OK", "Cloud Above Visual OK"]	Ceiling And Visibility OK	CAVOK 表示云底高和能见度满足良好条件。	medium	AVWX_DATA	t	9	2026-05-18 23:51:26.433604+00
2347365c-7f84-4998-85be-8b8e8041ab97	afb9a499-36dd-4c68-826b-e4d70308fc70	In METAR, what does TEMPO indicate?	["Permanent change", "Temporary change", "No change", "Forecast canceled"]	Temporary change	TEMPO 表示短时变化。	medium	AVWX_DATA	t	8	2026-05-18 23:51:26.433604+00
2e516375-c6b6-426f-ae0a-5db8f8494dbb	afb9a499-36dd-4c68-826b-e4d70308fc70	If you hear "expect turbulence", you should:	["Turn off seatbelt sign", "Fasten your seatbelt", "Open cabin door", "Stand up"]	Fasten your seatbelt	预计颠簸时应系紧安全带。	easy	LOCAL_CURRICULUM	t	7	2026-05-18 23:51:26.433604+00
bc4b7e59-a331-4b16-856b-bec7e1a60e49	afb9a499-36dd-4c68-826b-e4d70308fc70	What is "crosswind"?	["Wind from behind", "Wind from side", "Wind from front", "No wind"]	Wind from side	crosswind 指来自侧面的风。	easy	LOCAL_CURRICULUM	t	6	2026-05-18 23:51:26.433604+00
86b16f89-ce99-4c9c-bc55-8aa0f6040bd0	afb9a499-36dd-4c68-826b-e4d70308fc70	"Ceiling" in aviation weather refers to:	["Cloud height", "Building height", "Mountain height", "Runway length"]	Cloud height	Ceiling 指最低云层高度。	easy	LOCAL_CURRICULUM	t	5	2026-05-18 23:51:26.433604+00
cb467056-b1a7-4095-a0b1-b9264c87223b	afb9a499-36dd-4c68-826b-e4d70308fc70	What should pilots avoid during thunderstorms?	["Cloud flying", "Direct flight path", "Turbulence zones", "Night flying"]	Turbulence zones	雷暴常伴随强颠簸，应避免进入颠簸区域。	medium	LOCAL_CURRICULUM	t	4	2026-05-18 23:51:26.433604+00
99d97769-5589-4bad-90c5-b4bdcd968688	afb9a499-36dd-4c68-826b-e4d70308fc70	“Runway visual range” refers to:	["发动机推力", "跑道视程", "塔台高度", "风切变强度"]	跑道视程	Runway visual range 即 RVR。	medium	LOCAL_CURRICULUM	t	3	2026-05-18 23:51:26.433604+00
9c8522f9-da96-41f6-bf50-c9886be69e48	afb9a499-36dd-4c68-826b-e4d70308fc70	Which one is dangerous weather?	["headwind", "thunderstorm", "clear sky", "tailwind"]	thunderstorm	雷暴是典型危险天气。	medium	LOCAL_CURRICULUM	t	2	2026-05-18 23:51:26.433604+00
d677e465-fa16-438b-b614-02c402367ffc	afb9a499-36dd-4c68-826b-e4d70308fc70	What is "visibility" in aviation?	["能见度", "高度", "速度", "温度"]	能见度	Visibility 指能看多远。	easy	LOCAL_CURRICULUM	t	1	2026-05-18 23:51:26.433604+00
6c2e9d73-6ad1-4288-8bfc-fc36f8124c79	2f840ca6-2a33-4431-9875-653dd1bbf18c	Which transponder code should be selected for unlawful interference?	["7000", "7600", "7700", "7500"]	7500	非法干扰/劫机代码为 7500。	easy	ICAO_DOC	t	9	2026-05-18 23:51:26.433604+00
d86b822e-af84-45ca-b0e0-beb5a1c435a5	2f840ca6-2a33-4431-9875-653dd1bbf18c	Which call should be used for a serious medical issue without immediate aircraft control loss?	["MAYDAY", "PAN-PAN", "ROGER", "STANDBY"]	PAN-PAN	医疗紧急通常使用 PAN-PAN。	medium	ICAO_DOC	t	8	2026-05-18 23:51:26.433604+00
fa24cd07-f98d-45d9-9f00-62c66f871129	2f840ca6-2a33-4431-9875-653dd1bbf18c	Which transponder code is associated with unlawful interference/hijack?	["7500", "7600", "7700", "1200"]	7500	7500 用于非法干扰/劫机。	easy	ICAO_DOC	t	7	2026-05-18 23:51:26.433604+00
0e67cc47-c22e-44c5-9a8c-99c456294505	2f840ca6-2a33-4431-9875-653dd1bbf18c	Which transponder code indicates communication failure?	["7500", "7600", "7700", "7000"]	7600	7600 表示通信故障。	easy	ICAO_DOC	t	6	2026-05-18 23:51:26.433604+00
0527f781-1d02-4f68-8a9b-5640dad7c306	2f840ca6-2a33-4431-9875-653dd1bbf18c	What does PAN-PAN indicate?	["Distress requiring immediate assistance", "Urgency message not requiring immediate assistance", "Communication test", "Runway inspection request"]	Urgency message not requiring immediate assistance	PAN-PAN 是紧急但非立即危及生命的情况。	medium	SKYBRARY_EMG	t	5	2026-05-18 23:51:26.433604+00
710fcb6a-ecd5-40b7-ada3-765140c38553	2f840ca6-2a33-4431-9875-653dd1bbf18c	What does MAYDAY indicate?	["Routine request", "Urgency without immediate danger", "Distress requiring immediate assistance", "Weather report request"]	Distress requiring immediate assistance	MAYDAY 表示严重且迫切危险，需要立即援助。	medium	SKYBRARY_EMG	t	4	2026-05-18 23:51:26.433604+00
da9d1053-2672-4e20-975c-f58591d72595	2f840ca6-2a33-4431-9875-653dd1bbf18c	Emergency transponder code is:	["7500", "7600", "7700", "7000"]	7700	7700 是通用紧急代码。	medium	ICAO_DOC	t	3	2026-05-18 23:51:26.433604+00
26fab089-038d-4c37-ae9d-169b92522ad2	2f840ca6-2a33-4431-9875-653dd1bbf18c	What does "evacuate" mean?	["紧急撤离", "继续滑行", "等待许可", "保持高度"]	紧急撤离	evacuate 表示紧急疏散/撤离。	easy	LOCAL_CURRICULUM	t	2	2026-05-18 23:51:26.433604+00
2b5e990a-608a-4c5d-a977-937cdb6ed219	2f840ca6-2a33-4431-9875-653dd1bbf18c	Which call has highest emergency priority?	["Standby", "PAN-PAN", "MAYDAY", "Wilco"]	MAYDAY	MAYDAY 用于生命危险场景。	easy	SKYBRARY_EMG	t	1	2026-05-18 23:51:26.433604+00
\.


--
-- Data for Name: sentences; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sentences (id, module_id, english, chinese, audio_url, display_order, created_at) FROM stdin;
9029e0c1-4f27-4ba2-a2a9-4179ef8fee40	13663a5c-2f89-49da-9e7d-3caf0a2405e5	I need to check in first.	我需要先值机。	\N	3	2026-05-18 23:51:26.433604+00
446a97ff-ef26-484f-903e-7a747a70d231	13663a5c-2f89-49da-9e7d-3caf0a2405e5	How do I get to the terminal?	我该怎么去航站楼？	\N	2	2026-05-18 23:51:26.433604+00
e75f8b51-28c6-4229-9485-e11f918f1539	13663a5c-2f89-49da-9e7d-3caf0a2405e5	Where is the gate?	登机口在哪里？	\N	1	2026-05-18 23:51:26.433604+00
0447f3b8-e380-49f3-b74b-7a850aca0f16	9b81cecb-c462-457a-8c47-dc3f891afc1c	What time does the flight board?	航班什么时候登机？	\N	3	2026-05-18 23:51:26.433604+00
9436d119-ace5-43b8-b772-30f5597e934a	9b81cecb-c462-457a-8c47-dc3f891afc1c	Where is the security check?	安检在哪里？	\N	2	2026-05-18 23:51:26.433604+00
47250d79-c9ab-40e4-aa77-ca3bf6362cc2	9b81cecb-c462-457a-8c47-dc3f891afc1c	Can I have a window seat?	我可以要一个靠窗的座位吗？	\N	1	2026-05-18 23:51:26.433604+00
9ba3f17b-54b9-4070-b1f8-b29d6e64d00a	63df1f08-77b2-43cb-b0d6-0719acc7420b	Taxi to runway.	滑行至跑道。	\N	4	2026-05-18 23:51:26.433604+00
8b5490c6-2831-4ea5-8815-b5508b14507a	63df1f08-77b2-43cb-b0d6-0719acc7420b	Cleared to land.	准许降落。	\N	3	2026-05-18 23:51:26.433604+00
c76b1e88-78a8-4cdc-8636-06f1caea239b	63df1f08-77b2-43cb-b0d6-0719acc7420b	Request landing clearance.	请求降落许可。	\N	2	2026-05-18 23:51:26.433604+00
50420659-966d-4488-9a50-017c3c5859af	63df1f08-77b2-43cb-b0d6-0719acc7420b	Ready for takeoff.	准备起飞。	\N	1	2026-05-18 23:51:26.433604+00
85d1112e-51b2-476d-a84c-9b173fb9d31a	afb9a499-36dd-4c68-826b-e4d70308fc70	Runway visual range is 1000 meters.	跑道视程1000米。	\N	6	2026-05-18 23:51:26.433604+00
b8f33008-d016-4c97-a8dd-add0d9917a87	afb9a499-36dd-4c68-826b-e4d70308fc70	Ceiling is 800 feet with broken clouds.	云幕高度800英尺，多云。	\N	5	2026-05-18 23:51:26.433604+00
ee112f63-560d-484e-a257-16062c37aba3	afb9a499-36dd-4c68-826b-e4d70308fc70	Wind is from the west at 15 knots.	风向西，风速15节。	\N	4	2026-05-18 23:51:26.433604+00
18ae01d2-dc42-4a76-b93a-1279166bb0f5	afb9a499-36dd-4c68-826b-e4d70308fc70	Expect turbulence during descent.	下降过程中预计有颠簸。	\N	3	2026-05-18 23:51:26.433604+00
e680d82e-a958-439b-bd05-5b702b6995b8	afb9a499-36dd-4c68-826b-e4d70308fc70	Are there any thunderstorms on the route?	航线上有雷暴吗？	\N	2	2026-05-18 23:51:26.433604+00
79e13a07-1604-4002-957d-088cf841a934	afb9a499-36dd-4c68-826b-e4d70308fc70	What is the visibility?	能见度是多少？	\N	1	2026-05-18 23:51:26.433604+00
d9976a0e-e88c-439f-8a30-55a948f7623a	2f840ca6-2a33-4431-9875-653dd1bbf18c	Leave all luggage behind and evacuate immediately.	请不要携带行李并立即撤离。	\N	4	2026-05-18 23:51:26.433604+00
f38ce5af-ad7c-4b60-8ccd-17d061ecb7d3	2f840ca6-2a33-4431-9875-653dd1bbf18c	Emergency services standing by.	应急救援已待命。	\N	3	2026-05-18 23:51:26.433604+00
f8ae5768-19ca-4103-87db-7352043646cf	2f840ca6-2a33-4431-9875-653dd1bbf18c	PAN-PAN, low fuel, request priority landing.	紧急呼叫，低油量，请求优先降落。	\N	2	2026-05-18 23:51:26.433604+00
56f375c6-aead-467f-8ae4-31ed50c03b62	2f840ca6-2a33-4431-9875-653dd1bbf18c	MAYDAY, MAYDAY, MAYDAY, request immediate landing.	遇险呼叫，请求立即降落。	\N	1	2026-05-18 23:51:26.433604+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, username, password_hash, nickname, avatar_url, title, level, exp, streak_days, badges, created_at, updated_at) FROM stdin;
d5c263c6-e1e7-41bf-b444-5ffc1f4ad478	demo_student	$2a$10$Qx0j.8xJ2D7m9W8bq8x9UuM0xk8Z9kcvxA2A8xQ.8yN8uCwQ3Q9k2	演示学员	\N	新手飞行员	1	120	2	[]	2026-05-18 23:51:26.433604+00	2026-05-18 23:51:26.433604+00
\.


--
-- Data for Name: vocabularies; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.vocabularies (id, module_id, word, translation, image_url, audio_url, example_sentence, display_order, created_at) FROM stdin;
9187eb3c-0608-4aa7-a66e-c03b31467272	13663a5c-2f89-49da-9e7d-3caf0a2405e5	tail	尾翼	\N	\N	The tail has the rudder.	6	2026-05-18 23:51:26.433604+00
da4d49f9-bacb-4c93-bc6a-c68357fe1299	13663a5c-2f89-49da-9e7d-3caf0a2405e5	fuselage	机身	\N	\N	The fuselage is the body of the plane.	5	2026-05-18 23:51:26.433604+00
2dda2590-1798-4d42-975d-a4520722ef4d	13663a5c-2f89-49da-9e7d-3caf0a2405e5	engine	发动机	\N	\N	The engine powers the aircraft.	4	2026-05-18 23:51:26.433604+00
ad079fd1-8931-445e-bf13-3f6d56c6f060	13663a5c-2f89-49da-9e7d-3caf0a2405e5	runway	跑道	\N	\N	The plane is on the runway.	3	2026-05-18 23:51:26.433604+00
bda4350f-5745-4d14-a1c5-f640ab07c57f	13663a5c-2f89-49da-9e7d-3caf0a2405e5	cockpit	驾驶舱	\N	\N	The pilot sits in the cockpit.	2	2026-05-18 23:51:26.433604+00
43cba27c-30af-40ff-8649-cd06cd92db42	13663a5c-2f89-49da-9e7d-3caf0a2405e5	wing	机翼	\N	\N	The wing helps the plane fly.	1	2026-05-18 23:51:26.433604+00
5b866583-ddbb-4cb7-b062-db3abb6e6019	9b81cecb-c462-457a-8c47-dc3f891afc1c	luggage	行李	\N	\N	Where can I pick up my luggage?	5	2026-05-18 23:51:26.433604+00
5cafddc5-5bf1-4ee5-9059-d3ea815ea986	9b81cecb-c462-457a-8c47-dc3f891afc1c	gate	登机口	\N	\N	What gate is my flight?	4	2026-05-18 23:51:26.433604+00
d6c798d9-5fc4-4ad1-9363-0f602eb5798b	9b81cecb-c462-457a-8c47-dc3f891afc1c	security	安检	\N	\N	Go through security please.	3	2026-05-18 23:51:26.433604+00
387ce3b2-6743-4931-8007-c5e873a9f195	9b81cecb-c462-457a-8c47-dc3f891afc1c	boarding pass	登机牌	\N	\N	Show me your boarding pass.	2	2026-05-18 23:51:26.433604+00
2deb815b-5de2-4149-875c-eb74ff5e78bb	9b81cecb-c462-457a-8c47-dc3f891afc1c	terminal	航站楼	\N	\N	The terminal is very big.	1	2026-05-18 23:51:26.433604+00
9503a5e7-0b70-46a8-bd25-a153a6cb4a8c	63df1f08-77b2-43cb-b0d6-0719acc7420b	taxi	滑行	\N	\N	Taxi to runway 24.	4	2026-05-18 23:51:26.433604+00
95767d46-80fc-4f01-98a7-4781f77d6184	63df1f08-77b2-43cb-b0d6-0719acc7420b	clearance	许可	\N	\N	We have clearance to land.	3	2026-05-18 23:51:26.433604+00
f274e274-8354-410e-96ad-d29d00510059	63df1f08-77b2-43cb-b0d6-0719acc7420b	landing	降落	\N	\N	We are requesting landing.	2	2026-05-18 23:51:26.433604+00
e5efc8e4-4150-48f1-9405-725dd7706290	63df1f08-77b2-43cb-b0d6-0719acc7420b	takeoff	起飞	\N	\N	We are ready for takeoff.	1	2026-05-18 23:51:26.433604+00
2cd568f0-a6ae-4b20-b176-dd814189119c	afb9a499-36dd-4c68-826b-e4d70308fc70	tailwind	顺风	\N	\N	Tailwind component is 5 knots.	8	2026-05-18 23:51:26.433604+00
98509039-fdd8-4066-b268-2e3ba305dc0c	afb9a499-36dd-4c68-826b-e4d70308fc70	headwind	逆风	\N	\N	Headwind of 20 knots.	7	2026-05-18 23:51:26.433604+00
fd367d48-4eed-4b2c-a1f8-b7dfcdf03025	afb9a499-36dd-4c68-826b-e4d70308fc70	crosswind	侧风	\N	\N	Crosswind on final approach.	6	2026-05-18 23:51:26.433604+00
53052f30-cd00-4a2e-9073-aa261ce7a30b	afb9a499-36dd-4c68-826b-e4d70308fc70	ceiling	云幕高度	\N	\N	Ceiling is 500 feet.	5	2026-05-18 23:51:26.433604+00
146a7aa3-52e7-4351-9f31-2131a35ea833	afb9a499-36dd-4c68-826b-e4d70308fc70	wind shear	风切变	\N	\N	Wind shear warning at runway.	4	2026-05-18 23:51:26.433604+00
7402c645-f40a-4beb-a399-2f55bd1e82dc	afb9a499-36dd-4c68-826b-e4d70308fc70	thunderstorm	雷暴	\N	\N	Thunderstorms in the area.	3	2026-05-18 23:51:26.433604+00
094eec57-8d3c-4f2f-bef9-4d2144f7c822	afb9a499-36dd-4c68-826b-e4d70308fc70	turbulence	颠簸	\N	\N	Expect turbulence at 10,000 feet.	2	2026-05-18 23:51:26.433604+00
9c2f80a4-ecb1-40c5-acfe-41abe9db6c43	afb9a499-36dd-4c68-826b-e4d70308fc70	visibility	能见度	\N	\N	Low visibility on the runway.	1	2026-05-18 23:51:26.433604+00
c4fe9183-9fa3-400c-88da-c0111082fa98	2f840ca6-2a33-4431-9875-653dd1bbf18c	go around	复飞	\N	\N	Unable to land, going around.	6	2026-05-18 23:51:26.433604+00
719d5cf0-cc49-4fca-97c0-fa2e77f324a2	2f840ca6-2a33-4431-9875-653dd1bbf18c	divert	备降	\N	\N	We need to divert to an alternate airport.	5	2026-05-18 23:51:26.433604+00
d58bfab8-e9c1-499e-99d2-0910ad2cb93d	2f840ca6-2a33-4431-9875-653dd1bbf18c	evacuate	紧急撤离	\N	\N	Evacuate the aircraft immediately.	4	2026-05-18 23:51:26.433604+00
3cf6021b-28a4-4ad9-8c43-56b2340e21d8	2f840ca6-2a33-4431-9875-653dd1bbf18c	engine failure	发动机故障	\N	\N	We have an engine failure.	3	2026-05-18 23:51:26.433604+00
b3c41da1-63aa-4b72-90ff-888a532b5616	2f840ca6-2a33-4431-9875-653dd1bbf18c	PAN-PAN	紧急呼叫	\N	\N	PAN-PAN, PAN-PAN, PAN-PAN.	2	2026-05-18 23:51:26.433604+00
974889f1-79cb-4956-92b2-38b82a51035f	2f840ca6-2a33-4431-9875-653dd1bbf18c	MAYDAY	遇险呼叫	\N	\N	MAYDAY, MAYDAY, MAYDAY.	1	2026-05-18 23:51:26.433604+00
\.


--
-- Name: goals goals_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.goals
    ADD CONSTRAINT goals_pkey PRIMARY KEY (id);


--
-- Name: learning_history learning_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learning_history
    ADD CONSTRAINT learning_history_pkey PRIMARY KEY (id);


--
-- Name: modules modules_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.modules
    ADD CONSTRAINT modules_code_key UNIQUE (code);


--
-- Name: modules modules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.modules
    ADD CONSTRAINT modules_pkey PRIMARY KEY (id);


--
-- Name: practice_records practice_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_records
    ADD CONSTRAINT practice_records_pkey PRIMARY KEY (id);


--
-- Name: questions questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_pkey PRIMARY KEY (id);


--
-- Name: sentences sentences_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sentences
    ADD CONSTRAINT sentences_pkey PRIMARY KEY (id);


--
-- Name: questions uq_question_module_text; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT uq_question_module_text UNIQUE (module_id, question_text);


--
-- Name: sentences uq_sentence_module_english; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sentences
    ADD CONSTRAINT uq_sentence_module_english UNIQUE (module_id, english);


--
-- Name: vocabularies uq_vocab_module_word; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vocabularies
    ADD CONSTRAINT uq_vocab_module_word UNIQUE (module_id, word);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: vocabularies vocabularies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vocabularies
    ADD CONSTRAINT vocabularies_pkey PRIMARY KEY (id);


--
-- Name: idx_goals_module; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_goals_module ON public.goals USING btree (module_id);


--
-- Name: idx_goals_user_status_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_goals_user_status_created ON public.goals USING btree (user_id, status, created_at DESC);


--
-- Name: idx_history_module_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_history_module_created ON public.learning_history USING btree (module_id, created_at DESC);


--
-- Name: idx_history_user_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_history_user_created ON public.learning_history USING btree (user_id, created_at DESC);


--
-- Name: idx_modules_active_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_modules_active_order ON public.modules USING btree (is_active, display_order);


--
-- Name: idx_practice_user_correct; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_practice_user_correct ON public.practice_records USING btree (user_id, is_correct);


--
-- Name: idx_practice_user_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_practice_user_created ON public.practice_records USING btree (user_id, created_at DESC);


--
-- Name: idx_practice_user_module_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_practice_user_module_created ON public.practice_records USING btree (user_id, module_id, created_at DESC);


--
-- Name: idx_questions_module_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_questions_module_active ON public.questions USING btree (module_id, is_active, display_order);


--
-- Name: idx_questions_source_tag; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_questions_source_tag ON public.questions USING btree (source_tag);


--
-- Name: idx_sentences_module_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sentences_module_order ON public.sentences USING btree (module_id, display_order);


--
-- Name: idx_users_level; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_level ON public.users USING btree (level);


--
-- Name: idx_vocabularies_module_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_vocabularies_module_order ON public.vocabularies USING btree (module_id, display_order);


--
-- Name: users trigger_users_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();


--
-- Name: goals goals_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.goals
    ADD CONSTRAINT goals_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id);


--
-- Name: goals goals_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.goals
    ADD CONSTRAINT goals_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: learning_history learning_history_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learning_history
    ADD CONSTRAINT learning_history_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id) ON DELETE SET NULL;


--
-- Name: learning_history learning_history_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learning_history
    ADD CONSTRAINT learning_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: practice_records practice_records_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_records
    ADD CONSTRAINT practice_records_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id) ON DELETE CASCADE;


--
-- Name: practice_records practice_records_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.practice_records
    ADD CONSTRAINT practice_records_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: questions questions_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.questions
    ADD CONSTRAINT questions_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id) ON DELETE CASCADE;


--
-- Name: sentences sentences_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sentences
    ADD CONSTRAINT sentences_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id) ON DELETE CASCADE;


--
-- Name: vocabularies vocabularies_module_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vocabularies
    ADD CONSTRAINT vocabularies_module_id_fkey FOREIGN KEY (module_id) REFERENCES public.modules(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict csQ8ygh49OlOyykg8hMa6ySsqJBMNjfncev3N93QbdcuGLDnGFVacVJLPNHUnyG

