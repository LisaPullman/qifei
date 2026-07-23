ALTER TABLE "wrong_questions"
  ADD COLUMN IF NOT EXISTS "consecutive_correct_count" INTEGER NOT NULL DEFAULT 0;

-- Older answer records may contain the same question more than once. Keep the
-- active record when possible so the unique key can safely prevent new copies.
WITH ranked AS (
  SELECT
    "id",
    ROW_NUMBER() OVER (
      PARTITION BY "student_id", "question_id"
      ORDER BY ("removed_at" IS NULL) DESC, "created_at" ASC, "id" ASC
    ) AS row_number
  FROM "wrong_questions"
)
DELETE FROM "wrong_questions"
WHERE "id" IN (SELECT "id" FROM ranked WHERE row_number > 1);

CREATE UNIQUE INDEX IF NOT EXISTS "wrong_questions_student_question_key"
  ON "wrong_questions"("student_id", "question_id");
