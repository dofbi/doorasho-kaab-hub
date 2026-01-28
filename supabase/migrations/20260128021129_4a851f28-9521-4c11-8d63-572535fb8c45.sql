-- Insert an Incident Chart section for the Home system page
INSERT INTO page_sections (page_id, section_type, title, title_so, is_visible, sort_order, settings)
SELECT 
  id as page_id,
  'incidentchart' as section_type,
  'Incident Statistics' as title,
  'Xogta Xadgudubyada' as title_so,
  true as is_visible,
  1 as sort_order,
  '{"chart_type": "status", "show_legend": true, "height": 300}'::jsonb as settings
FROM pages 
WHERE slug = '__system_home' AND is_system_page = true;