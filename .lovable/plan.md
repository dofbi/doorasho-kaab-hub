

# Show Updated Date in Voter Guide Documents Card

## Overview

Add the `updated_date` field to the Downloadable Documents card on the Voter Guide page. The date is already stored in the document settings from the admin form, but it's not being extracted or displayed.

---

## Current Issue

The `sectionDocuments` mapping on lines 100-114 extracts document properties but **misses the `updated_date` field**:

```typescript
// Current mapping (missing updated_date)
return (settings?.documents || []).map((doc: any, index: number) => ({
  id: `${section.id}-${index}`,
  title: doc.title || '',
  // ... other fields
  source_url: doc.source_url,
  // ❌ updated_date is NOT extracted
}));
```

---

## Changes Required

### File: `src/pages/VoterGuide.tsx`

**1. Add `updated_date` to the document mapping (line ~113)**

Extract the `updated_date` field from document settings:

```typescript
source_url: doc.source_url,
updated_date: doc.updated_date,  // Add this line
```

**2. Display the updated date in the document card (around line 554)**

Add the date display after the source attribution, styled consistently:

```tsx
{doc.updated_date && (
  <p className="text-xs text-muted-foreground mt-1">
    {language === 'so' ? 'La cusbooneysiiyey' : 'Updated'}: {format(new Date(doc.updated_date), 'PP')}
  </p>
)}
```

**3. Add date-fns import (line 1)**

```typescript
import { format } from "date-fns";
```

---

## Visual Result

```text
Document Card
├── [PDF Icon] Document Title
├── PDF • 643.38 KB
├── Source: PEC (badge style)
└── Updated: Jan 15, 2025  ← NEW
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/VoterGuide.tsx` | Add format import, extract updated_date in mapping, display in card |

