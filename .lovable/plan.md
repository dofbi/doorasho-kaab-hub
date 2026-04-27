## Goal
Strip every leftover `useLanguage` hook, `LanguageSwitcher` mount, and `admin.*` translation key from the admin shell so the admin area compiles cleanly with no dead language wiring. Keep legitimate `useLanguage` usage in pages that localize dynamic data (Users, AmbassadorApplications, PagePreview).

## Files to modify

### 1. `src/components/admin/AdminLayout.tsx`
- Remove imports `LanguageSwitcher` (line 41) and `useLanguage` (line 42).
- Change `NavItem.labelKey: string` → `label: string`.
- Replace each entry in `navItems` (lines 57–72) with English literals: Dashboard, Incidents, Form Builder, Content, Pages, Widgets, Categories, Tags, Polling Stations, Contact Submissions, Ambassador Applications, Site Settings, Team, Settings.
- Drop `const { t } = useLanguage()` (line 84).
- Replace `roleLabel` with `userRole ? userRole.charAt(0).toUpperCase() + userRole.slice(1) : ""`.
- Replace every `t("admin.…")` call with its English literal:
  - `viewPublicSite` → "View public site"
  - `profileMenu` → "Profile menu"
  - `signOut` (×3) → "Sign Out"
  - `hideSidebar` / `showSidebar` → "Hide sidebar" / "Show sidebar"
  - `viewSite` → "View Site"
  - `nav.settings` (avatar dropdown) → "Settings"
- Replace `{t(item.labelKey)}` with `{item.label}`.
- Remove both `<LanguageSwitcher />` JSX (mobile header line 142, desktop header line 274).

### 2. `src/components/admin/NotificationBell.tsx`
- Remove `useLanguage` import (line 16) and `const { t } = useLanguage()` (line 22).
- Replace 4 `t("admin.common.notifications.*")` calls with literals: "Notifications", "Mark all read", "No unread notifications", "View all notifications".

### 3. `src/components/admin/ProtectedRoute.tsx`
- Remove `useLanguage` import (line 4) and `const { t } = useLanguage()` (line 14).
- Replace 4 `t("admin.common.access.*")` calls with literals: "Access Denied", "You do not have permission to access the admin dashboard.", "Insufficient Permissions", "You do not have the required role to access this page."

### 4. `src/i18n/translations/en.json` and `src/i18n/translations/so.json`
- Delete the entire `"admin": { … }` block (lines 367–453 in both files) and the trailing comma on line 366. The `"course"` group becomes the last entry of the root object.

## Files intentionally untouched
- `src/pages/admin/Users.tsx` — `useLanguage` powers `getRegionLabel` / federal-state localization.
- `src/pages/admin/AmbassadorApplications.tsx` — `language` used to render Somali field values.
- `src/components/admin/PagePreview.tsx` — `language` drives bilingual page preview output.
- `src/contexts/LanguageContext.tsx` — keep the safe-fallback `useLanguage` shape (already in place).

## Memory cleanup
- Delete `mem://features/admin-i18n.md`.
- Update `mem://index.md` to drop the "Admin i18n" entry from the Memories list.

## Verification (post-implementation)
```
rg -n "admin\.(nav|common)\." src/
rg -n "LanguageSwitcher" src/components/admin src/pages/admin
```
Both should return zero matches. A second check confirms the only remaining `useLanguage` hooks under admin are in Users, AmbassadorApplications, and PagePreview (all using `language`, not `t`):
```
rg -n "useLanguage" src/components/admin src/pages/admin
```

## Result
Admin shell is fully English-only with no language switcher, no `t()` calls, and no `admin.*` keys anywhere in the bundle. Dynamic data localization on three specific admin pages remains intact.
