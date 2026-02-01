-- Add admin_region column to incidents table
ALTER TABLE public.incidents ADD COLUMN admin_region text;

-- Insert new system field for admin_region
INSERT INTO incident_form_fields (
  field_type, 
  label, 
  label_so, 
  is_system_field, 
  system_field_key, 
  is_active, 
  is_required,
  sort_order
) VALUES (
  'select', 
  'Region', 
  'Gobol', 
  true, 
  'admin_region', 
  true, 
  false,
  5
);