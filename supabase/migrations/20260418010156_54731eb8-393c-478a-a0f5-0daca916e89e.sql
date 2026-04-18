ALTER TABLE public.course_lessons
  ADD COLUMN IF NOT EXISTS release_at timestamptz,
  ADD COLUMN IF NOT EXISTS drip_days_after integer;

COMMENT ON COLUMN public.course_lessons.release_at IS 'Absolute date/time when this lesson becomes available (drip content). NULL = available immediately.';
COMMENT ON COLUMN public.course_lessons.drip_days_after IS 'Days after course start/enrollment when this lesson unlocks. Used as fallback if release_at is NULL.';