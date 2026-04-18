-- Function to notify all admins when a new ambassador application is submitted
CREATE OR REPLACE FUNCTION public.notify_admins_on_new_ambassador_application()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.admin_notifications (user_id, title, message, type, incident_id)
  SELECT 
    ur.user_id,
    'New ambassador application',
    NEW.full_name || ' from ' || NEW.city || ' applied to be an ambassador.',
    'ambassador_application',
    NULL
  FROM public.user_roles ur
  WHERE ur.role = 'admin';

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'notify_admins_on_new_ambassador_application failed: %', SQLERRM;
  RETURN NEW;
END;
$$;

-- Trigger on insert
DROP TRIGGER IF EXISTS trg_notify_admins_on_new_ambassador_application ON public.ambassador_applications;
CREATE TRIGGER trg_notify_admins_on_new_ambassador_application
AFTER INSERT ON public.ambassador_applications
FOR EACH ROW
EXECUTE FUNCTION public.notify_admins_on_new_ambassador_application();