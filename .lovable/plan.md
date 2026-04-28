## Add Result Count Below Filters (Polling Stations Admin)

Add a small muted-text line beneath the filter bar on the admin Polling Stations page, matching the reference screenshot ("Showing 27 of 27 resources").

### Change

**File:** `src/pages/admin/PollingStations.tsx`

Insert a count line directly below the filter row (after line 515, before the table at line 517):

```tsx
<p className="text-sm text-muted-foreground mt-3">
  Showing {filteredStations?.length ?? 0} of {stations?.length ?? 0} polling stations
</p>
```

### Behavior

- Total (`stations.length`) reflects all polling stations in the database.
- Visible count (`filteredStations.length`) reflects results after applying search + Federal State + Region + City + Status filters.
- The line updates live as filters change, mirroring the Resources page pattern shown in the screenshot.
- Hidden during loading state is not necessary — it will simply show `0 of 0` briefly; if preferred, we can wrap it in `{!isLoading && ...}`.

### Out of scope

No changes to filter logic, table, or styling beyond this single line.
