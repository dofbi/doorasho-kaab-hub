-- Create trusted_devices table for storing device trust tokens
CREATE TABLE public.trusted_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  device_token_hash TEXT NOT NULL,
  device_name TEXT,
  ip_address TEXT,
  trusted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  last_used_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX idx_trusted_devices_user_id ON public.trusted_devices(user_id);
CREATE INDEX idx_trusted_devices_token_hash ON public.trusted_devices(device_token_hash);

-- Enable RLS
ALTER TABLE public.trusted_devices ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can view their own trusted devices
CREATE POLICY "Users can view own trusted devices"
ON public.trusted_devices
FOR SELECT
USING (auth.uid() = user_id);

-- Users can delete their own trusted devices
CREATE POLICY "Users can delete own trusted devices"
ON public.trusted_devices
FOR DELETE
USING (auth.uid() = user_id);

-- Service role can insert trusted devices (edge function uses service role)
CREATE POLICY "Service role can insert trusted devices"
ON public.trusted_devices
FOR INSERT
WITH CHECK (true);

-- Service role can update trusted devices (for last_used_at)
CREATE POLICY "Service role can update trusted devices"
ON public.trusted_devices
FOR UPDATE
USING (true);

-- Admin users can view all trusted devices
CREATE POLICY "Admins can view all trusted devices"
ON public.trusted_devices
FOR SELECT
USING (is_admin(auth.uid()));

-- Admin users can delete any trusted devices
CREATE POLICY "Admins can delete any trusted devices"
ON public.trusted_devices
FOR DELETE
USING (is_admin(auth.uid()));