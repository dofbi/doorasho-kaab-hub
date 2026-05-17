
DO $$
DECLARE
  current_fields jsonb;
  new_field jsonb;
BEGIN
  SELECT setting_value->'application_form'->'fields'
    INTO current_fields
  FROM public.site_settings
  WHERE setting_key = 'page_ambassadors';

  IF current_fields IS NULL THEN
    current_fields := '[]'::jsonb;
  END IF;

  SELECT COALESCE(jsonb_agg(f ORDER BY (f->>'sort_order')::numeric NULLS LAST), '[]'::jsonb)
    INTO current_fields
  FROM jsonb_array_elements(current_fields) f
  WHERE f->>'key' <> 'region';

  new_field := jsonb_build_object(
    'key', 'region',
    'type', 'select',
    'label', 'Region / State',
    'label_so', 'Gobolka',
    'placeholder', 'Select your region',
    'placeholder_so', 'Dooro gobolkaaga',
    'help_text', '',
    'help_text_so', '',
    'required', true,
    'visible', true,
    'sort_order', 6.5,
    'is_system', false,
    'options', jsonb_build_array(
      jsonb_build_object('value','awdal','label','Awdal','label_so','Awdal'),
      jsonb_build_object('value','bakool','label','Bakool','label_so','Bakool'),
      jsonb_build_object('value','banadir','label','Banadir','label_so','Banaadir'),
      jsonb_build_object('value','bari','label','Bari','label_so','Bari'),
      jsonb_build_object('value','bay','label','Bay','label_so','Bay'),
      jsonb_build_object('value','galguduud','label','Galguduud','label_so','Galguduud'),
      jsonb_build_object('value','gedo','label','Gedo','label_so','Gedo'),
      jsonb_build_object('value','hiiraan','label','Hiiraan','label_so','Hiiraan'),
      jsonb_build_object('value','lower_juba','label','Lower Juba','label_so','Jubbada Hoose'),
      jsonb_build_object('value','middle_juba','label','Middle Juba','label_so','Jubbada Dhexe'),
      jsonb_build_object('value','mudug','label','Mudug','label_so','Mudug'),
      jsonb_build_object('value','nugaal','label','Nugaal','label_so','Nugaal'),
      jsonb_build_object('value','sanaag','label','Sanaag','label_so','Sanaag'),
      jsonb_build_object('value','lower_shabelle','label','Lower Shabelle','label_so','Shabeellaha Hoose'),
      jsonb_build_object('value','middle_shabelle','label','Middle Shabelle','label_so','Shabeellaha Dhexe'),
      jsonb_build_object('value','sool','label','Sool','label_so','Sool'),
      jsonb_build_object('value','togdheer','label','Togdheer','label_so','Togdheer'),
      jsonb_build_object('value','woqooyi_galbeed','label','Woqooyi Galbeed','label_so','Woqooyi Galbeed')
    )
  );

  UPDATE public.site_settings
  SET setting_value = jsonb_set(
        setting_value,
        '{application_form,fields}',
        current_fields || jsonb_build_array(new_field)
      ),
      updated_at = now()
  WHERE setting_key = 'page_ambassadors';
END $$;
