-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "EventTeamStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "EventMemberGender" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "EventSchoolSegment" AS ENUM ('PRIMARY', 'JUNIOR', 'SENIOR');

-- CreateEnum
CREATE TYPE "EventSubjectCategory" AS ENUM ('TECH', 'CULTURAL');

-- CreateEnum
CREATE TYPE "EventAttachmentType" AS ENUM ('SAFETY_COMMITMENT', 'INSURANCE', 'SUMMARY', 'OTHER');

-- CreateEnum
CREATE TYPE "EventAuditAction" AS ENUM ('TEAM_CREATED', 'TEAM_UPDATED', 'MEMBER_CREATED', 'MEMBER_UPDATED', 'MEMBER_DELETED', 'SUBJECT_ATTACHED', 'SUBJECT_REMOVED', 'INSTRUCTOR_CREATED', 'INSTRUCTOR_UPDATED', 'ATTACHMENT_UPLOADED', 'ATTACHMENT_REPLACED', 'ATTACHMENT_DELETED', 'STATUS_CHANGED', 'TEAM_ID_RESET');

-- CreateTable
CREATE TABLE "event_competitions" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "description" TEXT,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "event_date" TIMESTAMP(3) NOT NULL,
    "location" TEXT NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_competitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_age_groups" (
    "id" SERIAL NOT NULL,
    "event_id" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "segment" "EventSchoolSegment" NOT NULL,
    "gender" "EventMemberGender",
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "event_age_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_subjects" (
    "id" SERIAL NOT NULL,
    "event_id" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "EventSubjectCategory" NOT NULL,
    "allowedSegments" "EventSchoolSegment"[],
    "is_cultural_allow" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "event_subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_teams" (
    "id" SERIAL NOT NULL,
    "event_id" INTEGER NOT NULL,
    "team_code" CHAR(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "full_name" TEXT NOT NULL,
    "short_name" TEXT,
    "leader_name" TEXT NOT NULL,
    "leader_phone" TEXT NOT NULL,
    "leader_email" TEXT,
    "status" "EventTeamStatus" NOT NULL DEFAULT 'DRAFT',
    "rejection_note" TEXT,
    "submitted_at" TIMESTAMP(3),
    "reviewed_at" TIMESTAMP(3),
    "reviewed_by" INTEGER,
    "ip_history" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_team_members" (
    "id" SERIAL NOT NULL,
    "team_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "student_no" TEXT,
    "id_number_encrypted" TEXT,
    "id_number_last4" TEXT,
    "phone" TEXT,
    "age_group_id" INTEGER NOT NULL,
    "instructor_id" INTEGER,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_team_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_team_member_subjects" (
    "id" SERIAL NOT NULL,
    "member_id" INTEGER NOT NULL,
    "subject_id" INTEGER NOT NULL,

    CONSTRAINT "event_team_member_subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_instructors" (
    "id" SERIAL NOT NULL,
    "team_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "instructor_no" TEXT,
    "id_number_encrypted" TEXT,
    "id_number_last4" TEXT,
    "phone" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_instructors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_attachments" (
    "id" SERIAL NOT NULL,
    "team_id" INTEGER NOT NULL,
    "type" "EventAttachmentType" NOT NULL,
    "filename" TEXT NOT NULL,
    "storage_key" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "uploaded_ip" TEXT,
    "uploaded_ua" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_audit_logs" (
    "id" SERIAL NOT NULL,
    "team_id" INTEGER NOT NULL,
    "action" "EventAuditAction" NOT NULL,
    "actor_type" TEXT NOT NULL,
    "actor_label" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "event_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "event_competitions_status_end_date_idx" ON "event_competitions"("status", "end_date");

-- CreateIndex
CREATE INDEX "event_competitions_year_idx" ON "event_competitions"("year");

-- CreateIndex
CREATE INDEX "event_age_groups_event_id_sort_order_idx" ON "event_age_groups"("event_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "event_age_groups_event_id_code_key" ON "event_age_groups"("event_id", "code");

-- CreateIndex
CREATE INDEX "event_subjects_event_id_sort_order_idx" ON "event_subjects"("event_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "event_subjects_event_id_code_key" ON "event_subjects"("event_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "event_teams_team_code_key" ON "event_teams"("team_code");

-- CreateIndex
CREATE INDEX "event_teams_event_id_status_idx" ON "event_teams"("event_id", "status");

-- CreateIndex
CREATE INDEX "event_teams_status_submitted_at_idx" ON "event_teams"("status", "submitted_at");

-- CreateIndex
CREATE INDEX "event_team_members_team_id_idx" ON "event_team_members"("team_id");

-- CreateIndex
CREATE INDEX "event_team_members_instructor_id_idx" ON "event_team_members"("instructor_id");

-- CreateIndex
CREATE UNIQUE INDEX "event_team_members_team_id_id_number_encrypted_key" ON "event_team_members"("team_id", "id_number_encrypted");

-- CreateIndex
CREATE UNIQUE INDEX "event_team_member_subjects_member_id_subject_id_key" ON "event_team_member_subjects"("member_id", "subject_id");

-- CreateIndex
CREATE INDEX "event_instructors_team_id_idx" ON "event_instructors"("team_id");

-- CreateIndex
CREATE UNIQUE INDEX "event_instructors_team_id_id_number_encrypted_key" ON "event_instructors"("team_id", "id_number_encrypted");

-- CreateIndex
CREATE INDEX "event_attachments_team_id_type_idx" ON "event_attachments"("team_id", "type");

-- CreateIndex
CREATE INDEX "event_audit_logs_team_id_created_at_idx" ON "event_audit_logs"("team_id", "created_at");

-- CreateIndex
CREATE INDEX "event_audit_logs_action_created_at_idx" ON "event_audit_logs"("action", "created_at");

-- AddForeignKey
ALTER TABLE "event_age_groups" ADD CONSTRAINT "event_age_groups_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "event_competitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_subjects" ADD CONSTRAINT "event_subjects_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "event_competitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_teams" ADD CONSTRAINT "event_teams_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "event_competitions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_team_members" ADD CONSTRAINT "event_team_members_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "event_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_team_members" ADD CONSTRAINT "event_team_members_age_group_id_fkey" FOREIGN KEY ("age_group_id") REFERENCES "event_age_groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_team_members" ADD CONSTRAINT "event_team_members_instructor_id_fkey" FOREIGN KEY ("instructor_id") REFERENCES "event_instructors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_team_member_subjects" ADD CONSTRAINT "event_team_member_subjects_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "event_team_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_team_member_subjects" ADD CONSTRAINT "event_team_member_subjects_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "event_subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_instructors" ADD CONSTRAINT "event_instructors_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "event_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_attachments" ADD CONSTRAINT "event_attachments_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "event_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_audit_logs" ADD CONSTRAINT "event_audit_logs_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "event_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
