CREATE OR REPLACE FUNCTION public.get_user_region(_user_id uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT ps.federal_state
  FROM public.profiles p
  JOIN public.polling_stations ps ON ps.id = p.polling_station_id
  WHERE p.id = _user_id
  LIMIT 1
$function$;