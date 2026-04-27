# Add "Federal State" field to Team Member dialogs

## Scope
The Add Team Member dialog (and matching Edit dialog) currently has Region → Polling Station. We'll insert a **Federal State** dropdown above Region so admins can narrow polling stations hierarchically:

```text
Federal State  →  Region  →  Polling Station
```

The Team Members list already has a "Federal State" filter; this extends the same concept into the create/edit forms.

## Data source
- `polling_stations` table already has `federal_state` (already selected in the existing query at line 125/147).
- Federal state labels come from `SOMALI_REGION_CONFIG` (already imported at line 59 and used in the Team Members filter).
- No DB changes, no edge function changes — `federal_state` is a property of the polling station, so once a station is selected the user's federal state is derived automatically.

## Changes — `src/pages/admin/Users.tsx`

### 1. New state (near lines 105 / 110)
- `selectedFederalState` (default `"all"`) for the Add dialog.
- `editSelectedFederalState` (default `"all"`) for the Edit dialog.

### 2. Cascading filter logic (replace block at lines 395–408)
- `regions` → derived from polling stations whose `federal_state` matches `selectedFederalState` (or all if "all").
- `filteredAddStations` → filter by both `selectedFederalState` and `selectedRegion`.
- `editRegions` and `filteredEditStations` → same logic with the edit-side state.
- Changing federal state resets `selectedRegion` to `"all"` and `pollingStationId` to `""` (and same for edit).

### 3. Add dialog UI — insert new block before line 741 (the Region field)
```tsx
<div className="space-y-2">
  <Label htmlFor="federalState">Federal State</Label>
  <Select
    value={selectedFederalState}
    onValueChange={(v) => {
      setSelectedFederalState(v);
      setSelectedRegion("all");
      setPollingStationId("");
    }}
  >
    <SelectTrigger id="federalState">
      <SelectValue placeholder="All federal states" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">All federal states</SelectItem>
      {Object.entries(SOMALI_REGION_CONFIG).map(([key, cfg]) => (
        <SelectItem key={key} value={key}>{cfg.label}</SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
```

### 4. Edit dialog UI — insert the same block before line 858 (the Region field), wired to `editSelectedFederalState`.

### 5. Reset & prefill
- `resetForm()` (around line 388–393): also reset `selectedFederalState` to `"all"`.
- When opening the Edit dialog, prefill `editSelectedFederalState` from `editingUser.profile.polling_station.federal_state` (falling back to `"all"`), alongside the existing region/station prefill.

## Out of scope
- No schema / migration changes.
- No edge function changes (federal state is implied by the chosen polling station).
- The Team Members list "Federal State" filter at lines 1050–1066 stays as-is.
