-- Priority field (sort_order 2, after incident_type)
INSERT INTO incident_form_fields (
  field_type, label, label_so, is_required, is_active, 
  sort_order, is_system_field, system_field_key, options
) VALUES (
  'select', 'Priority', 'Mudnaanta', false, true,
  2, true, 'priority',
  '[
    {"value": "low", "label": "Low", "label_so": "Hoose"},
    {"value": "medium", "label": "Medium", "label_so": "Dhexe"},
    {"value": "high", "label": "High", "label_so": "Sare"},
    {"value": "critical", "label": "Critical", "label_so": "Aad u degdeg ah"}
  ]'::jsonb
);

-- City field (sort_order 4, after region/state)
INSERT INTO incident_form_fields (
  field_type, label, label_so, placeholder, placeholder_so,
  is_required, is_active, sort_order, is_system_field, system_field_key
) VALUES (
  'text', 'City', 'Magaalada', 'e.g. Mogadishu, Garoowe', 'Tusaale: Muqdisho, Garoowe',
  false, true, 4, true, 'city'
);