-- Consolidate the 5 separate experience checkbox fields into one multi-select checkbox field
-- in the Ambassador Application form settings.
UPDATE public.site_settings
SET setting_value = jsonb_set(
  setting_value,
  '{application_form,fields}',
  (
    SELECT jsonb_agg(elem ORDER BY (elem->>'sort_order')::int)
    FROM (
      -- Keep all fields except the 5 exp_* checkboxes
      SELECT elem
      FROM jsonb_array_elements(setting_value->'application_form'->'fields') AS elem
      WHERE elem->>'key' NOT IN (
        'exp_community_work',
        'exp_youth_engagement',
        'exp_civic_education',
        'exp_social_media',
        'exp_none'
      )
      UNION ALL
      -- Insert the new consolidated field at sort_order 13 (where exp_community_work lived)
      SELECT '{
        "key": "experience_areas",
        "type": "checkbox",
        "label": "Background & Experience",
        "label_so": "Asalka & Khibrad",
        "placeholder": "",
        "placeholder_so": "",
        "help_text": "Do you have experience in any of the following?",
        "help_text_so": "Ma leedahay khibrad mid ka mid ah kuwan soo socda?",
        "required": false,
        "visible": true,
        "sort_order": 13,
        "is_system": false,
        "options": [
          {"value": "community_work", "label": "Community work", "label_so": "Shaqo bulsho"},
          {"value": "youth_engagement", "label": "Youth engagement", "label_so": "Ka-qaybgalka dhalinyarada"},
          {"value": "civic_education", "label": "Civic education", "label_so": "Waxbarasho madani"},
          {"value": "social_media", "label": "Social media / content creation", "label_so": "Baraha bulshada / abuurista waxyaabaha"},
          {"value": "none", "label": "None", "label_so": "Midna"}
        ]
      }'::jsonb
    ) sub
  ),
  false
),
updated_at = now()
WHERE setting_key = 'page_ambassadors';