
# Bug Fixes for App Settings and Incident Form System

## Summary of Issues Found

After thorough analysis of the codebase, database, and runtime errors, I've identified the following bugs that need to be fixed:

---

## Bug 1: System Field Key Mismatch in SystemFieldRenderer

**Problem**: The `SystemFieldRenderer.tsx` component uses different `system_field_key` values than what's stored in the database.

| Database Key | Code Expects |
|-------------|--------------|
| `is_anonymous` | `anonymous_toggle` |
| `reporter_name` | `contact_name` |
| `reporter_phone` | `contact_phone` |
| `reporter_email` | `contact_email` |

Additionally, the code has a case for `gps_coordinates` which doesn't exist as a system field in the database.

**Impact**: These system fields won't render correctly in the public Report form, causing the form to be incomplete.

**Fix**: Update the `switch` cases in `SystemFieldRenderer.tsx` to match the database keys:
- Change `case "anonymous_toggle"` to `case "is_anonymous"`
- Change `case "contact_name"` to `case "reporter_name"`
- Change `case "contact_phone"` to `case "reporter_phone"`
- Change `case "contact_email"` to `case "reporter_email"`
- Add `gps_coordinates` as a system field in the database OR remove the unused case

---

## Bug 2: Missing GPS Coordinates System Field

**Problem**: The `SystemFieldRenderer` has logic for `gps_coordinates` but this field was never seeded in the database migration.

**Fix**: Add a database migration to insert the missing `gps_coordinates` system field with:
- `field_type`: Custom handling (rendered as button UI)
- `label`: "GPS Location"
- `label_so`: "Goobta GPS"
- `system_field_key`: "gps_coordinates"
- Placed after the location field (sort_order: 4, shift others down)

---

## Bug 3: Sort Order Gap in Database

**Problem**: The database shows `reporter_name` has sort_order 11, but there's no field with sort_order 10. This creates a gap and may cause ordering issues.

**Fix**: This was likely due to the GPS field being planned but not inserted. Adding the GPS field will fill this gap.

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/report/SystemFieldRenderer.tsx` | Update 4 case statements to match database keys |
| Database migration | Add `gps_coordinates` system field |

---

## Technical Implementation Details

### 1. SystemFieldRenderer.tsx Changes

Update the switch cases at the following locations:

```text
Line ~397: case "anonymous_toggle" -> case "is_anonymous"
Line ~411: case "contact_name" -> case "reporter_name"  
Line ~427: case "contact_phone" -> case "reporter_phone"
Line ~443: case "contact_email" -> case "reporter_email"
```

### 2. Database Migration

Create a new migration to insert the GPS coordinates field:

```sql
-- Insert GPS coordinates system field
INSERT INTO public.incident_form_fields (
  field_type, label, label_so, is_required, sort_order, 
  is_system_field, system_field_key, options, settings
) VALUES (
  'text', 'GPS Location', 'Goobta GPS', false, 4, 
  true, 'gps_coordinates', '[]'::jsonb, '{"icon": "MapPinned"}'::jsonb
);

-- Update sort_order for subsequent fields
UPDATE public.incident_form_fields 
SET sort_order = sort_order + 1 
WHERE sort_order >= 4 AND system_field_key != 'gps_coordinates';
```

### 3. Fix Sort Order for reporter_name

The current database shows `reporter_name` with sort_order 11 but there's no field at position 10. After adding GPS coordinates and reordering, the sequence will be correct.

---

## Verification Steps

After implementation, verify:
1. All system fields render correctly on the `/report` page
2. Anonymous toggle properly shows/hides contact fields
3. GPS location capture button works
4. Multi-step form navigation works with page breaks
5. Form submission saves all system field values correctly

