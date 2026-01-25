-- Create RLS policies for the evidence storage bucket
-- Allow anyone to upload evidence files (for anonymous reporting)
CREATE POLICY "Anyone can upload evidence files"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'evidence');

-- Allow anyone to view evidence files (needed for tracking)
CREATE POLICY "Anyone can view evidence files"
ON storage.objects
FOR SELECT
USING (bucket_id = 'evidence');

-- Add evidence_files column to incidents table to store file paths
ALTER TABLE public.incidents
ADD COLUMN evidence_files text[] DEFAULT NULL;