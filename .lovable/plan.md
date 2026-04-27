# Editable Federal States & Regions

Currently the **Federal State** and **Region** dropdowns in the Add/Edit Team Member dialog (and across the admin) come from hardcoded constants:
- `SOMALI_REGION_CONFIG` in `src/lib/incidentBadges.ts` (federal states)
- `SOMALI_REGIONS` array in `src/pages/admin/Users.tsx` (regions)

Goal: let admins add / edit / delete entries (with English + Somali labels and a color) from the **Site Settings** page. Lists are stored as JSON in the existing `site_settings` table — no new tables.

## What admins will be able to do

A new **"Locations"** tab inside `Admin → Site Settings`, with two side-by-side cards:

1. **Federal States** — table with columns: Key (slug), English label, Somali label, Color, Actions (edit / delete / drag-reorder). "Add federal state" button opens a small inline dialog.
2. **Regions** — same table layout for regions.

Both lists save to `site_settings` as JSON arrays. Once saved, they are read app-wide so every dropdown (Add Team Member, Edit Team Member, filters, badges, charts) reflects the changes immediately.

A **"Reset to defaults"** button on each card restores the canonical built-in list.

## Where the data lives

Two new keys in the existing `site_settings` table (no schema change needed if `site_settings` already supports arbitrary key/value JSON; otherwise we add two `jsonb` columns):

- `federal_states` → `[{ key, label_en, label_so, color, sort_order }]`
- `regions` → `[{ value, label_en, label_so, sort_order }]`

If a key is missing/empty in the DB, the app falls back to the existing hardcoded defaults so nothing breaks.

## Where the lists are consumed (and updated to read from settings)

- `src/pages/admin/Users.tsx` — Add dialog, Edit dialog, filter dropdowns, table badges
- `src/pages/admin/Incidents.tsx` — region filter
- `src/components/admin/charts/RegionChart.tsx` — labels/colors
- `src/components/admin/IncidentMap.tsx` — region labels
- `src/pages/admin/PollingStations.tsx` — federal state + region selectors
- `src/components/report/SystemFieldRenderer.tsx` — public report form region picker
- `src/lib/incidentBadges.ts` — keep as fallback defaults only

A new hook `useLocationOptions()` will centralize loading the merged list (DB values + hardcoded fallback) so each consumer just imports it.

## UI shape of the new admin editor

```text
Site Settings
 ├─ General
 ├─ Branding
 ├─ Navigation
 ├─ Footer
 └─ Locations            ← NEW
     ├─ Federal States  [+ Add]   [↺ Reset]
     │   ┌────────┬───────────┬──────────┬───────┬───────┐
     │   │ Key    │ English   │ Somali   │ Color │  ⋯    │
     │   ├────────┼───────────┼──────────┼───────┼───────┤
     │   │ banadir│ Banadir   │ Banaadir │ ●     │ ✎ 🗑  │
     │   │ ...    │ ...       │ ...      │ ●     │ ✎ 🗑  │
     │   └────────┴───────────┴──────────┴───────┴───────┘
     │
     └─ Regions  [+ Add]   [↺ Reset]
         ┌──────────────┬───────────┬────────────────┐
         │ Value        │ English   │ Somali         │
         ├──────────────┼───────────┼────────────────┤
         │ Banaadir     │ Banadir   │ Banaadir       │
         │ Jubbada Hoose│ Lower Juba│ Jubbada Hoose  │
         │ ...                                       │
         └────────────────────────────────────────────┘
```

Drag-and-drop reorder via `@dnd-kit` (already used elsewhere in the project). Color picker = simple swatch grid mapped to the existing Tailwind tokens.

## Permissions

Only **Admin** can open the Locations tab and edit. Supervision/Moderator/Viewer do not see it. Existing RLS on `site_settings` already restricts writes to admins.

## Behavior details

- Saving validates: unique keys, non-empty English label, valid HSL/Tailwind color token.
- Deleting a federal state or region that's currently referenced by polling stations / users / incidents shows a confirmation warning ("X polling stations use this region"). It is not automatically renamed — admin keeps responsibility.
- Cache: `useLocationOptions()` uses React Query with the same `site_settings` query key already in use, so all dropdowns refresh automatically after a save.
- Fallback: if `site_settings.federal_states` / `regions` is null or empty, the hardcoded `SOMALI_REGION_CONFIG` / `SOMALI_REGIONS` defaults are used (so this rollout is zero-downtime).

## Out of scope (ask if you want them)

- Making other Add Team Member fields (Role descriptions, password rules, placeholders) editable.
- Per-region polling-station seeding.
- Translating other dropdowns (incident types, statuses, priorities) — same pattern can be applied later if you want.

---

**If this looks good I'll:** add the Locations tab in Site Settings, wire `useLocationOptions()`, swap the consumers above to use it, and keep the current hardcoded lists as defaults.