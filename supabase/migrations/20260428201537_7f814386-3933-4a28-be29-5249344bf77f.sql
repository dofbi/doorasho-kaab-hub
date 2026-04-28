UPDATE public.page_sections
SET settings = jsonb_set(
  jsonb_set(
    settings,
    '{events,0,image}',
    '"/c06cd411-f59f-447f-bf22-f8525b48ef2a.png"'
  ),
  '{events,6,image}',
  '"/3589916b-e2bd-43d1-accc-fc1f499d93c6.png"'
)
WHERE id = 'ca8c9e70-faef-4e65-95c7-d43f9982236a';