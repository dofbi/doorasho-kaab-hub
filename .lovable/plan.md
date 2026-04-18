
The user wants their site icon to appear when installing the site as an app from the browser (Add to Home Screen / Install).

Per Lovable PWA guidance: they don't need a full PWA with service workers — just a simple web app manifest with icons is enough for installability. Service workers should be avoided since they break the preview iframe.

Current state: `index.html` has a favicon at `https://storage.googleapis.com/.../1769812807852-icon.png` but no `manifest.json`. Without a manifest, browsers fall back to a generic icon when installing.

### Plan: Add a simple web app manifest (no service worker)

1. **Create `public/manifest.json`** with:
   - `name`: "Doorasho Kaab - Civic & Voter Education Platform"
   - `short_name`: "Doorasho Kaab" (shown under the icon on home screen)
   - `description`: matches existing meta description
   - `start_url`: "/"
   - `display`: "standalone" (opens without browser chrome, like a native app)
   - `background_color`: "#1e3a5f" (matches existing theme-color)
   - `theme_color`: "#1e3a5f"
   - `icons`: array referencing the existing logo URL at sizes 192x192 and 512x512, with `purpose: "any maskable"` so Android crops it nicely

2. **Update `index.html`**:
   - Add `<link rel="manifest" href="/manifest.json">` in `<head>`
   - Add `<link rel="apple-touch-icon" href="...icon.png">` so iOS "Add to Home Screen" picks up the icon

### Notes
- No `vite-plugin-pwa`, no service worker — keeps preview iframe safe.
- Install prompt (Chrome/Edge desktop, Android) and "Add to Home Screen" (iOS Safari) will now show the configured icon and short name.
- Works only on the published/deployed site, not inside the editor preview iframe.
- Uses the existing icon URL already referenced as the favicon — no new image upload needed.

### Files to change
- `public/manifest.json` (new)
- `index.html` (add manifest + apple-touch-icon links)
