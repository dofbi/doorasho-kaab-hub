-- Create content versions table
CREATE TABLE public.content_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  version_number integer NOT NULL,
  title text NOT NULL,
  excerpt text,
  body text,
  category text,
  tags text[],
  featured_image text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  change_summary text,
  UNIQUE(content_id, version_number)
);

-- Enable RLS
ALTER TABLE public.content_versions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Admin users can view all versions"
ON public.content_versions FOR SELECT
USING (public.is_admin_user(auth.uid()));

CREATE POLICY "Admins and moderators can insert versions"
ON public.content_versions FOR INSERT
WITH CHECK (public.is_admin(auth.uid()) OR public.is_moderator(auth.uid()));

-- Index for faster lookups
CREATE INDEX idx_content_versions_content_id ON public.content_versions(content_id);
CREATE INDEX idx_content_versions_created_at ON public.content_versions(created_at DESC);