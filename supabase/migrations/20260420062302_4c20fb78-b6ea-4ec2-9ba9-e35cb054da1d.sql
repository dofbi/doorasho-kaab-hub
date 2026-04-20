-- 1. Normalize existing data
UPDATE public.ambassador_applications
SET email = lower(trim(email)),
    phone = regexp_replace(phone, '\s+', '', 'g');

-- 2. Remove duplicates (keep earliest by created_at) before creating unique indexes
DELETE FROM public.ambassador_applications a
USING public.ambassador_applications b
WHERE a.created_at > b.created_at
  AND lower(a.email) = lower(b.email);

DELETE FROM public.ambassador_applications a
USING public.ambassador_applications b
WHERE a.created_at > b.created_at
  AND regexp_replace(a.phone, '\s+', '', 'g') = regexp_replace(b.phone, '\s+', '', 'g');

-- 3. Unique indexes
CREATE UNIQUE INDEX IF NOT EXISTS ambassador_applications_email_unique
  ON public.ambassador_applications (lower(email));

CREATE UNIQUE INDEX IF NOT EXISTS ambassador_applications_phone_unique
  ON public.ambassador_applications ((regexp_replace(phone, '\s+', '', 'g')));

-- 4. Duplicate attempt log table
CREATE TABLE IF NOT EXISTS public.ambassador_duplicate_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text,
  phone text,
  full_name text,
  reason text,
  user_agent text,
  attempted_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ambassador_duplicate_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can log a duplicate attempt"
  ON public.ambassador_duplicate_attempts
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view duplicate attempts"
  ON public.ambassador_duplicate_attempts
  FOR SELECT
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete duplicate attempts"
  ON public.ambassador_duplicate_attempts
  FOR DELETE
  USING (is_admin(auth.uid()));

CREATE INDEX IF NOT EXISTS ambassador_duplicate_attempts_attempted_at_idx
  ON public.ambassador_duplicate_attempts (attempted_at DESC);