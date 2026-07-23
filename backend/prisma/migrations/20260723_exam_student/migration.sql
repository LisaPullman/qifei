ALTER TABLE "students"
  ADD COLUMN IF NOT EXISTS "student_no" TEXT,
  ADD COLUMN IF NOT EXISTS "password_hash" TEXT,
  ADD COLUMN IF NOT EXISTS "is_public_photo" BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS "students_student_no_key" ON "students"("student_no");

CREATE TABLE IF NOT EXISTS "wrong_questions" (
  "id" SERIAL PRIMARY KEY,
  "student_id" INTEGER NOT NULL REFERENCES "students"("id") ON DELETE CASCADE,
  "question_id" INTEGER NOT NULL REFERENCES "exam_questions"("id") ON DELETE CASCADE,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "removed_at" TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS "wrong_questions_student_removed_idx" ON "wrong_questions"("student_id", "removed_at");
CREATE INDEX IF NOT EXISTS "wrong_questions_created_idx" ON "wrong_questions"("created_at");

CREATE TABLE IF NOT EXISTS "exam_suspicious_events" (
  "id" SERIAL PRIMARY KEY,
  "attempt_id" INTEGER NOT NULL REFERENCES "exam_attempts"("id") ON DELETE CASCADE,
  "student_id" INTEGER NOT NULL REFERENCES "students"("id") ON DELETE CASCADE,
  "event_type" TEXT NOT NULL,
  "payload" JSONB,
  "occurred_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "exam_suspicious_events_attempt_idx" ON "exam_suspicious_events"("attempt_id");
CREATE INDEX IF NOT EXISTS "exam_suspicious_events_student_occurred_idx" ON "exam_suspicious_events"("student_id", "occurred_at");
