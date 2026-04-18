-- Public view exposing only safe fields of accepted ambassador applications
CREATE OR REPLACE VIEW public.ambassadors_public
WITH (security_invoker = true)
AS
SELECT
  id,
  full_name,
  city,
  region,
  photo_url,
  motivation,
  experience,
  occupation,
  education,
  status,
  reviewed_at,
  created_at
FROM public.ambassador_applications
WHERE status = 'accepted';

GRANT SELECT ON public.ambassadors_public TO anon, authenticated;

-- Allow public SELECT on accepted rows so the security_invoker view returns data to anon
CREATE POLICY "Anyone can view accepted ambassadors"
ON public.ambassador_applications
FOR SELECT
TO anon, authenticated
USING (status = 'accepted');