
## Plan: Extract shared incident badge color maps

### Problem
`statusConfig`, `priorityConfig`, and `somaliRegions` color maps are duplicated across 6 files. Updating one means updating all six.

### Approach
Create a single source of truth at `src/lib/incidentBadges.ts` exporting:
- `INCIDENT_STATUS_CONFIG` — `Record<IncidentStatus, { label, color }>`
- `INCIDENT_STATUS_CONFIG_WITH_ICONS` — same + `icon` (for Dashboard/Track which use icons; built on top of the base)
- `INCIDENT_PRIORITY_CONFIG` — `Record<string, { label, color }>`
- `SOMALI_REGION_CONFIG` — `Record<string, { label, color }>`
- `INCIDENT_TYPE_LABELS` — `Record<IncidentType, string>` (also duplicated)

Icons can't live in a `.ts` constant alone (they're React components imported by file). Two options:
- **Chosen**: Export the color/label maps without icons. The 2 files that need icons (Dashboard, Track) import the base map and locally attach their icons. This keeps the shared file framework-free and avoids forcing all consumers to pull in lucide-react icons they don't need.

### Files

**New**: `src/lib/incidentBadges.ts`

**Edit (replace local consts, import from shared)**:
- `src/pages/admin/Dashboard.tsx`
- `src/pages/admin/Incidents.tsx`
- `src/pages/admin/IncidentDetail.tsx`
- `src/components/admin/IncidentMap.tsx`
- `src/components/admin/dashboard/DashboardMapWidget.tsx`
- `src/pages/Track.tsx`

### Out of scope
- The `statusSteps` for the Track stepper stays local (it's UI structure, not just colors).
- Refactoring the chart components — they don't use these maps.
