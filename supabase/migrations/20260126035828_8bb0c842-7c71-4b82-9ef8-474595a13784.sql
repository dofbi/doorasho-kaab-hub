-- Create enum for form field types
CREATE TYPE public.form_field_type AS ENUM (
  'text',
  'textarea', 
  'select',
  'radio',
  'checkbox',
  'date',
  'time',
  'file',
  'page_break'
);

-- Create incident form fields table
CREATE TABLE public.incident_form_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  field_type form_field_type NOT NULL,
  label TEXT NOT NULL,
  label_so TEXT,
  placeholder TEXT,
  placeholder_so TEXT,
  is_required BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  options JSONB DEFAULT '[]'::jsonb,
  validation JSONB DEFAULT '{}'::jsonb,
  settings JSONB DEFAULT '{}'::jsonb,
  is_system_field BOOLEAN DEFAULT false,
  system_field_key TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create incident form responses table
CREATE TABLE public.incident_form_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  field_id UUID NOT NULL REFERENCES public.incident_form_fields(id) ON DELETE CASCADE,
  value JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.incident_form_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incident_form_responses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for incident_form_fields
CREATE POLICY "Anyone can view active form fields"
  ON public.incident_form_fields FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin users can view all form fields"
  ON public.incident_form_fields FOR SELECT
  USING (is_admin_user(auth.uid()));

CREATE POLICY "Admins can insert form fields"
  ON public.incident_form_fields FOR INSERT
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update form fields"
  ON public.incident_form_fields FOR UPDATE
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete non-system form fields"
  ON public.incident_form_fields FOR DELETE
  USING (is_admin(auth.uid()) AND is_system_field = false);

-- RLS Policies for incident_form_responses
CREATE POLICY "Anyone can insert form responses"
  ON public.incident_form_responses FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admin users can view all form responses"
  ON public.incident_form_responses FOR SELECT
  USING (is_admin_user(auth.uid()));

-- Create trigger for updated_at
CREATE TRIGGER update_incident_form_fields_updated_at
  BEFORE UPDATE ON public.incident_form_fields
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Seed system fields
INSERT INTO public.incident_form_fields (field_type, label, label_so, is_required, sort_order, is_system_field, system_field_key, options, settings) VALUES
  ('select', 'Incident Type', 'Nooca Dhacdada', true, 1, true, 'incident_type', '[]'::jsonb, '{"icon": "AlertTriangle"}'::jsonb),
  ('select', 'Region', 'Gobolka', true, 2, true, 'region', '[]'::jsonb, '{"icon": "MapPin"}'::jsonb),
  ('text', 'Location/Address', 'Goobta/Cinwaanka', true, 3, true, 'location', '[]'::jsonb, '{"icon": "Navigation"}'::jsonb),
  ('date', 'Incident Date', 'Taariikhda Dhacdada', false, 4, true, 'incident_date', '[]'::jsonb, '{"icon": "Calendar"}'::jsonb),
  ('time', 'Incident Time', 'Waqtiga Dhacdada', false, 5, true, 'incident_time', '[]'::jsonb, '{"icon": "Clock"}'::jsonb),
  ('textarea', 'Description', 'Faahfaahinta', true, 6, true, 'description', '[]'::jsonb, '{"icon": "FileText", "rows": 5}'::jsonb),
  ('file', 'Evidence/Photos', 'Caddayn/Sawirro', false, 7, true, 'evidence_files', '[]'::jsonb, '{"icon": "Upload", "accept": "image/*,video/*", "multiple": true}'::jsonb),
  ('page_break', 'Contact Information', 'Macluumaadka Xiriirka', false, 8, true, 'contact_page_break', '[]'::jsonb, '{}'::jsonb),
  ('checkbox', 'Submit Anonymously', 'U Dir Si Qarsoodi ah', false, 9, true, 'is_anonymous', '[]'::jsonb, '{"icon": "Shield"}'::jsonb),
  ('text', 'Your Name', 'Magacaaga', false, 10, true, 'reporter_name', '[]'::jsonb, '{"icon": "User", "conditionalOn": "is_anonymous", "showWhen": false}'::jsonb),
  ('text', 'Phone Number', 'Lambarka Telefoonka', false, 11, true, 'reporter_phone', '[]'::jsonb, '{"icon": "Phone", "conditionalOn": "is_anonymous", "showWhen": false}'::jsonb),
  ('text', 'Email Address', 'Ciwaanka Iimaylka', false, 12, true, 'reporter_email', '[]'::jsonb, '{"icon": "Mail", "conditionalOn": "is_anonymous", "showWhen": false}'::jsonb);