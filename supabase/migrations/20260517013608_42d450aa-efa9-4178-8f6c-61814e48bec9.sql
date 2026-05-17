
UPDATE site_settings
SET setting_value = jsonb_set(
  setting_value,
  '{application_form,fields}',
  (
    SELECT jsonb_agg(elem ORDER BY (elem->>'sort_order')::numeric)
    FROM (
      SELECT jsonb_array_elements(setting_value->'application_form'->'fields') AS elem
      UNION ALL
      SELECT jsonb_build_object(
        'key', 'page_break_personal',
        'type', 'page_break',
        'label', 'Background',
        'label_so', 'Asalka',
        'visible', true,
        'required', false,
        'is_system', false,
        'sort_order', 6.5
      )
      UNION ALL
      SELECT jsonb_build_object(
        'key', 'languages',
        'type', 'text',
        'label', 'Languages Spoken',
        'label_so', 'Luqadaha aad ku hadasho',
        'placeholder', 'e.g. Somali, English, Arabic',
        'placeholder_so', 'tus. Soomaali, Ingiriisi, Carabi',
        'visible', true,
        'required', false,
        'is_system', false,
        'sort_order', 9.5
      )
      UNION ALL
      SELECT jsonb_build_object(
        'key', 'page_break_background',
        'type', 'page_break',
        'label', 'Motivation & Availability',
        'label_so', 'Dhiirrigelin & Helitaan',
        'visible', true,
        'required', false,
        'is_system', false,
        'sort_order', 9.6
      )
    ) sub
  ),
  false
),
updated_at = now()
WHERE setting_key = 'page_ambassadors'
  AND NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements(setting_value->'application_form'->'fields') f
    WHERE f->>'type' = 'page_break'
  );
