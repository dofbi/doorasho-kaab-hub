
## Plan: Wire 5 New Sections into System Page Section Manager

The 5 new sections (Featured Videos, Video Grid, Events Carousel, Events Grid, Image Gallery) already render correctly on public pages and are wired into the custom Page Builder, but they are **missing from the "Add Section" dropdown** on system pages (Home, Learn, Voter Guide, etc.) — which is what's selected on the current `/admin/site-settings` view.

### Changes

**1. `src/components/admin/settings/SystemPageSectionManager.tsx`**
- Add 5 entries to `SECTION_TYPES` array with icons (`Video`, `Film`, `CalendarDays`, `CalendarRange`, `Images` from lucide-react)
- Import the 5 editor components from `@/components/admin/section-editors`
- Add 5 new `case` branches in the `renderEditor` switch, wiring each to its editor with the same settings shape used in `PageBuilder.tsx` (videos[], events[], images[], columns, layout, etc.)

**2. `src/components/admin/settings/FilteredSystemPageSectionManager.tsx`**
- Mirror the same additions (this is the variant used on pages like Voter Guide that exclude certain types)

### Result
Admins on any system page settings panel will see the 5 new section types in the dropdown shown in the screenshot, can add them, and edit their content inline using the existing editors — same UX as all other sections.

### Out of Scope
No DB changes (jsonb settings already supported). No changes to the renderers — they're already done.
