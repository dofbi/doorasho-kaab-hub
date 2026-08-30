# Fix Vercel Deploy: npm install peer dependency conflict

## The error

Vercel's build fails at `npm install` (exit 1) with:

```text
Could not resolve dependency:
peer @react-leaflet/core@"^3.0.0" from react-leaflet-cluster@4.0.0
Conflicting peer dependency: @react-leaflet/core@3.0.0
Found: @react-leaflet/core@2.1.0 (from react-leaflet@4.2.1)
```

## Why it happens

- The project pins `react-leaflet@4.2.1` and `@react-leaflet/core@2.1.0` (required for React 18 — this pin is intentional and must stay).
- `react-leaflet-cluster@4.0.0` targets the newer react-leaflet v5 / `@react-leaflet/core@3`, so its peer requirements conflict with the pinned versions.
- Lovable's sandbox uses `bun install`, which tolerates this mismatch; Vercel uses strict `npm install`, which aborts on it.
- `react-leaflet-cluster` is not imported anywhere in `src/` (clustering was dropped in favor of unclustered map markers).

## The fix

Remove the unused, incompatible package from `package.json`:

- Delete `"react-leaflet-cluster": "^4.0.0"` from dependencies.
- Refresh the lockfile (`bun install`) so the repo stays consistent.

(Alternative if clustering is ever wanted later: use `react-leaflet-cluster@2.1.0`, the last version compatible with react-leaflet v4 / core v2 — but since nothing imports it, removal is cleaner.)

## Result

`npm install` on Vercel resolves cleanly and the production build proceeds past the dependency step.

## Technical details

- File changed: `package.json` (one dependency line removed) + regenerated lockfile.
- No source code changes needed — no imports reference the package.
- After the change, redeploy on Vercel (or push) to confirm the build passes.
