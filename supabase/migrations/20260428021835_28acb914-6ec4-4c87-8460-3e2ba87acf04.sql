ALTER TABLE public.profiles DROP CONSTRAINT profiles_polling_station_id_fkey;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_polling_station_id_fkey
  FOREIGN KEY (polling_station_id)
  REFERENCES public.polling_stations(id)
  ON DELETE SET NULL;