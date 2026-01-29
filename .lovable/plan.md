

# Highlight Source Attribution Text

## Overview

Add visual styling to highlight the source attribution text in the Voter Guide document cards. This will make the "Source: [name]" text stand out more prominently.

---

## Current State

The source text currently uses:
- `text-xs text-muted-foreground` - Small gray text that blends in
- When clickable: `text-primary hover:underline` - Blue link style

---

## Proposed Styling

Add a highlighted badge-style appearance to the source attribution:

| Element | Current Style | New Style |
|---------|--------------|-----------|
| Container | Plain text | Highlighted badge with background |
| "Source:" label | Gray (`text-muted-foreground`) | Darker text for contrast |
| Source name | Gray (or primary if link) | Primary color with emphasis |

---

## Implementation

Update the source paragraph styling in `src/pages/VoterGuide.tsx` (line 555):

**Before:**
```tsx
<p className="text-xs text-muted-foreground mt-0.5">
  Source: {docSource}
</p>
```

**After:**
```tsx
<p className="text-xs mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
  <span className="text-primary/70">Source:</span>
  <span className="font-semibold">{docSource}</span>
</p>
```

This creates a pill-shaped badge with:
- Light primary background (`bg-primary/10`)
- Primary text color (`text-primary`)
- Medium font weight for the label
- Semi-bold font for the source name
- Rounded pill shape (`rounded-full`)
- Subtle padding (`px-2 py-0.5`)

---

## Files to Modify

| File | Change |
|------|--------|
| `src/pages/VoterGuide.tsx` | Update source paragraph styling on line 555 |

---

## Visual Result

The source attribution will appear as a highlighted pill/badge:

```
┌─────────────────┐
│ Source: PEC    │  ← Primary color badge
└─────────────────┘
```

---

## Testing Steps

1. Navigate to `/voter-guide`
2. Scroll to the "Required Documents" section
3. Verify the source attribution text now appears as a colored badge
4. If the source has a URL, verify the link is still clickable and styled appropriately

