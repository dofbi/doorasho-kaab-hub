-- Fix function search path for generate_tracking_code
CREATE OR REPLACE FUNCTION public.generate_tracking_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  code TEXT;
BEGIN
  code := 'DK-' || 
          UPPER(SUBSTRING(MD5(gen_random_uuid()::TEXT) FROM 1 FOR 4)) || 
          '-' || 
          UPPER(SUBSTRING(MD5(NOW()::TEXT || gen_random_uuid()::TEXT) FROM 1 FOR 4));
  RETURN code;
END;
$$;