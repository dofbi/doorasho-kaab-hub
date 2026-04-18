CREATE OR REPLACE FUNCTION public.notify_user_on_incident_assignment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  request_id bigint;
  should_notify boolean := false;
BEGIN
  IF (TG_OP = 'INSERT') THEN
    should_notify := NEW.assigned_to IS NOT NULL;
  ELSIF (TG_OP = 'UPDATE') THEN
    should_notify := NEW.assigned_to IS NOT NULL
                     AND NEW.assigned_to IS DISTINCT FROM OLD.assigned_to;
  END IF;

  IF should_notify THEN
    SELECT net.http_post(
      url := 'https://xclymrsgvnenmdndratd.supabase.co/functions/v1/notify-incident-assigned',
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
        'assignedToUserId', NEW.assigned_to
      ),
      timeout_milliseconds := 5000
    ) INTO request_id;
  END IF;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'notify_user_on_incident_assignment failed: %', SQLERRM;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_notify_user_on_incident_assignment_ins ON public.incidents;
DROP TRIGGER IF EXISTS trg_notify_user_on_incident_assignment_upd ON public.incidents;

CREATE TRIGGER trg_notify_user_on_incident_assignment_ins
AFTER INSERT ON public.incidents
FOR EACH ROW
EXECUTE FUNCTION public.notify_user_on_incident_assignment();

CREATE TRIGGER trg_notify_user_on_incident_assignment_upd
AFTER UPDATE ON public.incidents
FOR EACH ROW
EXECUTE FUNCTION public.notify_user_on_incident_assignment();