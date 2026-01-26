-- Create course-media bucket for audio/video files (500MB limit)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('course-media', 'course-media', true, 524288000)
ON CONFLICT (id) DO NOTHING;

-- RLS Policies for course-media bucket
CREATE POLICY "Anyone can view course media"
ON storage.objects FOR SELECT
USING (bucket_id = 'course-media');

CREATE POLICY "Admins and moderators can upload course media"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-media' 
  AND (public.is_admin(auth.uid()) OR public.is_moderator(auth.uid()))
);

CREATE POLICY "Admins and moderators can update course media"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-media' 
  AND (public.is_admin(auth.uid()) OR public.is_moderator(auth.uid()))
);

CREATE POLICY "Admins can delete course media"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-media' 
  AND public.is_admin(auth.uid())
);