
The user wants to remove the age restriction on the Age field in the Ambassador Application form. Currently the Age field likely has a min/max validation. They want it kept as a required field but with no numeric range limit.

## Investigation
The Age field is rendered in `AmbassadorApplicationForm.tsx`. Need to check `buildSchema` for the `number` type — likely has `.min(18)` or similar restriction.

## Plan

### Change — `src/components/ambassadors/AmbassadorApplicationForm.tsx`
In the `buildSchema` function, find the `case "number":` branch. Remove any `.min()` / `.max()` numeric range restrictions on the value.

Keep:
- Field stays **required** (so empty value still fails validation if `required: true`).
- Type coercion to number stays.
- Required-message stays ("This field is required" / equivalent).

Remove:
- Any `.min(N)` for age lower bound (e.g., 18).
- Any `.max(N)` for age upper bound.

### Not touched
- Admin form editor — admins can still set the field as required/optional.
- Any other field types (text, email, etc.).
- Wizard, autosave, duplicate protection, CSV export.

## Files touched
- `src/components/ambassadors/AmbassadorApplicationForm.tsx` (only the `number` case in `buildSchema`)
