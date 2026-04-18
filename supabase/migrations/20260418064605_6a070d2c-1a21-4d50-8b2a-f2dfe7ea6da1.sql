-- Enable pg_net for async HTTP calls from the database
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Trigger function: calls notify-admin-new-incident edge function after insert
CREATE OR REPLACE FUNCTION public.notify_admin_on_new_incident()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_id bigint;
BEGIN
  SELECT net.http_post(
    url := 'https://xclymrsgvnenmdndratd.supabase.co/functions/v1/notify-admin-new-incident',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhjbHltcnNndm5lbm1kbmRyYXRkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkzNTg5MDIsImV4cCI6MjA4NDkzNDkwMn0.zmH17oeKVWUlw54D0Aoc6b1zj41KTFSBTiYnbP3M90M'
    ),
    body := jsonb_build_object(
      'incidentId', NEW.id,
      'trackingCode', NEW.tracking_code,
      'incidentTitle', NEW.title,
      'incidentType', NEW.incident_type,
      'location', NEW.location,
      'region', NEW.region,
      'city', NEW.city,
      'district', NEW.district,
      'priority', NEW.priority,
      'incidentDate', NEW.incident_date,
      'incidentTime', NEW.incident_time
    ),
    timeout_milliseconds := 5000
  ) INTO request_id;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Never block the insert if the HTTP call fails to dispatch
  RAISE WARNING 'notify_admin_on_new_incident failed: %', SQLERRM;
  RETURN NEW;
END;
$$;

-- Drop existing trigger if present, then create
DROP TRIGGER IF EXISTS trg_notify_admin_on_new_incident ON public.incidents;

CREATE TRIGGER trg_notify_admin_on_new_incident
AFTER INSERT ON public.incidents
FOR EACH ROW
EXECUTE FUNCTION public.notify_admin_on_new_incident();