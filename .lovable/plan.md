

# Change Site Logo

## Overview

Update the site to use the uploaded DoorashoKaab logo image, replacing the current Vote icon and text-only display.

---

## Current State

The Header component currently displays:
- A Vote icon in a colored box
- Text from `logo_text` setting ("Doorasho Kaab")

The `logo_url` field exists in settings but is **not rendered** - the Header ignores it.

---

## Implementation Steps

### Step 1: Copy Logo to Project

Copy the uploaded logo image to the public folder for direct URL access:

```text
user-uploads://site_logo.png → public/images/site_logo.png
```

### Step 2: Update Header Component

Modify `src/components/layout/Header.tsx` to render the logo image when `logo_url` is available:

```text
Before:
├── [Vote icon in box] + "Doorasho Kaab" text

After:
├── [Logo image] (when logo_url is set)
└── or [Vote icon + text] (fallback when no logo_url)
```

**Code change** - Replace the current logo section (lines 90-97):

```tsx
// Current
<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
  <Vote className="h-6 w-6" />
</div>
<span className="text-xl font-bold text-foreground">{logoText}</span>

// New - conditional logo rendering
{headerSettings?.logo_url ? (
  <img 
    src={headerSettings.logo_url} 
    alt={logoText} 
    className="h-10 max-w-[200px] object-contain"
  />
) : (
  <>
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
      <Vote className="h-6 w-6" />
    </div>
    <span className="text-xl font-bold text-foreground">{logoText}</span>
  </>
)}
```

### Step 3: Update Site Settings

Update the `header` settings in the database with the new logo URL:

```text
logo_url: "/images/site_logo.png"
```

This can be done either:
- Via database migration (automatic)
- Or via the Admin > Site Settings > Header page (manual)

---

## Files to Modify

| File | Change |
|------|--------|
| `public/images/site_logo.png` | Copy uploaded logo image here |
| `src/components/layout/Header.tsx` | Add conditional logo image rendering |
| Database `site_settings` table | Update `header` setting with `logo_url` |

---

## Result

- Header will display the new DoorashoKaab logo image
- Falls back to Vote icon + text if no logo_url is set
- Admin can change logo anytime via Site Settings > Header > Logo URL

