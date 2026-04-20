
Create a new dedicated `/ambassador-application` page that hosts the existing Ambassador Application form with added UX enhancements (progress indicator, autosave, animations, SEO). The current `/ambassadors` page is preserved unchanged. The new page reuses the existing dynamic form component (so all fields, validation, photo upload, and admin connectivity continue to work).

## Plan

### 1. New page — `src/pages/AmbassadorApplication.tsx`
- Wrapped in existing `Layout` (same dark theme, header/footer, branding)
- Hero header with:
  - H1: **"Ambassador Application"** / **"Codsiga Safiirka"**
  - Subtitle: **"Fill out the form below to start your journey."** / **"Buuxi foomka hoose si aad u bilowdo safarkaaga."**
- Container: `max-w-4xl mx-auto px-4 py-10` matching current form card styling
- Renders an enhanced wrapper around the existing `<AmbassadorApplicationForm />` (no duplication of field logic)
- Uses `useDocumentMeta` for SEO:
  - Title: "Ambassador Application — Doorasho Kaab"
  - Description: localized one-liner
  - `og:type: website`

### 2. Route registration — `src/App.tsx`
- Add `<Route path="/ambassador-application" element={<AmbassadorApplication />} />` (lazy-loaded with `React.lazy` for fast first paint)
- Keep `/ambassadors` route as-is

### 3. Enhanced wrapper — modify `src/components/ambassadors/AmbassadorApplicationForm.tsx`
Add the following to the existing component (no field/validation changes; admin connectivity untouched):

**a. Section grouping (derived from field keys, no DB change):**
- Personal Info: full_name, gender, email, phone, age, region, city
- Background: education, occupation, work_status, social_media, experience_*, experience_brief, experience
- Motivation: motivation, passion_issue, youth_engagement
- Skills & Availability: smartphone_access, digital_comfort, availability
- Commitment: nonpartisan, accurate_info, ethical_guidelines
- Photo: photo_url
- Unmatched custom fields → "Additional"
- Empty sections skipped; field order within section preserved by `sort_order`

**b. Progress indicator (sticky top of form):**
- Horizontal scrollable section pills (clickable → smooth scroll to anchor)
- `Progress` bar = % of required fields with valid values
- Live updates as user types
- Current section highlighted

**c. Local autosave:**
- Key: `ambassador_application_draft_v1`
- Hydrate on mount (skip `photo_url`); show "Draft restored" toast with Discard action
- Debounced 500ms write on every change
- Cleared on successful submit or Discard

**d. Smooth animations (framer-motion, already in project):**
- Each section wrapped in `motion.div` (fade/slide-in)
- `AnimatePresence` for form↔success swap
- Subtle scale-in on success state

**e. Mobile polish:**
- `scroll-mt-24` on section anchors (sticky header offset)
- Larger tap targets (`py-2`) on radio/checkbox rows
- Pills horizontally scrollable on `< md`

**f. Performance:**
- `useMemo` for sections, requiredKeys, progressPct
- Debounced autosave writes
- Lazy-loaded route

### 4. Optional: link from existing `/ambassadors`
- Update existing "Apply now" CTA on `/ambassadors` to also link to `/ambassador-application` so users can deep-link to the dedicated page

### Files touched
- `src/pages/AmbassadorApplication.tsx` — **new** dedicated page with hero + SEO
- `src/App.tsx` — add lazy-loaded route
- `src/components/ambassadors/AmbassadorApplicationForm.tsx` — sectioning, progress bar, autosave, animations, anchors

### Not changed
- Existing `/ambassadors` page, hero, dark theme tokens
- Form fields, validation, photo upload, Supabase insert
- Admin submissions view, CSV export, public archive
- DB schema (no migration needed)
