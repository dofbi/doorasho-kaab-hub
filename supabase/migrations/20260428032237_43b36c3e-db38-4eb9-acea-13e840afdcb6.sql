ALTER TABLE public.polling_stations ADD COLUMN voted integer DEFAULT 0;
ALTER TABLE public.polling_stations ADD COLUMN registered integer DEFAULT 0;