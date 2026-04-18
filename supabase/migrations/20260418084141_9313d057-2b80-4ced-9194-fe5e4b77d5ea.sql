UPDATE public.polling_stations
SET federal_state = CASE
  WHEN lower(region) IN ('bari', 'nugaal', 'karkaar', 'haylaan') THEN 'puntland'
  WHEN lower(region) = 'bay' THEN 'south_west'
  WHEN lower(region) IN ('banadir', 'banaadir') THEN 'banadir'
  WHEN lower(region) = 'jubaland' THEN 'jubaland'
  WHEN lower(region) IN ('south west', 'south_west', 'southwest') THEN 'south_west'
  WHEN lower(region) = 'galmudug' THEN 'galmudug'
  WHEN lower(region) = 'hirshabelle' THEN 'hirshabelle'
  WHEN lower(region) = 'somaliland' THEN 'somaliland'
  WHEN lower(region) = 'puntland' THEN 'puntland'
  ELSE federal_state
END
WHERE federal_state IS NULL AND region IS NOT NULL;