## Goal

Ensure tooltip text is always white on blue and red marker backgrounds, regardless of WCAG auto-calculation.

## Change

In `src/components/voter-guide/PollingStationMap.tsx`, update the tooltip `add` handler so it short-circuits the contrast logic for known brand colors:

- Blue `#3b82f6` (Low capacity) → bg `#3b82f6`, fg `#ffffff`
- Red `#ef4444` (High capacity, low turnout) → bg `#ef4444`, fg `#ffffff`
- All other colors (yellow `#eab308`, green `#22c55e`, slate `#94a3b8`) → continue using `ensureContrast()` for WCAG AA compliance

## Technical detail

Add a small `forceWhiteOn` set checked before calling `ensureContrast`:

```ts
const forceWhiteOn = new Set(["#3b82f6", "#ef4444"]);
const color = getMarkerColor(station, colorBy);
const { bg, fg } = forceWhiteOn.has(color.toLowerCase())
  ? { bg: color, fg: "#ffffff" }
  : ensureContrast(color, 4.5);
```

No CSS changes needed — `--tooltip-bg` / `--tooltip-fg` already drive the styling.
