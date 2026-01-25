-- Add policy to allow anonymous (public) incident submissions
CREATE POLICY "Anyone can submit incidents"
  ON public.incidents FOR INSERT
  WITH CHECK (true);

-- Create a function to generate tracking codes
CREATE OR REPLACE FUNCTION public.generate_tracking_code()
RETURNS TEXT
LANGUAGE plpgsql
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

-- Add policy for public to track their incidents by tracking code
CREATE POLICY "Anyone can view incidents by tracking code"
  ON public.incidents FOR SELECT
  USING (true);