## Show Total Registered in Turnout Breakdown Chart

### Change
Add a "Registered: {count}" line to each row's right-side label in the turnout breakdown chart, beneath the existing Voted % and Remaining % lines.

### Technical Detail
File: `src/components/sections/PollingStationFinderSection.tsx` (lines 395–402)

Add a third line in the right-side label block:

```tsx
<div className="text-xs tabular-nums text-right leading-tight">
  <div className="font-semibold text-foreground">
    {r.turnoutPct}% — {r.Voted.toLocaleString()}
  </div>
  <div className="text-muted-foreground">
    {Math.max(100 - r.turnoutPct, 0)}% — {r.Remaining.toLocaleString()}
  </div>
  <div className="text-[10px] text-muted-foreground/80">
    Registered: {r.registered.toLocaleString()}
  </div>
</div>
```

`r.registered` is already available on each Row via `buildRow`.
