
CREATE OR REPLACE VIEW public.incidents_public AS
SELECT i.id,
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
    i.updated_at,
    i.priority
   FROM public.incidents i
     LEFT JOIN LATERAL ( SELECT incident_locations.latitude, incident_locations.longitude
           FROM public.incident_locations
          WHERE incident_locations.incident_id = i.id
          ORDER BY incident_locations.created_at DESC LIMIT 1) loc ON true
     LEFT JOIN LATERAL ( SELECT array_agg(incident_evidence_files.file_path ORDER BY incident_evidence_files.created_at) AS files
           FROM public.incident_evidence_files
          WHERE incident_evidence_files.incident_id = i.id) ev ON true;

GRANT SELECT ON public.incidents_public TO anon, authenticated;

CREATE OR REPLACE VIEW public.incident_form_responses_public AS
SELECT i.tracking_code, r.id AS response_id, f.id AS field_id, f.label, f.label_so,
       f.field_type, f.sort_order, f.options, r.value
FROM public.incident_form_responses r
JOIN public.incidents i ON i.id = r.incident_id
JOIN public.incident_form_fields f ON f.id = r.field_id
WHERE f.is_system_field = false;

GRANT SELECT ON public.incident_form_responses_public TO anon, authenticated;

CREATE OR REPLACE VIEW public.status_history_public AS
SELECT i.tracking_code, sh.id, sh.old_status, sh.new_status, sh.created_at
FROM public.status_history sh
JOIN public.incidents i ON i.id = sh.incident_id;

GRANT SELECT ON public.status_history_public TO anon, authenticated;
