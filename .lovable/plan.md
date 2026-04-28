## Goal

Mirror the Polling Stations form's scoping behavior in the Add/Edit User dialogs: when a moderator opens the dialog, the **Region** dropdown should only show regions that belong to **their assigned federal state** (and the polling station list narrows accordingly). Federal State is already locked from the previous step — this completes the same treatment for Region.

## Current behavior

- Federal State select is already auto-set + disabled for moderators ✅
- Region select still shows the full canonical region list (`canonicalRegions` built from all polling stations the moderator can see)
- Polling-station selector already narrows correctly once a region is picked, but the moderator can still pick a region from outside their state if any cross-state stations leaked in.

## Changes — `src/pages/admin/Users.tsx`

### 1. Scope the region option list to the locked federal state (Add dialog)

Replace the current `canonicalRegions` list used in the Add dialog with a list derived from `addStationsByFedState` (the polling stations already filtered by the chosen / locked federal state):

```ts
const addRegionOptions = useMemo(() => {
  const set = new Set<string>();
  addStationsByFedState.forEach((s) => {
    if (s.region) set.add(s.region);
  });
  return Array.from(set).sort((a, b) =>
    getSomaliRegionLabel(a).localeCompare(getSomaliRegionLabel(b)),
  );
}, [addStationsByFedState]);
```

Use `addRegionOptions` instead of `regions` in the Add dialog's Region `<SelectItem>` map (around lines 862-864).

### 2. Same treatment for Edit dialog

Add `editRegionOptions` derived from `editStationsByFedState`, and use it in the Edit dialog's Region select (around lines 1015-1016).

### 3. Auto-reset Region when it falls out of scope

In the existing `useEffect` that locks `selectedFederalState` to `moderatorFederalState`, also reset `selectedRegion` to `"all"` if the currently selected region is not in `addRegionOptions`. Same for the Edit dialog with `editSelectedRegion`.

```ts
useEffect(() => {
  if (selectedRegion !== "all" && !addRegionOptions.includes(selectedRegion)) {
    setSelectedRegion("all");
    setPollingStationId("");
  }
}, [addRegionOptions, selectedRegion]);
```

### 4. Helper text

Add a small muted note below the Region select for moderators, matching the Federal State one:
> "Showing regions in your assigned federal state."

Only render when `isModeratorOnly && moderatorFederalState`.

## Out of scope

- No DB / RLS changes.
- No change to free-text Region in the Polling Stations form (that one stays as a plain input).
- No change to the role-selection or federal-state locking added in the previous step.

## Files to edit

- `src/pages/admin/Users.tsx`
