-- Create table for storing login verification codes
CREATE TABLE public.login_verification_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL,
  code_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  used boolean NOT NULL DEFAULT false
);

-- Create index for efficient lookups by email
CREATE INDEX idx_login_verification_codes_email ON public.login_verification_codes(email);

-- Create index for cleanup of expired codes
CREATE INDEX idx_login_verification_codes_expires_at ON public.login_verification_codes(expires_at);

-- Enable RLS (edge functions use service role key, so no policies needed for regular users)
ALTER TABLE public.login_verification_codes ENABLE ROW LEVEL SECURITY;

-- Only service role can access this table (edge functions)
-- No policies for authenticated users - this table is only accessed via edge functions

-- Create a function to clean up expired codes (can be called periodically)
CREATE OR REPLACE FUNCTION public.cleanup_expired_verification_codes()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.login_verification_codes
  WHERE expires_at < now() OR used = true;
$$;