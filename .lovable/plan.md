
The user wants the Ambassador Application form fully separated from the `/ambassadors` page. Currently `/ambassadors` still embeds `<AmbassadorApplicationForm />` in its CTA section (and likely has a "Apply" button that scrolls to `#apply`). The dedicated `/ambassador-application` page already exists.

## Plan

### 1. Remove the embedded form from `/ambassadors`
In `src/pages/Ambassadors.tsx`:
- Delete the form card block (the `motion.div` containing `<AmbassadorApplicationForm />`) inside the `#apply` section
- Remove the `AmbassadorApplicationForm` import
- Keep the CTA hero block (Rocket icon, title, subtitle) — it stays as a promotional banner

### 2. Convert all "Apply" CTAs to link to the new page
In `src/pages/Ambassadors.tsx`:
- Hero `primary_cta` and any in-page "Apply" buttons currently using `#apply` anchors → replace with `<Link to="/ambassador-application">` (react-router)
- Add a prominent "Apply Now" button below the CTA banner that links to `/ambassador-application`
- The hero `primary_cta_link` from settings: if it equals `#apply` (or empty), override to route to `/ambassador-application`; otherwise honor admin-set link

### 3. No changes to
- `src/pages/AmbassadorApplication.tsx` (already complete)
- `src/components/ambassadors/AmbassadorApplicationForm.tsx` (logic shared, untouched)
- Routing in `App.tsx` (already registered)
- Admin/site settings schema

### Files touched
- `src/pages/Ambassadors.tsx` — remove embedded form, point all Apply CTAs to `/ambassador-application`
