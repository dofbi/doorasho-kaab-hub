-- =====================================================
-- CMS DATABASE SCHEMA
-- Categories, Tags, Pages, Widgets, Site Settings
-- =====================================================

-- 1. CATEGORIES TABLE (per content type)
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type public.content_type NOT NULL,
  name TEXT NOT NULL,
  name_so TEXT,
  slug TEXT NOT NULL,
  description TEXT,
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(content_type, slug)
);

-- 2. TAGS TABLE (per content type)
CREATE TABLE public.tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type public.content_type NOT NULL,
  name TEXT NOT NULL,
  name_so TEXT,
  slug TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(content_type, slug)
);

-- 3. PAGES TABLE (custom landing pages)
CREATE TABLE public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_so TEXT,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  description_so TEXT,
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  meta_title TEXT,
  meta_description TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. PAGE SECTIONS TABLE (flexible sections within pages)
CREATE TABLE public.page_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID REFERENCES public.pages(id) ON DELETE CASCADE NOT NULL,
  section_type TEXT NOT NULL, -- 'hero', 'content', 'cta', 'gallery', 'video', 'widget'
  title TEXT,
  title_so TEXT,
  content TEXT,
  content_so TEXT,
  settings JSONB DEFAULT '{}',
  sort_order INTEGER DEFAULT 0,
  is_visible BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5. WIDGETS TABLE (reusable widgets)
CREATE TABLE public.widgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  widget_type TEXT NOT NULL, -- 'recent_news', 'featured_courses', 'banner', 'html', 'video', 'announcements'
  settings JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6. PAGE WIDGETS JUNCTION TABLE
CREATE TABLE public.page_widgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID REFERENCES public.pages(id) ON DELETE CASCADE NOT NULL,
  widget_id UUID REFERENCES public.widgets(id) ON DELETE CASCADE NOT NULL,
  section_id UUID REFERENCES public.page_sections(id) ON DELETE CASCADE,
  position TEXT DEFAULT 'main',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. SITE SETTINGS TABLE
CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value JSONB NOT NULL,
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- TRIGGERS FOR updated_at
-- =====================================================

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_page_sections_updated_at
  BEFORE UPDATE ON public.page_sections
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_widgets_updated_at
  BEFORE UPDATE ON public.widgets
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- ENABLE RLS ON ALL TABLES
-- =====================================================

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.widgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_widgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- RLS POLICIES: CATEGORIES
-- =====================================================

CREATE POLICY "Anyone can view categories"
  ON public.categories FOR SELECT
  USING (true);

CREATE POLICY "Admins and moderators can insert categories"
  ON public.categories FOR INSERT
  WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update categories"
  ON public.categories FOR UPDATE
  USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Only admins can delete categories"
  ON public.categories FOR DELETE
  USING (is_admin(auth.uid()));

-- =====================================================
-- RLS POLICIES: TAGS
-- =====================================================

CREATE POLICY "Anyone can view tags"
  ON public.tags FOR SELECT
  USING (true);

CREATE POLICY "Admins and moderators can insert tags"
  ON public.tags FOR INSERT
  WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update tags"
  ON public.tags FOR UPDATE
  USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Only admins can delete tags"
  ON public.tags FOR DELETE
  USING (is_admin(auth.uid()));

-- =====================================================
-- RLS POLICIES: PAGES
-- =====================================================

CREATE POLICY "Anyone can view published pages"
  ON public.pages FOR SELECT
  USING (is_published = true);

CREATE POLICY "Admin users can view all pages"
  ON public.pages FOR SELECT
  USING (is_admin_user(auth.uid()));

CREATE POLICY "Admins and moderators can insert pages"
  ON public.pages FOR INSERT
  WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update pages"
  ON public.pages FOR UPDATE
  USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Only admins can delete pages"
  ON public.pages FOR DELETE
  USING (is_admin(auth.uid()));

-- =====================================================
-- RLS POLICIES: PAGE SECTIONS
-- =====================================================

CREATE POLICY "Anyone can view sections of published pages"
  ON public.page_sections FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.pages 
      WHERE pages.id = page_sections.page_id 
      AND pages.is_published = true
    )
  );

CREATE POLICY "Admin users can view all sections"
  ON public.page_sections FOR SELECT
  USING (is_admin_user(auth.uid()));

CREATE POLICY "Admins and moderators can insert sections"
  ON public.page_sections FOR INSERT
  WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update sections"
  ON public.page_sections FOR UPDATE
  USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Only admins can delete sections"
  ON public.page_sections FOR DELETE
  USING (is_admin(auth.uid()));

-- =====================================================
-- RLS POLICIES: WIDGETS
-- =====================================================

CREATE POLICY "Anyone can view active widgets"
  ON public.widgets FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin users can view all widgets"
  ON public.widgets FOR SELECT
  USING (is_admin_user(auth.uid()));

CREATE POLICY "Admins and moderators can insert widgets"
  ON public.widgets FOR INSERT
  WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update widgets"
  ON public.widgets FOR UPDATE
  USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Only admins can delete widgets"
  ON public.widgets FOR DELETE
  USING (is_admin(auth.uid()));

-- =====================================================
-- RLS POLICIES: PAGE WIDGETS
-- =====================================================

CREATE POLICY "Anyone can view page widgets for published pages"
  ON public.page_widgets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.pages 
      WHERE pages.id = page_widgets.page_id 
      AND pages.is_published = true
    )
  );

CREATE POLICY "Admin users can view all page widgets"
  ON public.page_widgets FOR SELECT
  USING (is_admin_user(auth.uid()));

CREATE POLICY "Admins and moderators can insert page widgets"
  ON public.page_widgets FOR INSERT
  WITH CHECK (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Admins and moderators can update page widgets"
  ON public.page_widgets FOR UPDATE
  USING (is_admin(auth.uid()) OR is_moderator(auth.uid()));

CREATE POLICY "Only admins can delete page widgets"
  ON public.page_widgets FOR DELETE
  USING (is_admin(auth.uid()));

-- =====================================================
-- RLS POLICIES: SITE SETTINGS
-- =====================================================

CREATE POLICY "Anyone can view site settings"
  ON public.site_settings FOR SELECT
  USING (true);

CREATE POLICY "Only admins can insert site settings"
  ON public.site_settings FOR INSERT
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can update site settings"
  ON public.site_settings FOR UPDATE
  USING (is_admin(auth.uid()));

CREATE POLICY "Only admins can delete site settings"
  ON public.site_settings FOR DELETE
  USING (is_admin(auth.uid()));

-- =====================================================
-- INSERT DEFAULT SITE SETTINGS
-- =====================================================

INSERT INTO public.site_settings (setting_key, setting_value) VALUES
  ('header', '{
    "logo_url": null,
    "logo_text": "Doorasho Kaab",
    "nav_links": [
      {"key": "home", "label": "Home", "label_so": "Bogga Hore", "href": "/", "visible": true, "sort_order": 0},
      {"key": "learn", "label": "Learn", "label_so": "Baro", "href": "/learn", "visible": true, "sort_order": 1},
      {"key": "voter-guide", "label": "Voter Guide", "label_so": "Hagaha Codkaaga", "href": "/voter-guide", "visible": true, "sort_order": 2},
      {"key": "updates", "label": "Updates", "label_so": "Wararka", "href": "/updates", "visible": true, "sort_order": 3},
      {"key": "report", "label": "Report", "label_so": "Warbixin", "href": "/report", "visible": true, "sort_order": 4},
      {"key": "track", "label": "Track Case", "label_so": "Raadi Kiiska", "href": "/track", "visible": true, "sort_order": 5},
      {"key": "resources", "label": "Resources", "label_so": "Ilaha", "href": "/resources", "visible": true, "sort_order": 6}
    ],
    "show_search": true,
    "show_notifications": true,
    "show_language_switcher": true
  }'::jsonb),
  ('footer', '{
    "logo_url": null,
    "description": "Empowering citizens through comprehensive civic education and election monitoring tools.",
    "description_so": "Xoojinta muwaadiniinta iyada oo loo marayo waxbarasho madaniyeed oo dhammaystiran iyo qalabka kormeerka doorashooyinka.",
    "contact_phone": "+252 123 456 789",
    "contact_email": "info@doorashokaab.so",
    "contact_address": "Mogadishu, Somalia",
    "social_links": {
      "facebook": "",
      "twitter": "",
      "instagram": "",
      "youtube": ""
    },
    "copyright_text": "© 2025 Doorasho Kaab. All rights reserved.",
    "copyright_text_so": "© 2025 Doorasho Kaab. Dhammaan xuquuqaha way xifdisan yihiin.",
    "quick_links": [],
    "resource_links": []
  }'::jsonb),
  ('branding', '{
    "primary_color": "#0066cc",
    "site_name": "Doorasho Kaab",
    "site_name_so": "Doorasho Kaab",
    "tagline": "Your Voice, Your Vote, Your Future",
    "tagline_so": "Codkaaga, Codkaaga, Mustaqbalkaaga",
    "favicon_url": null
  }'::jsonb);

-- =====================================================
-- ADD category_id AND tag references to content_items
-- =====================================================

ALTER TABLE public.content_items 
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL;