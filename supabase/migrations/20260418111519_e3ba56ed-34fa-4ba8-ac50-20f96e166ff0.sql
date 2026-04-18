ALTER TABLE public.ambassador_applications
ADD COLUMN IF NOT EXISTS photo_url text;

CREATE POLICY "Anyone can upload ambassador photos"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (
  bucket_id = 'content-files'
  AND (storage.foldername(name))[1] = 'ambassadors'
);