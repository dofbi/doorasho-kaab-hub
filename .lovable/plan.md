
You added page breaks in the admin, but the public form ignores them — that was intentional in the last plan. Now make them actually split the form into a wizard.

## Changes — `src/components/ambassadors/AmbassadorApplicationForm.tsx`

1. **Build pages from the field list** (don't filter out page breaks anymore):
   - Walk all visible fields sorted by `sort_order`.
   - Start a new page each time a `page_break` field is encountered.
   - Result: an array of `pages: ApplicationFormField[][]` (always at least 1 page).

2. **Wizard state**:
   - `const [currentPage, setCurrentPage] = useState(0)`.
   - Render only `pages[currentPage]` fields inside the existing two-column grid.
   - Keep the existing photo upload at the bottom on the **last page only**.

3. **Step header + progress bar** (above the form, replacing/augmenting the current section pills):
   - "Step {currentPage + 1} of {pages.length}"
   - Thin progress bar: `(currentPage + 1) / pages.length * 100%`.
   - Hide entirely if `pages.length === 1` (backward compatible — admins with no page breaks see no wizard UI).

4. **Back / Next / Submit buttons**:
   - Page > 0 → show **Back** (left).
   - Not last page → show **Next** (right). Clicking Next runs `form.trigger(currentPageFieldKeys)`; only advances if valid. Scrolls to top of form on change.
   - Last page → show existing **Submit** button.

5. **Autosave update**:
   - Add `currentPage` to the localStorage payload (`ambassador_application_draft_v1`) so users return to the same step.

6. **Animation**: wrap the active page in `motion.div` with fade/slide on `currentPage` key change (framer-motion already in project).

## Not touched
- Admin editor (page breaks already addable)
- DB schema, submit logic, photo upload, validation schema, autosave key
- Public page wrapper, hero, SEO

## Files touched
- `src/components/ambassadors/AmbassadorApplicationForm.tsx` (only)
