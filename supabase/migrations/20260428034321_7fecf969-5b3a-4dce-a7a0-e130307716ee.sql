-- Ensure full row data is sent in realtime UPDATE/DELETE payloads
ALTER TABLE public.polling_stations REPLICA IDENTITY FULL;

-- Add table to the supabase_realtime publication (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'polling_stations'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.polling_stations';
  END IF;
END
$$;