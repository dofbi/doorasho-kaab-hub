
The user wants the opposite of the previous change — re-enable browser autofill on the Ambassador Application form so users can autofill name, email, phone, etc.

## Change — `src/components/ambassadors/AmbassadorApplicationForm.tsx`

1. Remove `autoComplete="off"` from the `<form>` element (let browser default `on` apply).
2. Add proper `autoComplete` attributes to known system fields in `renderField` based on `f.key`, so browsers can recognize and offer suggestions:
   - `full_name` → `name`
   - `email` → `email`
   - `phone` → `tel`
   - `age` → `bday-year` (or omit)
   - `address` / `location` → `street-address`
   - default → `on`

Apply via the input/textarea props in the text/email/tel/number cases.

## Not touched
- Validation, schema, reset/cancel logic, refresh-clears-draft behavior, dialog, styling.

## Files touched
- `src/components/ambassadors/AmbassadorApplicationForm.tsx`
