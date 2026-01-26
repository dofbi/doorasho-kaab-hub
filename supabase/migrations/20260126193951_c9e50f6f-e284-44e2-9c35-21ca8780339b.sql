-- Insert GPS coordinates system field after the location field
INSERT INTO public.incident_form_fields (
  field_type, label, label_so, is_required, sort_order, 
  is_system_field, system_field_key, options, settings
) VALUES (
  'text', 'GPS Location', 'Goobta GPS', false, 4, 
  true, 'gps_coordinates', '[]'::jsonb, '{"icon": "MapPinned"}'::jsonb
);

-- Update sort_order for subsequent fields to make room for the GPS field
UPDATE public.incident_form_fields 
SET sort_order = sort_order + 1 
WHERE sort_order >= 4 AND system_field_key != 'gps_coordinates';