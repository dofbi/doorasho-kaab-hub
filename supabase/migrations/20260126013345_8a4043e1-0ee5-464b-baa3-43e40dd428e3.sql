-- Add latitude and longitude columns to incidents table for map visualization
ALTER TABLE public.incidents
ADD COLUMN latitude decimal(10, 8),
ADD COLUMN longitude decimal(11, 8);

-- Add comment for documentation
COMMENT ON COLUMN public.incidents.latitude IS 'GPS latitude coordinate for map visualization';
COMMENT ON COLUMN public.incidents.longitude IS 'GPS longitude coordinate for map visualization';