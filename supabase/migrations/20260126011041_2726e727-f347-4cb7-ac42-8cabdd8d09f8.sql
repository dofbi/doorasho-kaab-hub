-- Create course_lessons table
CREATE TABLE public.course_lessons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  lesson_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  video_url TEXT,
  video_size TEXT,
  audio_url TEXT,
  audio_size TEXT,
  duration TEXT,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(course_id, lesson_number)
);

-- Enable RLS
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;

-- Create indexes
CREATE INDEX idx_course_lessons_course_id ON public.course_lessons(course_id);
CREATE INDEX idx_course_lessons_order ON public.course_lessons(course_id, lesson_number);

-- RLS Policies
CREATE POLICY "Anyone can view published lessons of published courses"
ON public.course_lessons FOR SELECT
USING (
  is_published = true 
  AND EXISTS (
    SELECT 1 FROM public.content_items 
    WHERE id = course_lessons.course_id 
    AND is_published = true
  )
);

CREATE POLICY "Admin users can view all lessons"
ON public.course_lessons FOR SELECT
USING (public.is_admin_user(auth.uid()));

CREATE POLICY "Admins and moderators can insert lessons"
ON public.course_lessons FOR INSERT
WITH CHECK (public.is_admin(auth.uid()) OR public.is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update lessons"
ON public.course_lessons FOR UPDATE
USING (public.is_admin(auth.uid()) OR public.is_moderator(auth.uid()));

CREATE POLICY "Admins can delete lessons"
ON public.course_lessons FOR DELETE
USING (public.is_admin(auth.uid()));

-- Add trigger for updated_at
CREATE TRIGGER update_course_lessons_updated_at
BEFORE UPDATE ON public.course_lessons
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();