-- Insert a new incident_time system field
INSERT INTO incident_form_fields (
  field_type,
  label,
  label_so,
  is_required,
  is_active,
  sort_order,
  is_system_field,
  system_field_key,
  options,
  validation,
  settings
) VALUES (
  'time',
  'Incident Time',
  'Waqtiga Dhacdada',
  false,
  true,
  9,
  true,
  'incident_time',
  '[]'::jsonb,
  '{}'::jsonb,
  '{}'::jsonb
);

-- Update the incident_date field label to clarify it's just the date
UPDATE incident_form_fields 
SET label = 'Incident Date', 
    label_so = 'Taariikhda Dhacdada'
WHERE system_field_key = 'incident_date';