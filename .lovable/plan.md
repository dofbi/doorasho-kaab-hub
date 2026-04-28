## Auto-select & lock single Region/City for moderators, hide the toolbar Region/City filters

Two refinements to the moderator experience on `src/pages/admin/PollingStations.tsx`:

### 1. Hide the Region and City filter dropdowns in the toolbar
RLS already scopes results to the moderator's federal state, and (per the previous change) the Federal State filter is hidden. For consistency, also hide the **Region** and **City** filters on the toolbar for moderators — they should not see other regions/cities at all in the filter UI.

Implementation:
- Wrap the existing Region `<Select>` and City `<Select>` blocks in `{!isModeratorOnly && (...)}` (same pattern used for the Federal State filter).
- Update `hasActiveFilters` and `handleClearFilters` so `regionFilter` and `cityFilter` are ignored / not reset for moderators (they stay `"all"` since the dropdowns aren't shown).

### 2. Auto-select & lock Region / City in the create/edit form when only one option exists
In the form (moderator path), `scopedRegionOptions` and `scopedCityOptions` are already derived from the RLS-scoped stations. When the list contains exactly one value, pre-fill it and disable the dropdown so the moderator cannot change it.

Implementation:
- **Region**: in `handleOpenCreate` (and when opening the edit dialog if the field is empty), if `isModeratorOnly && scopedRegionOptions.length === 1`, set `formData.region` to that single value.
- Add a `useEffect` that watches `[isFormOpen, isModeratorOnly, scopedRegionOptions]` and, when the dialog is open and the region list has exactly one entry, auto-populates `formData.region` (only if it's currently empty or doesn't match).
- In the form JSX, when `isModeratorOnly && scopedRegionOptions.length === 1`, render the Region `<Select>` with `disabled` and a small helper hint ("Locked to your assigned region.").
- **City**: same pattern — a `useEffect` watching `[isFormOpen, isModeratorOnly, scopedCityOptions, formData.region]` that auto-fills `formData.city` when `scopedCityOptions.length === 1`. Disable the City `<Select>` in that case.
- Because `scopedCityOptions` already filters by `formData.region`, this naturally re-evaluates whenever the moderator changes (or auto-gets) a region.

### File touched
- `src/pages/admin/PollingStations.tsx` (toolbar JSX, two new effects, two `disabled` flags + helper text in the form).

No DB or RLS changes. Admin/supervision behavior is unchanged.
