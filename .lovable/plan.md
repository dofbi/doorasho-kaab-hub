## Auto-select & lock single-option Region / City for moderators

### Current behavior
On the Polling Stations admin page, when a moderator opens the create/edit dialog:
- Federal State is already locked to their assigned state.
- Region and City are rendered as `<Select>`s populated from `scopedRegionOptions` / `scopedCityOptions` (values that exist within the moderator's federal state).

But even when there is only **one** valid region (or city) for that scope, the moderator still has to open the dropdown and pick it manually.

### Change
In `src/pages/admin/PollingStations.tsx`, auto-fill the field when the scoped option list contains exactly one entry, and visually lock the dropdown so it cannot be changed to "Unspecified".

### Implementation
1. Add two `useEffect`s right after `scopedCityOptions` is defined (around line 430):

   ```ts
   // Auto-select region when only one option exists for the moderator
   useEffect(() => {
     if (!isFormOpen || !isModeratorOnly) return;
     if (scopedRegionOptions.length === 1 && formData.region !== scopedRegionOptions[0]) {
       setFormData((prev) => ({ ...prev, region: scopedRegionOptions[0], city: "" }));
     }
   }, [isFormOpen, isModeratorOnly, scopedRegionOptions, formData.region]);

   // Auto-select city when only one option exists for the moderator (within chosen region)
   useEffect(() => {
     if (!isFormOpen || !isModeratorOnly) return;
     if (scopedCityOptions.length === 1 && formData.city !== scopedCityOptions[0]) {
       setFormData((prev) => ({ ...prev, city: scopedCityOptions[0] }));
     }
   }, [isFormOpen, isModeratorOnly, scopedCityOptions, formData.city]);
   ```

2. In the form (region `<Select>` for moderators), add `disabled={scopedRegionOptions.length === 1}` and a small helper text "Locked to your only available region." when locked.

3. Same for the city `<Select>`: `disabled={scopedCityOptions.length === 1}` + helper text "Locked to your only available city."

4. No changes to admin behavior, RLS, or the database.

### Notes
- The auto-select clears `city` when the region changes, so the city effect re-runs and picks the sole matching city if any.
- If the scoped list is empty (no existing stations yet in that state/region), the dropdown stays enabled with only the "Unspecified" option, so the moderator can still type nothing — this matches current fallback behavior.
