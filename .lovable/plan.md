
# Display Documents from Page Builder Sections in Voter Guide Card

## Problem

The "Downloadable Documents" card on the Voter Guide page shows "No documents available" even though an admin has uploaded a document via the System Page Section Manager.

**Root Cause**: The card is querying the `content_items` table (which has no voter_guide documents), but the actual documents are stored in the `page_sections` table as part of a "documents" section type.

**Current Data**:
- `content_items` with `content_type = 'voter_guide'` and `category = 'Documents'`: **0 records**
- `page_sections` with `section_type = 'documents'` for voter-guide: **1 record** containing a PDF document

---

## Solution

Modify `VoterGuide.tsx` to fetch and display documents from the system page sections instead of (or in addition to) content_items.

---

## Implementation

### Option A: Use Documents from Page Builder Sections (Recommended)

The `additionalSections` already contains the documents section data. We should:

1. Extract documents from the documents-type sections in `additionalSections`
2. Display them in the existing card component
3. Remove the documents section from `SectionRenderer` output to avoid duplication

### Changes to VoterGuide.tsx

**1. Extract documents from page sections:**

```typescript
// Extract documents from page sections
const sectionDocuments = additionalSections
  .filter(section => section.section_type === 'documents')
  .flatMap(section => {
    const settings = section.settings as Record<string, any>;
    return (settings?.documents || []).map((doc: any) => ({
      id: `${section.id}-${doc.title}`,
      title: doc.title || '',
      title_so: doc.title_so,
      description: doc.description,
      description_so: doc.description_so,
      file_url: doc.file_url,
      file_type: doc.file_type,
      file_size: doc.file_size,
      source: doc.source,
      source_so: doc.source_so,
      source_url: doc.source_url,
    }));
  });
```

**2. Update the documents card to use section documents:**

Replace the existing `documents` query usage with `sectionDocuments`:
- Use `sectionDocuments.length === 0` for empty state
- Map over `sectionDocuments` for display
- Add source attribution display below each document

**3. Filter out documents sections from SectionRenderer:**

```typescript
{additionalSections
  .filter(section => section.section_type !== 'documents')
  .map(section => (
    <SectionRenderer key={section.id} section={section} />
  ))}
```

**4. Remove the old content_items query for documents** (or keep it as fallback)

---

## Updated Documents Card Display

The card will show:
- Document icon based on file type
- Document title (localized)
- File type and size
- Source attribution (if provided)
- Download button

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/VoterGuide.tsx` | Extract documents from page sections, update card display, filter SectionRenderer |

---

## Visual Result

```text
+------------------------------------------+
| Downloadable Documents                    |
+------------------------------------------+
| [PDF] Downloadable Documents             |
| PDF - 643.38 KB                          |
| Source: PEC                              |
|                              [Download]  |
+------------------------------------------+
```

---

## Summary

- **Single file change**: `VoterGuide.tsx`
- **No database changes**: Uses existing `page_sections` data
- **Integrates with admin workflow**: Documents added via System Page Section Manager will appear in the card
- **Optional**: Keep content_items query as fallback for backward compatibility
