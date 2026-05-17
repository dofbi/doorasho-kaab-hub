UPDATE public.site_settings
SET setting_value = jsonb_set(
  setting_value,
  '{application_form,fields}',
  (
    SELECT jsonb_agg(f)
    FROM jsonb_array_elements(setting_value->'application_form'->'fields') f
    WHERE f->>'key' <> 'region'
  )
),
updated_at = now()
WHERE setting_key = 'page_ambassadors';