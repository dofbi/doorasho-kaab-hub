UPDATE public.page_sections
SET settings = jsonb_set(
  jsonb_set(
    jsonb_set(
      jsonb_set(
        jsonb_set(
          settings,
          '{events,1,image}',
          '"/0abd212b-9044-4c89-844e-d0d16280cae7.png"'
        ),
        '{events,2,image}',
        '"/f4d654fd-dcff-4937-b3b2-aeaaf460d6e5.png"'
      ),
      '{events,3,image}',
      '"/41d4700d-20a2-4ec0-9f71-f3b427f95739.svg"'
    ),
    '{events,4,image}',
    '"/364aafb0-0c82-49ee-be98-1be2268e9086.png"'
  ),
  '{events,5,image}',
  '"/1ca7c67c-57ef-4906-87d5-9b4e73177265.png"'
)
WHERE id = 'ca8c9e70-faef-4e65-95c7-d43f9982236a';