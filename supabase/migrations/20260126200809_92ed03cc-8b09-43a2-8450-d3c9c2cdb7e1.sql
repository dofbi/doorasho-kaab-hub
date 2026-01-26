-- Add new columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN current_city text,
ADD COLUMN polling_station_id uuid REFERENCES public.polling_stations(id);

-- Create index for polling station lookups
CREATE INDEX idx_profiles_polling_station ON public.profiles(polling_station_id);

-- Update the handle_new_user trigger function to include new fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, current_city, polling_station_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.raw_user_meta_data->>'current_city',
    CASE 
      WHEN NEW.raw_user_meta_data->>'polling_station_id' IS NOT NULL 
        AND NEW.raw_user_meta_data->>'polling_station_id' != ''
      THEN (NEW.raw_user_meta_data->>'polling_station_id')::uuid
      ELSE NULL
    END
  );
  RETURN NEW;
END;
$$;