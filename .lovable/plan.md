
# Remove Shield Icon and Admin Text Fallback

## Overview

Remove the fallback Shield icon and "Admin" text from both the mobile header and desktop sidebar in the AdminLayout component. When no logo is configured, these areas will simply show nothing (or just the logo if one is set).

---

## Current Behavior

```text
Mobile Header (no logo):     Desktop Sidebar (no logo):
┌─────────────────────┐     ┌─────────────────────────┐
│ [≡] 🛡️ Admin    [👤]│     │ 🛡️                      │
└─────────────────────┘     │ Doorasho Kaab           │
                            │ Admin Portal            │
                            └─────────────────────────┘
```

## New Behavior

```text
Mobile Header (no logo):     Desktop Sidebar (no logo):
┌─────────────────────┐     ┌─────────────────────────┐
│ [≡]              [👤]│     │ (empty logo area)       │
└─────────────────────┘     │                         │
                            └─────────────────────────┘
```

---

## Implementation Steps

### Step 1: Update Mobile Header (lines 64-73)

Remove the fallback else block that shows Shield + "Admin":

**Before:**
```tsx
{headerSettings?.logo_url ? (
  <img 
    src={headerSettings.logo_url} 
    alt="Doorasho Kaab" 
    className="h-8 max-w-[140px] object-contain"
  />
) : (
  <>
    <Shield className="h-5 w-5 text-primary" />
    <span className="font-semibold text-foreground">Admin</span>
  </>
)}
```

**After:**
```tsx
{headerSettings?.logo_url && (
  <img 
    src={headerSettings.logo_url} 
    alt="Doorasho Kaab" 
    className="h-8 max-w-[140px] object-contain"
  />
)}
```

### Step 2: Update Desktop Sidebar (lines 97-111)

Remove the fallback else block that shows Shield icon with "Doorasho Kaab" and "Admin Portal":

**Before:**
```tsx
{headerSettings?.logo_url ? (
  <img 
    src={headerSettings.logo_url} 
    alt="Doorasho Kaab" 
    className="h-10 max-w-[180px] object-contain"
  />
) : (
  <>
    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
      <Shield className="h-5 w-5 text-primary" />
    </div>
    <div>
      <h1 className="font-bold text-foreground">Doorasho Kaab</h1>
      <p className="text-xs text-muted-foreground">Admin Portal</p>
    </div>
  </>
)}
```

**After:**
```tsx
{headerSettings?.logo_url && (
  <img 
    src={headerSettings.logo_url} 
    alt="Doorasho Kaab" 
    className="h-10 max-w-[180px] object-contain"
  />
)}
```

### Step 3: Clean Up Unused Import

Remove the `Shield` import from lucide-react since it will no longer be used in this component.

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/admin/AdminLayout.tsx` | Remove Shield fallback from mobile header and desktop sidebar, remove unused Shield import |

---

## Result

After implementation:
- Mobile header shows only the logo (if configured) or nothing
- Desktop sidebar shows only the logo (if configured) or empty space
- Shield icon and "Admin" text no longer appear anywhere in the admin layout
