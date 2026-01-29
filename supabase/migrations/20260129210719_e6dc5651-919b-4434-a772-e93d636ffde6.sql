-- Update the State field's Somali label
UPDATE incident_form_fields
SET label_so = 'Gobolka'
WHERE id = 'b9fb4b78-1ccf-4dd1-9e0e-c7b2170016de';

-- Update Incident Date label
UPDATE incident_form_fields
SET label = 'Incident Date/Time', label_so = 'Taariikhda/Waqtiga Dhacdada'
WHERE id = 'f84f7006-6c85-4ec4-b475-8058253cbc8d';

-- Delete the separate Incident Time field (merging into Date/Time)
DELETE FROM incident_form_fields
WHERE id = '1cd8ce05-6ebd-46f3-8fab-c44449c06f39';

-- Insert new Region field after State
INSERT INTO incident_form_fields (
  field_type, label, label_so, is_required, is_active, sort_order,
  is_system_field, system_field_key, options
) VALUES (
  'select', 'Region', 'Degmada', true, true, 4,
  true, 'district',
  '[{"value": "banadir", "label": "Banadir", "label_so": "Banadir"}, {"value": "hirshabelle", "label": "Hirshabelle", "label_so": "Hirshabelle"}, {"value": "galmudug", "label": "Galmudug", "label_so": "Galmudug"}, {"value": "puntland", "label": "Puntland", "label_so": "Puntland"}, {"value": "jubaland", "label": "Jubaland", "label_so": "Jubaland"}, {"value": "south_west", "label": "South West", "label_so": "Koonfur Galbeed"}, {"value": "somaliland", "label": "Somaliland", "label_so": "Somaliland"}]'::jsonb
);