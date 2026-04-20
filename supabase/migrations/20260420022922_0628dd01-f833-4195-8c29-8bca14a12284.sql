INSERT INTO public.site_settings (setting_key, setting_value)
VALUES (
  'page_ambassadors_archive',
  '{
    "hero": {
      "badge": "Ambassadors",
      "badge_so": "Safiirrada",
      "title": "Ambassadors Archive",
      "title_so": "Diiwaanka Safiirrada",
      "subtitle": "Meet the youth leaders driving civic awareness across Somalia.",
      "subtitle_so": "La kulan hoggaamiyeyaasha dhalinyarada ee horumarinaya wacyigelinta madaniga Soomaaliya.",
      "background_image": "",
      "overlay_color": "#1a1a2e",
      "overlay_opacity": 0.7
    },
    "filters": {
      "search_placeholder": "Search by name, city, or region…",
      "search_placeholder_so": "Ka raadi magac, magaalo, ama gobol…",
      "all_regions_label": "All regions",
      "all_regions_label_so": "Dhammaan gobollada",
      "show_sort": true
    },
    "empty_state": {
      "message": "No ambassadors found.",
      "message_so": "Wax safiir ah lama helin."
    },
    "page_size": 12
  }'::jsonb
)
ON CONFLICT (setting_key) DO NOTHING;