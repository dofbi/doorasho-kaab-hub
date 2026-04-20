UPDATE site_settings 
SET setting_value = jsonb_set(
  setting_value,
  '{application_form,fields}',
  (SELECT jsonb_agg(
    CASE WHEN field->>'key' = 'region' THEN
      field 
        || jsonb_build_object(
          'type','select',
          'placeholder','Select your region',
          'placeholder_so','Dooro gobolkaaga',
          'options', jsonb_build_array(
            jsonb_build_object('value','Puntland','label','Puntland','label_so','Puntland'),
            jsonb_build_object('value','Galmudug','label','Galmudug','label_so','Galmudug'),
            jsonb_build_object('value','Hirshabelle','label','Hirshabelle','label_so','Hirshabelle'),
            jsonb_build_object('value','Southwest','label','Southwest','label_so','Koonfur Galbeed'),
            jsonb_build_object('value','Jubaland','label','Jubaland','label_so','Jubaland'),
            jsonb_build_object('value','Benadir','label','Benadir','label_so','Banaadir'),
            jsonb_build_object('value','Somaliland','label','Somaliland','label_so','Somaliland')
          )
        )
    ELSE field END
  ) FROM jsonb_array_elements(setting_value->'application_form'->'fields') AS field),
  true
)
WHERE setting_key = 'page_ambassadors';