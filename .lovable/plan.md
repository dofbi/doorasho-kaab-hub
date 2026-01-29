
# Hide Published Date from Resource Cards

## Overview

Remove the published date (which shows the `created_at` date like "January 2025") from the resource cards on the Resources list page.

---

## Current Display

The card currently shows:

```text
Resource Card
├── [Icon] Resource Title
├── Excerpt text...
├── Source: PEC (badge)
├── Updated: Jan 15, 2025
└── PDF • 2.5 MB • January 2025  ← Published date to remove
```

---

## Change Required

### File: `src/pages/Resources.tsx`

**Remove line 204** - the published date display:

```tsx
// REMOVE THIS LINE:
<span>{new Date(resource.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
```

---

## Result After Change

```text
Resource Card
├── [Icon] Resource Title
├── Excerpt text...
├── Source: PEC (badge)
├── Updated: Jan 15, 2025
└── PDF • 2.5 MB  ← Only file type and size remain
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/Resources.tsx` | Remove the `created_at` date display on line 204 |
