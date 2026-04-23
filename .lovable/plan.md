
Improve the readability of the Voter Guide quick-filter text by updating the filter trigger and dropdown option styling at the source level.

1. Adjust the filter trigger text in `src/pages/VoterGuide.tsx`
- Update the three quick-filter `SelectTrigger` class names for Federal State/Region, Region, and City.
- Replace the current extra-small presentation with clearer typography such as a larger text size, stronger color, and better weight while preserving the compact layout.
- Keep the existing spacing, min width, and responsive wrapping behavior.

2. Improve dropdown item readability using the shared select component
- Update `src/components/ui/select.tsx` so `SelectItem` has stronger default text contrast and slightly more readable sizing/line-height.
- Keep focus/hover states accessible and preserve the current keyboard/select behavior.

3. Make count text readable without overpowering labels
- In `src/pages/VoterGuide.tsx`, refine the count `<span>` styling inside each `SelectItem` so the station counts remain visible but secondary to the main label.
- Preserve the current label + count structure.

4. Keep the styling change scoped to the filter UX
- If a global change in `src/components/ui/select.tsx` would unintentionally affect other selects across the app, apply the readability classes directly to the Voter Guide filter dropdown items instead.
- Follow existing app design conventions and avoid changing the data, filtering logic, or layout behavior.

5. Validate the final result
- Confirm the trigger text is readable in both default and selected states.
- Confirm dropdown options are readable against the popover background.
- Confirm the Federal State/Region, Region, and City filters remain aligned and compact on mobile and desktop.

Files involved
- `src/pages/VoterGuide.tsx`
- `src/components/ui/select.tsx`

Expected result
- The quick-filter buttons and dropdown options on `/voter-guide` will be easier to read.
- Filter labels will have clearer contrast and more legible sizing without changing the existing filtering behavior.
