
The Region/City Select dropdowns are appearing behind the Leaflet map. Leaflet map panes use high z-index values (z-index: 400-700), which overlap the Radix Select content (default z-50 = z-index: 50).

### Fix
In `src/pages/VoterGuide.tsx`, pass a higher `z-index` className to both `<SelectContent>` components for Region and City dropdowns — e.g. `className="z-[1000]"` (above Leaflet's top pane at 700).

### Files to change
- `src/pages/VoterGuide.tsx` — add `className="z-[1000]"` to both `<SelectContent>` elements
