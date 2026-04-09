
-- Add Somali translation columns to course_lessons
ALTER TABLE public.course_lessons
ADD COLUMN IF NOT EXISTS title_so text,
ADD COLUMN IF NOT EXISTS description_so text,
ADD COLUMN IF NOT EXISTS content_so text;

-- Create lesson_chapters table
CREATE TABLE public.lesson_chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.course_lessons(id) ON DELETE CASCADE,
  title text NOT NULL,
  title_so text,
  content text,
  content_so text,
  sort_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.lesson_chapters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view chapters of published lessons"
ON public.lesson_chapters FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.course_lessons cl
    JOIN public.content_items ci ON ci.id = cl.course_id
    WHERE cl.id = lesson_chapters.lesson_id
    AND cl.is_published = true
    AND ci.is_published = true
  )
);

CREATE POLICY "Admin users can view all chapters"
ON public.lesson_chapters FOR SELECT
USING (is_admin_user(auth.uid()));

CREATE POLICY "Admins and moderators can insert chapters"
ON public.lesson_chapters FOR INSERT
WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update chapters"
ON public.lesson_chapters FOR UPDATE
USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Only admins can delete chapters"
ON public.lesson_chapters FOR DELETE
USING (is_admin(auth.uid()));

-- Create chapter_quizzes table
CREATE TABLE public.chapter_quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid NOT NULL REFERENCES public.lesson_chapters(id) ON DELETE CASCADE,
  question text NOT NULL,
  question_so text,
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  options_so jsonb DEFAULT '[]'::jsonb,
  correct_answer_index integer NOT NULL DEFAULT 0,
  explanation text,
  explanation_so text,
  sort_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.chapter_quizzes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view quizzes of published lessons"
ON public.chapter_quizzes FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.lesson_chapters lc
    JOIN public.course_lessons cl ON cl.id = lc.lesson_id
    JOIN public.content_items ci ON ci.id = cl.course_id
    WHERE lc.id = chapter_quizzes.chapter_id
    AND cl.is_published = true
    AND ci.is_published = true
  )
);

CREATE POLICY "Admin users can view all quizzes"
ON public.chapter_quizzes FOR SELECT
USING (is_admin_user(auth.uid()));

CREATE POLICY "Admins and moderators can insert quizzes"
ON public.chapter_quizzes FOR INSERT
WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update quizzes"
ON public.chapter_quizzes FOR UPDATE
USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Only admins can delete quizzes"
ON public.chapter_quizzes FOR DELETE
USING (is_admin(auth.uid()));

-- Add updated_at triggers
CREATE TRIGGER update_lesson_chapters_updated_at
BEFORE UPDATE ON public.lesson_chapters
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_chapter_quizzes_updated_at
BEFORE UPDATE ON public.chapter_quizzes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
