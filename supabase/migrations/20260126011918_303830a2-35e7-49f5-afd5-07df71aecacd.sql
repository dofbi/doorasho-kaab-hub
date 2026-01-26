-- Add voter_guide to content_type enum
ALTER TYPE content_type ADD VALUE 'voter_guide';

-- Create polling_stations table
CREATE TABLE public.polling_stations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  region text,
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  hours text DEFAULT '6:00 AM - 8:00 PM',
  phone text,
  capacity text CHECK (capacity IN ('Low', 'Medium', 'High')),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid
);

-- Add index for region-based queries
CREATE INDEX idx_polling_stations_region ON public.polling_stations (region);
CREATE INDEX idx_polling_stations_active ON public.polling_stations (is_active);

-- Create updated_at trigger
CREATE TRIGGER update_polling_stations_updated_at
BEFORE UPDATE ON public.polling_stations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.polling_stations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Anyone can view active polling stations
CREATE POLICY "Anyone can view active polling stations"
ON public.polling_stations FOR SELECT
USING (is_active = true);

-- Admin users can view all polling stations
CREATE POLICY "Admin users can view all polling stations"
ON public.polling_stations FOR SELECT
USING (is_admin_user(auth.uid()));

-- Admins and moderators can insert polling stations
CREATE POLICY "Admins and moderators can insert polling stations"
ON public.polling_stations FOR INSERT
WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

-- Admins and moderators can update polling stations
CREATE POLICY "Admins and moderators can update polling stations"
ON public.polling_stations FOR UPDATE
USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

-- Only admins can delete polling stations
CREATE POLICY "Only admins can delete polling stations"
ON public.polling_stations FOR DELETE
USING (is_admin(auth.uid()));