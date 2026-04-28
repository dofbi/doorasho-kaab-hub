## Plan: Restrict Stats Cards to Polling Location Filter Only

### Goal
Show the Registered / Voted / Turnout cards **only when a polling station location filter** (Federal State, Region, or City dropdown) is selected. Hide them for plain text search or GPS use.

### Change
**File:** `src/components/sections/PollingStationFinderSection.tsx` (~line 194)

Replace:
```ts
const hasFilter = Boolean(locationFilter || searchLocation || userLocation);
if (!hasFilter) return null;
```
With:
```ts
if (!locationFilter) return null;
```

`locationFilter` is only set when the user picks a value from the Federal State / Region / City dropdowns, so the stats cards will appear only in that case.