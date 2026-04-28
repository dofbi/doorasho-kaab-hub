# Live Election Dashboard

Make polling station data update in real time everywhere it's shown, color map markers by turnout, and add a new public dashboard page with live aggregate stats.

## 1. Enable Supabase Realtime on `polling_stations`

Migration:
- `ALTER PUBLICATION supabase_realtime ADD TABLE public.polling_stations;`
- `ALTER TABLE public.polling_stations REPLICA IDENTITY FULL;` (so UPDATE payloads include all columns)

No schema changes — `registered`, `voted`, `voters_count` already exist. Existing public RLS (`Anyone can view active polling stations`) already permits realtime reads of active rows.

## 2. Realtime in the public finder + map

`src/components/sections/PollingStationFinderSection.tsx`
- After the `useQuery` for `polling-stations-public`, add a `useEffect` that subscribes to `postgres_changes` on `public.polling_stations` (events: `UPDATE`, `INSERT`, `DELETE`).
- On each event, update the React Query cache via `queryClient.setQueryData(["polling-stations-public"], ...)`:
  - UPDATE → replace matching row (only keep if still `is_active`).
  - INSERT → append if `is_active`.
  - DELETE → remove by id.
- Also propagate live data into `selectedStation` so the open popup/overlay refreshes (sync from updated list when ids match).
- Cleanup with `supabase.removeChannel(channel)` on unmount.

This is the single source of truth for live stations on the public site; the map already receives `stations` as a prop, so its popups will refresh automatically.

## 3. Turnout-based marker colors on the map

`src/components/voter-guide/PollingStationMap.tsx`
- Change `createCustomIcon` to take the full station (or `{ turnout, capacity }`):
  - Compute `turnout = registered>0 ? round(voted/registered*100) : null`.
  - Color: `turnout==null` → fall back to existing capacity color; `<40` red `#ef4444`; `40–70` yellow `#eab308`; `>70` green `#22c55e`.
- Update marker `key` to include `voted`/`registered` so the icon re-renders when realtime payload arrives:
  `key={`${station.id}-${station.voted ?? 0}-${station.registered ?? 0}`}`.
- Add a small map legend (bottom-left) explaining the three turnout colors.

## 4. New Live Election Dashboard page

Route: `/live-dashboard` (public, no auth required — uses the same public RLS).

New file `src/pages/LiveDashboard.tsx`, lazy-loaded and registered in `src/App.tsx` above the `/:slug` catch-all.

Layout (uses existing `Layout`, `card-elevated`, shadcn `Card`):

1. **Header** — title "Live Election Dashboard", subtitle, a small pulsing green "Live" indicator, and "Last updated <relative time>" that refreshes on every realtime event.
2. **Stats cards (4)** built with `AnimatedCounter` (already in `src/components/admin/dashboard/AnimatedCounter.tsx`):
   - Total Stations (`stations.length`)
   - Total Registered (`sum(registered)`)
   - Total Votes (`sum(voted)`)
   - Overall Turnout % (`totalVotes/totalRegistered*100`, color-coded red/yellow/green using the same thresholds)
3. **Live Map** — reuse `PollingStationMap` with all active stations, height ~520px, no selection panel needed (read-only view).
4. **Top stations table/list** — top 10 by turnout %, showing name, region, registered, voted, turnout chip with the same color rules as the map.
5. **Live activity feed** (right column on desktop, below on mobile) — keeps the last 10 realtime UPDATE events as `"<station name> updated: voted X → Y"`. Backed by an in-memory `useState` array, capped at 10, populated inside the realtime handler.

Data layer:
- Single `useQuery(["live-dashboard-stations"])` fetching `id, name, region, federal_state, city, latitude, longitude, capacity, registered, voted` where `is_active = true`.
- Same realtime subscription pattern as section #2, mutating the same query cache.

## 5. Moderator updates (already work)

Admin Polling Stations form already calls `supabase.from("polling_stations").update({...registered, voted, ...})`. Once realtime is enabled (step 1), moderator edits will instantly broadcast to the public finder, map, and new dashboard — no admin code changes needed.

## Technical details

- Keep one Supabase channel per consuming component (`polling-stations-realtime-public`, `polling-stations-realtime-dashboard`) — separate names avoid cross-talk and let React Strict Mode safely double-mount.
- Realtime payloads on UPDATE include `payload.new` with full row (thanks to `REPLICA IDENTITY FULL`); cast to the local `PollingStation` type.
- Query cache mutation pattern:
  ```ts
  queryClient.setQueryData<PollingStation[]>(key, (prev = []) => {
    const next = prev.filter(s => s.id !== payload.new.id);
    if (payload.new.is_active) next.push(payload.new as PollingStation);
    return next.sort((a,b) => a.name.localeCompare(b.name));
  });
  ```
- Marker re-render: include voted/registered in the React `key` because react-leaflet caches the icon by reference per Marker instance.
- Color helper extracted to a small util inside `PollingStationMap.tsx` (or `src/lib/turnoutColor.ts`) used by both the marker icon and dashboard chips for consistency.
- Dashboard route is added before the `/:slug` catch-all in `App.tsx`.

## Files touched

- `supabase/migrations/<new>.sql` — enable realtime + replica identity
- `src/components/sections/PollingStationFinderSection.tsx` — realtime subscription
- `src/components/voter-guide/PollingStationMap.tsx` — turnout colors, legend, dynamic marker key
- `src/pages/LiveDashboard.tsx` — new page
- `src/App.tsx` — register `/live-dashboard` route
- (optional) `src/lib/turnoutColor.ts` — shared color helper
