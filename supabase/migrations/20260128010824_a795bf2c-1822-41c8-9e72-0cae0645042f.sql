-- Add is_system_page column to pages table
ALTER TABLE pages ADD COLUMN IF NOT EXISTS is_system_page boolean DEFAULT false;

-- Create index for system page lookups
CREATE INDEX IF NOT EXISTS idx_pages_is_system_page ON pages(is_system_page) WHERE is_system_page = true;

-- Insert system page entries (using ON CONFLICT to avoid duplicates)
INSERT INTO pages (title, title_so, slug, is_system_page, is_published)
VALUES 
  ('Home', 'Bogga Hore', '__system_home', true, true),
  ('Learn', 'Baro', '__system_learn', true, true),
  ('Voter Guide', 'Hagaha Doorashada', '__system_voter_guide', true, true),
  ('Updates', 'Wararka', '__system_updates', true, true),
  ('Report', 'Warbixin', '__system_report', true, true),
  ('Track', 'Raadi', '__system_track', true, true),
  ('Resources', 'Kheyraadka', '__system_resources', true, true)
ON CONFLICT (slug) DO UPDATE SET is_system_page = true;