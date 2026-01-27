
# Translate Header Navigation Links from Admin Dashboard

## Overview

This plan fixes the header navigation translation system so that admins can fully customize navigation link labels in both English and Somali through the Site Settings admin panel.

---

## Current Issue

The navigation links have translation support already partially implemented:

- The database stores both `label` (English) and `label_so` (Somali) for each link
- The admin UI allows editing both language versions
- **However**, the Header component prioritizes JSON file translations over database values

The current `getNavLabel()` function in `Header.tsx`:
```typescript
const getNavLabel = (link: NavLink) => {
  if (link.key) {
    return t(link.key);  // Uses JSON translation files first
  }
  return language === "so" ? (link.label_so || link.label) : link.label;
};
```

This means admin-customized translations in the database are ignored when a `key` exists.

---

## Solution

Update the Header component to prioritize database-stored translations over static JSON files. The database values should be the primary source of truth for navigation labels since admins can customize them.

---

## Technical Changes

### File to Modify

| File | Changes |
|------|---------|
| `src/components/layout/Header.tsx` | Update `getNavLabel()` to use database translations |

### Updated Logic

```typescript
// Get localized label for nav link - prioritize database values
const getNavLabel = (link: NavLink) => {
  if (language === "so") {
    return link.label_so || link.label;  // Somali with English fallback
  }
  return link.label;  // English
};
```

This change:
1. Removes dependency on the `key` property
2. Uses the `label_so` field for Somali language
3. Falls back to `label` (English) if Somali translation is missing
4. Allows admins to fully control navigation text through the database

---

## Existing Admin UI

The admin interface for editing navigation translations is already in place at `/admin/site-settings` under the Header tab:

- Each navigation link has fields for:
  - **Label (English)** - e.g., "Home"
  - **Label (Somali)** - e.g., "Bogga Hore"
  - **Path** - e.g., "/"
  - **Visibility toggle**

No changes needed to the admin UI.

---

## Current Database Data

The database already contains localized navigation data:

| English Label | Somali Label | Path |
|---------------|--------------|------|
| Home | Bogga Hore | / |
| Learn | Baro | /learn |
| Voter Guide | Hagaha Codkaaga | /voter-guide |
| Updates | Wararka | /updates |
| Report | Warbixin | /report |
| Track Case | Raadi Kiiska | /track |
| Resources | Ilaha | /resources |

---

## Backward Compatibility

- If `label_so` is empty, falls back to English label
- Existing database records already have Somali translations populated
- Fallback navigation (when settings haven't loaded) will also use the same logic

---

## Summary

| Change | Description |
|--------|-------------|
| Header.tsx | Update `getNavLabel()` to use database translations instead of JSON files |
| No admin UI changes | Translation fields already exist in Site Settings |
| No database changes | Translations already stored in `site_settings` table |

This is a minimal change that unlocks full admin control over navigation link translations in both languages.
