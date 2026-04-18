CREATE TABLE public.lesson_chapter_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  chapter_id uuid NOT NULL,
  lesson_id uuid NOT NULL,
  course_id uuid NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, chapter_id)
);

CREATE INDEX idx_lcp_user_course ON public.lesson_chapter_progress (user_id, course_id);
CREATE INDEX idx_lcp_user_lesson ON public.lesson_chapter_progress (user_id, lesson_id);

ALTER TABLE public.lesson_chapter_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own progress"
  ON public.lesson_chapter_progress
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own progress"
  ON public.lesson_chapter_progress
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own progress"
  ON public.lesson_chapter_progress
  FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins view all progress"
  ON public.lesson_chapter_progress
  FOR SELECT
  USING (public.is_admin(auth.uid()));