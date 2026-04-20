CREATE OR REPLACE VIEW public.ambassadors_public
WITH (security_invoker = true) AS
SELECT id, full_name, city, region, photo_url, motivation, experience,
       occupation, education, status, reviewed_at, created_at, custom_data
FROM public.ambassador_applications
WHERE status = 'accepted';