-- Ambassador Applications table
CREATE TABLE public.ambassador_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INTEGER NOT NULL,
  city TEXT NOT NULL,
  region TEXT,
  education TEXT,
  occupation TEXT,
  motivation TEXT NOT NULL,
  experience TEXT,
  social_media TEXT,
  availability TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  is_read BOOLEAN NOT NULL DEFAULT false,
  admin_notes TEXT,
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ambassador_applications ENABLE ROW LEVEL SECURITY;

-- Anyone can submit
CREATE POLICY "Anyone can submit ambassador applications"
  ON public.ambassador_applications
  FOR INSERT
  WITH CHECK (true);

-- Admins can view all
CREATE POLICY "Admins can view ambassador applications"
  ON public.ambassador_applications
  FOR SELECT
  USING (is_admin(auth.uid()));

-- Admins can update
CREATE POLICY "Admins can update ambassador applications"
  ON public.ambassador_applications
  FOR UPDATE
  USING (is_admin(auth.uid()));

-- Admins can delete
CREATE POLICY "Admins can delete ambassador applications"
  ON public.ambassador_applications
  FOR DELETE
  USING (is_admin(auth.uid()));

-- updated_at trigger
CREATE TRIGGER update_ambassador_applications_updated_at
  BEFORE UPDATE ON public.ambassador_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_ambassador_applications_created_at ON public.ambassador_applications(created_at DESC);
CREATE INDEX idx_ambassador_applications_status ON public.ambassador_applications(status);