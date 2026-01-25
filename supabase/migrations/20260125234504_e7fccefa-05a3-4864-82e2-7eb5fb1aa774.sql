-- Create status history table for audit logging
CREATE TABLE public.status_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  incident_id UUID NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  old_status public.incident_status NOT NULL,
  new_status public.incident_status NOT NULL,
  changed_by UUID NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.status_history ENABLE ROW LEVEL SECURITY;

-- Admin users can view all status history
CREATE POLICY "Admin users can view status history"
ON public.status_history
FOR SELECT
USING (public.is_admin_user(auth.uid()));

-- Admin and moderators can insert status history
CREATE POLICY "Admins and moderators can insert status history"
ON public.status_history
FOR INSERT
WITH CHECK (public.is_admin_user(auth.uid()) AND changed_by = auth.uid());

-- Create index for faster lookups
CREATE INDEX idx_status_history_incident_id ON public.status_history(incident_id);
CREATE INDEX idx_status_history_created_at ON public.status_history(created_at DESC);