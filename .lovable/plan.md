## Goal

Make every admin page (sidebar, top bar, page titles, forms, dialogs, tables, buttons, toasts, empty states) bilingual in **English** and **Somali**, controlled by the existing global `LanguageSwitcher` and `LanguageContext`. No new i18n library — extend the current `t()` system already used by the public site.

## Approach

1. **Reuse existing infra.** `useLanguage()` + `t(key)` already work and Somali is the default. Dynamic location labels (federal states / regions) are already bilingual via `useLocationOptions()` and stay as-is.
2. **One namespace per admin page.** Add an `admin.*` namespace to `src/i18n/translations/en.json` and `so.json`. Group keys by page: `admin.common.*`, `admin.nav.*`, `admin.users.*`, `admin.incidents.*`, `admin.dashboard.*`, etc.
3. **Phased rollout** so the work is reviewable in chunks instead of one massive change.

## Scope of UI strings to translate

For each admin page: page title + subtitle, section headings, form field labels & placeholders, buttons (Save / Cancel / Add / Delete / Edit / Export…), table column headers, status/badge text, empty-state messages, confirmation dialogs (`AlertDialog` titles + descriptions), tab labels, filter labels & "All …" options, and all `toast({ title, description })` strings.

Charts/data values, user-generated content, IDs, codes (DK-…), email addresses, and timestamps are NOT translated.

## Phased delivery

**Phase 1 — Shell & shared (≈ 1 PR-sized chunk)**
- `src/components/admin/AdminLayout.tsx` — sidebar nav labels, top-bar items, mobile drawer, sign-out, role badges.
- `src/components/admin/NotificationBell.tsx` — header, empty state, "mark all read".
- `src/components/admin/ProtectedRoute.tsx` — access-denied messages.
- Shared common keys: Save, Cancel, Delete, Edit, Add, Search, Loading, Yes, No, Confirm, Back, Next, Previous, "Are you sure?", "This action cannot be undone.", date placeholders, "No results found".
- Mount the existing `LanguageSwitcher` in the admin top bar (right-aligned, next to `NotificationBell` / `ThemeToggle`).

**Phase 2 — High-traffic pages**
- `Dashboard.tsx`, `Users.tsx`, `Incidents.tsx`, `IncidentDetail.tsx`, `Notifications.tsx`, `Settings.tsx`.

**Phase 3 — Content & CMS pages**
- `Content.tsx`, `ContentForm.tsx`, `Pages.tsx`, `PageBuilder.tsx`, `Categories.tsx`, `Tags.tsx`, `Widgets.tsx`.

**Phase 4 — Operational pages**
- `PollingStations.tsx`, `SiteSettings.tsx` (incl. `LocationsTab`, `NotificationSettings`, `ProfileForm`, `PasswordChange`, `TwoFactorAuth`, `SystemPagesEditor`, `VoterGuideChecklistManager`, `VoterGuideDocumentsManager`, `AmbassadorFormEditor`), `AmbassadorApplications.tsx`, `ContactSubmissions.tsx`, `IncidentFormBuilder.tsx`.

**Phase 5 — Auth pages**
- `Login.tsx`, `ForgotPassword.tsx`, `ResetPassword.tsx` (incl. OTP screen copy).

Each phase: add the matching `admin.<page>.*` keys to both `en.json` and `so.json`, then replace hardcoded strings with `t("admin.<page>.<key>")`. After each phase the admin remains fully functional in both languages — no dead keys, no half-translated screens.

## Conventions

- Key naming: `admin.<page>.<area>.<key>` — e.g. `admin.users.dialog.addTitle`, `admin.users.table.column.name`, `admin.common.actions.save`.
- All toasts go through `t()`: `toast({ title: t("admin.users.toast.created") })`.
- For strings with variables, keep them as template literals after the `t()` call: `` `${t("admin.users.toast.assignedTo")} ${name}` `` — no new interpolation engine.
- Somali translations follow existing tone in `so.json` (formal, civic). Any term that has no widely-used Somali equivalent (e.g. "OTP", "CSV") is kept in English inside the Somali string.
- RTL is **not** required (Somali is LTR), so no layout/`dir` changes.

## Out of scope

- Translating dynamic, admin-authored CMS content (page titles, article bodies, category names) — those already have their own `_so` columns and are not affected.
- Edge function emails / system notifications — separate concern.
- Adding new languages beyond EN/SO.

## Memory

After Phase 1 lands, save a memory at `mem://features/admin-i18n` documenting the `admin.*` namespace convention and that the global `LanguageSwitcher` controls it.

## Confirmation needed

Reply "go" to start with **Phase 1 (shell + shared)**. I'll deliver phases one at a time and pause between each so you can review.
