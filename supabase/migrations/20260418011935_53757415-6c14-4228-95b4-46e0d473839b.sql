ALTER TABLE public.course_lessons
ADD COLUMN allow_skip_prerequisites boolean NOT NULL DEFAULT false;