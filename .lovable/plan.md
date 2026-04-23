
Remove the 2-second auto-redirect from the Ambassador Application success popup so the user only navigates when they click the "Go to Ambassadors" button.

## Change to `src/components/ambassadors/AmbassadorApplicationForm.tsx`

- In `handleSubmit`, remove the `setTimeout(() => navigate("/ambassadors"), 2000)` call (and its cleanup if any).
- Keep showing the success popup with the "Go to Ambassadors" button as the only way to leave the page.
- Remove the "Redirecting…" line + spinner from the success modal since there's no longer an auto-redirect.
- Leave form reset, success state, and toast behavior unchanged.

## Validation

- Submit the form: success popup appears and stays open indefinitely.
- No automatic navigation occurs after 2 seconds.
- Clicking "Go to Ambassadors" navigates to `/ambassadors` immediately.

## Files involved

- `src/components/ambassadors/AmbassadorApplicationForm.tsx`
