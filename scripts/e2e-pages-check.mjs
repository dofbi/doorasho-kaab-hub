import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://xclymrsgvnenmdndratd.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhjbHltcnNndm5lbm1kbmRyYXRkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkzNTg5MDIsImV4cCI6MjA4NDkzNDkwMn0.zmH17oeKVWUlw54D0Aoc6b1zj41KTFSBTiYnbP3M90M';
const supabase = createClient(SUPABASE_URL, ANON);

const SYSTEM_PAGES = {
  '/': '__system_home',
  '/learn': '__system_learn',
  '/voter-guide': '__system_voter_guide',
  '/updates': '__system_updates',
  '/report': '__system_report',
  '/track': '__system_track',
  '/resources': '__system_resources',
};

const VALID_SECTION_TYPES = new Set([
  'hero','content','cta','testimonials','team','features','stats','accordion','timeline',
  'pricing','logocarousel','cardgrid','countdown','contactinfo','imagetext','quickactions',
  'recentnews','incidentchart','documents','checklist','contactform','featured_videos',
  'video_grid','events_carousel','events_grid','image_gallery','polling_station_finder',
  'ambassadors_archive',
]);

let pass = 0, fail = 0;
const log = (ok, msg) => { console.log(`${ok ? '✅' : '❌'} ${msg}`); ok ? pass++ : fail++; };

// 1. Header nav from site_settings
const { data: header } = await supabase.from('site_settings').select('setting_value').eq('setting_key','header').maybeSingle();
const navLinks = header?.setting_value?.nav_links || [];
log(navLinks.length > 0, `Header nav loaded (${navLinks.length} links)`);
for (const route of Object.keys(SYSTEM_PAGES)) {
  const found = navLinks.find(l => l.href === route && l.visible);
  if (route !== '/track' && route !== '/resources') {
    log(!!found, `Nav has visible link for ${route}`);
  }
}

// 2. Each system page published + sections
for (const [route, slug] of Object.entries(SYSTEM_PAGES)) {
  const { data: page } = await supabase.from('pages').select('id,is_published,title').eq('slug', slug).eq('is_system_page', true).maybeSingle();
  log(!!page, `Page exists for ${route} (${slug})`);
  if (!page) continue;
  log(page.is_published, `Page published: ${slug}`);
  const { data: sections } = await supabase.from('page_sections').select('*').eq('page_id', page.id).order('sort_order');
  console.log(`   ↳ ${sections?.length || 0} sections (${sections?.filter(s=>s.is_visible).length || 0} visible)`);
  for (const s of sections || []) {
    if (!VALID_SECTION_TYPES.has(s.section_type)) {
      log(!s.is_visible, `Unknown section_type "${s.section_type}" on ${slug} (visible=${s.is_visible}) — would render blank if visible`);
    }
  }
}

// 3. Home page settings
const { data: home } = await supabase.from('site_settings').select('setting_value').eq('setting_key','page_home').maybeSingle();
log(!!home?.setting_value?.hero, 'Home hero settings present');
log(Array.isArray(home?.setting_value?.quick_actions), 'Home quick_actions present');

// 4. Polling stations (used by voter-guide)
const { count: psCount } = await supabase.from('polling_stations').select('*',{count:'exact',head:true}).eq('is_active', true);
log((psCount ?? 0) > 0, `Active polling stations: ${psCount}`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
