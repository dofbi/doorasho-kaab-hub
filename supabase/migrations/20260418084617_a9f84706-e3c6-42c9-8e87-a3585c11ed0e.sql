-- Update SELECT policy on incidents: viewers see only their assigned incidents
DROP POLICY IF EXISTS "Admin users and supervision can view all incidents" ON public.incidents;

CREATE POLICY "Admin users and supervision can view all incidents"
ON public.incidents
FOR SELECT
USING (
  is_admin(auth.uid())
  OR is_supervision(auth.uid())
  OR (
    is_moderator(auth.uid())
    AND get_user_region(auth.uid()) IS NOT NULL
    AND region = get_user_region(auth.uid())
  )
  OR (
    is_viewer(auth.uid())
    AND assigned_to = auth.uid()
  )
);

-- Update get_incident_for_user: viewer branch now filters by assigned_to
CREATE OR REPLACE FUNCTION public.get_incident_for_user(incident_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  result jsonb;
  user_role text;
  user_region text;
BEGIN
  SELECT role::text INTO user_role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1;

  IF user_role = 'admin' THEN
    SELECT to_jsonb(i.*) INTO result
    FROM public.incidents i
    WHERE i.id = incident_id;

  ELSIF user_role = 'moderator' THEN
    user_region := public.get_user_region(auth.uid());
    IF user_region IS NULL THEN
      RETURN NULL;
    END IF;
    SELECT to_jsonb(i.*) INTO result
    FROM public.incidents i
    WHERE i.id = incident_id
      AND i.region = user_region;

  ELSIF user_role = 'supervision' THEN
    SELECT jsonb_build_object(
      'id', i.id,
      'tracking_code', i.tracking_code,
      'incident_type', i.incident_type,
      'title', i.title,
      'description', i.description,
      'location', i.location,
      'city', i.city,
      'region', i.region,
      'district', i.district,
      'latitude', i.latitude,
      'longitude', i.longitude,
      'incident_date', i.incident_date,
      'incident_time', i.incident_time,
      'status', i.status,
      'resolution', i.resolution,
      'evidence_files', i.evidence_files,
      'is_anonymous', i.is_anonymous,
      'priority', i.priority,
      'assigned_to', i.assigned_to,
      'pending_status', i.pending_status,
      'pending_status_requested_by', i.pending_status_requested_by,
      'pending_status_requested_at', i.pending_status_requested_at,
      'admin_region', i.admin_region,
      'created_at', i.created_at,
      'updated_at', i.updated_at,
      'reporter_name', NULL,
      'reporter_email', NULL,
      'reporter_phone', NULL
    ) INTO result
    FROM public.incidents i
    WHERE i.id = incident_id;

  ELSIF user_role = 'viewer' THEN
    SELECT jsonb_build_object(
      'id', i.id,
      'tracking_code', i.tracking_code,
      'incident_type', i.incident_type,
      'title', i.title,
      'description', i.description,
      'location', i.location,
      'city', i.city,
      'region', i.region,
      'district', i.district,
      'latitude', i.latitude,
      'longitude', i.longitude,
      'incident_date', i.incident_date,
      'incident_time', i.incident_time,
      'status', i.status,
      'resolution', i.resolution,
      'evidence_files', i.evidence_files,
      'is_anonymous', i.is_anonymous,
      'priority', i.priority,
      'assigned_to', i.assigned_to,
      'pending_status', i.pending_status,
      'pending_status_requested_by', i.pending_status_requested_by,
      'pending_status_requested_at', i.pending_status_requested_at,
      'admin_region', i.admin_region,
      'created_at', i.created_at,
      'updated_at', i.updated_at,
      'reporter_name', NULL,
      'reporter_email', NULL,
      'reporter_phone', NULL
    ) INTO result
    FROM public.incidents i
    WHERE i.id = incident_id
      AND i.assigned_to = auth.uid();
  END IF;

  RETURN result;
END;
$function$;