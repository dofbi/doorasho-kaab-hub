# Show remaining voters as percentage + count

Update the right-side label of each row in the Turnout breakdown chart to display both **Voted (% — count)** and **Remaining (% — count)** instead of just turnout %.

## Change

File: `src/components/sections/PollingStationFinderSection.tsx`

In the per-row 3-column grid (lines 358–398):

1. Change the right column from a fixed 48px width to `auto` so two stacked stats fit cleanly.
2. Replace the single `{r.turnoutPct}%` label with a two-line stacked stat block:
   - Top line (primary color dot): `{turnoutPct}% — {Voted.toLocaleString()}`
   - Bottom line (muted): `{remainingPct}% — {Remaining.toLocaleString()}`
3. Compute `remainingPct = 100 - turnoutPct` (or `Math.round(Remaining / registered * 100)`).

Both lines use `tabular-nums` and `text-right` so digits align across rows.

## Out of scope

- No changes to the bars themselves, tooltip, or the "no filter → hide" logic.
- No changes to the legend at the top of the card.
