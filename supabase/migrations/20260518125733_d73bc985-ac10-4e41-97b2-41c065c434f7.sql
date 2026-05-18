-- Rebuild incidents_public so lat/lng/evidence come from the normalized tables
DROP VIEW IF EXISTS public.incidents_public;
CREATE VIEW public.incidents_public
WITH (security_invoker = on) AS
SELECT
  i.id,
  i.tracking_code,
  i.incident_type,
  i.title,
  i.description,
  i.location,
  i.city,
  i.district,
  i.region,
  loc.latitude,
  loc.longitude,
  i.incident_date,
  i.incident_time,
  i.status,
  i.resolution,
  COALESCE(ev.files, ARRAY[]::text[]) AS evidence_files,
  i.is_anonymous,
  i.created_at,
  i.updated_at
FROM public.incidents i
LEFT JOIN LATERAL (
  SELECT latitude, longitude
  FROM public.incident_locations
  WHERE incident_id = i.id
  ORDER BY created_at DESC
  LIMIT 1
) loc ON true
LEFT JOIN LATERAL (
  SELECT array_agg(file_path ORDER BY created_at) AS files
  FROM public.incident_evidence_files
  WHERE incident_id = i.id
) ev ON true;

-- Rebuild incidents_restricted with the same normalized source of truth
DROP VIEW IF EXISTS public.incidents_restricted;
CREATE VIEW public.incidents_restricted
WITH (security_invoker = on) AS
SELECT
  i.id,
  i.tracking_code,
  i.incident_type,
  i.title,
  i.description,
  i.location,
  i.city,
  i.region,
  i.district,
  loc.latitude,
  loc.longitude,
  i.incident_date,
  i.incident_time,
  i.status,
  i.resolution,
  COALESCE(ev.files, ARRAY[]::text[]) AS evidence_files,
  i.is_anonymous,
  i.priority,
  i.assigned_to,
  i.pending_status,
  i.pending_status_requested_by,
  i.pending_status_requested_at,
  i.admin_region,
  i.created_at,
  i.updated_at
FROM public.incidents i
LEFT JOIN LATERAL (
  SELECT latitude, longitude
  FROM public.incident_locations
  WHERE incident_id = i.id
  ORDER BY created_at DESC
  LIMIT 1
) loc ON true
LEFT JOIN LATERAL (
  SELECT array_agg(file_path ORDER BY created_at) AS files
  FROM public.incident_evidence_files
  WHERE incident_id = i.id
) ev ON true;