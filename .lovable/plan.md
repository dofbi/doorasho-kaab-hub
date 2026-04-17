
## Plan: Add a dark mode toggle to the header

### Approach
Use a lightweight theme system (no extra deps) that toggles a `dark` class on `<html>`, persists choice in `localStorage`, and respects the OS preference on first visit. Tailwind is already configured with CSS variables for both light and dark themes in `src/index.css`, so toggling the class is enough.

### Changes

**1. New `src/contexts/ThemeContext.tsx`**
- Provides `theme` (`'light' | 'dark'`) and `setTheme` / `toggleTheme`.
- On mount: read `localStorage.theme`; fall back to `window.matchMedia('(prefers-color-scheme: dark)')`.
- Apply by adding/removing `dark` class on `document.documentElement`.

**2. Wrap app in `src/App.tsx`**
- Add `<ThemeProvider>` near the top of the provider tree (inside `QueryClientProvider`).

**3. New `src/components/layout/ThemeToggle.tsx`**
- Small `Button` (ghost, icon size) showing `Sun` when dark, `Moon` when light (lucide-react).
- Calls `toggleTheme()` on click. Includes `aria-label` for accessibility.

**4. Mount toggle in headers**
- `src/components/layout/Header.tsx` — public header: place toggle next to the existing `LanguageSwitcher`.
- `src/components/admin/AdminLayout.tsx` — admin header: place toggle next to the `NotificationBell` (both mobile and desktop header bars).

### Notes
- No DB or settings changes — purely client-side preference.
- Verify dark mode tokens already exist in `src/index.css` (they do, since shadcn ships with them); if any custom colors look off in dark mode, that's a follow-up tweak.

### Out of scope
- A "system / light / dark" three-way picker (sticking to a simple two-state toggle).
- Per-user persistence in Supabase (localStorage only).
