-- Create content-files storage bucket for documents and images
INSERT INTO storage.buckets (id, name, public)
VALUES ('content-files', 'content-files', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: Anyone can view content files (public bucket)
CREATE POLICY "Anyone can view content files"
ON storage.objects FOR SELECT
USING (bucket_id = 'content-files');

-- Policy: Admins and moderators can upload content files
CREATE POLICY "Admins and moderators can upload content files"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'content-files' 
  AND (public.is_admin(auth.uid()) OR public.is_moderator(auth.uid()))
);

-- Policy: Admins and moderators can update their uploaded files
CREATE POLICY "Admins and moderators can update content files"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'content-files' 
  AND (public.is_admin(auth.uid()) OR public.is_moderator(auth.uid()))
);

-- Policy: Admins can delete content files
CREATE POLICY "Admins can delete content files"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'content-files' 
  AND public.is_admin(auth.uid())
);