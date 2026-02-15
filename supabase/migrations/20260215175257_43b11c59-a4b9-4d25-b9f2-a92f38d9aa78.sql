
-- Create contact_submissions table
CREATE TABLE public.contact_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  message TEXT,
  page_id UUID REFERENCES public.pages(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_read BOOLEAN NOT NULL DEFAULT false
);

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- Anyone can insert (public form)
CREATE POLICY "Anyone can submit contact form"
  ON public.contact_submissions FOR INSERT
  WITH CHECK (true);

-- Only admins can view
CREATE POLICY "Admins can view contact submissions"
  ON public.contact_submissions FOR SELECT
  USING (public.is_admin_user(auth.uid()));

-- Only admins can update (mark as read)
CREATE POLICY "Admins can update contact submissions"
  ON public.contact_submissions FOR UPDATE
  USING (public.is_admin(auth.uid()));

-- Only admins can delete
CREATE POLICY "Admins can delete contact submissions"
  ON public.contact_submissions FOR DELETE
  USING (public.is_admin(auth.uid()));

-- Seed About Us page
INSERT INTO public.pages (id, title, title_so, slug, description, description_so, is_published, published_at, is_system_page)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'About Us', 'Annaga', 'about-us',
  'Learn more about our mission and team',
  'Wax badan ka baro howlgalkeenna iyo kooxdeenna',
  true, now(), false
);

INSERT INTO public.page_sections (page_id, section_type, title, title_so, content, content_so, sort_order, is_visible, settings) VALUES
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'hero', 'About Us', 'Annaga', 'Learn more about our mission to promote transparency and accountability in elections.', 'Wax badan ka baro howlgalkeenna si loo horumariyo daahfurnimada iyo mas''uuliyadda doorashooyinka.', 0, true, '{}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'content', 'Our Story', 'Sheekadeenna', 'We are dedicated to ensuring free, fair, and transparent elections. Our platform empowers citizens to report incidents, track progress, and stay informed about the electoral process.', 'Waxaan ku bixinay in la hubiyo doorashooyin xor ah, cadaalad ah, oo daah-furan. Madalkayagu wuxuu awood u siinayaa muwaadiniinta inay soo sheegaan dhacdooyinka, inay la socdaan horumarka, iyo inay warqabaan nidaamka doorashada.', 1, true, '{}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'team', 'Our Team', 'Kooxdeenna', 'Meet the people behind our mission.', 'La kulan dadka howlgalkeenna ka dambeeya.', 2, true, '{"members": []}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'features', 'Our Values', 'Qiyamkeenna', 'The principles that guide everything we do.', 'Mabaadi''da haga wax walba oo aan samayno.', 3, true, '{"features": [{"icon": "Shield", "title": "Transparency", "description": "We believe in open and transparent processes."}, {"icon": "Users", "title": "Community", "description": "Empowering citizens to participate in democracy."}, {"icon": "Scale", "title": "Accountability", "description": "Holding institutions accountable to the people."}]}');

-- Seed Contact Us page
INSERT INTO public.pages (id, title, title_so, slug, description, description_so, is_published, published_at, is_system_page)
VALUES (
  'b2c3d4e5-f6a7-8901-bcde-f12345678901',
  'Contact Us', 'Nala Soo Xiriir', 'contact-us',
  'Get in touch with us',
  'Nala soo xiriir',
  true, now(), false
);

INSERT INTO public.page_sections (page_id, section_type, title, title_so, content, content_so, sort_order, is_visible, settings) VALUES
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'hero', 'Contact Us', 'Nala Soo Xiriir', 'We would love to hear from you. Reach out to us with any questions or concerns.', 'Waan jeclaan lahayn inaan kaa maqalno. Nala soo xiriir su''aalo ama walaac kasta.', 0, true, '{}'),
('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'contactform', 'Get In Touch', 'Nala Soo Xiriir', 'Fill out the form below and we will get back to you as soon as possible.', 'Buuxi foomka hoose waxaanan kugula soo noqon doonaa sida ugu dhakhsaha badan.', 1, true, '{"phone": "+252 XX XXX XXXX", "email": "info@example.com", "address": "Mogadishu, Somalia", "hours": "Mon-Fri: 9AM-5PM", "notification_email": ""}');
