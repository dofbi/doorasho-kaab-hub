
# Add Source Attribution for Uploaded Content

## Overview

This plan adds a "Source" field that allows admins to attribute uploaded content to its original source (e.g., "National Electoral Commission", "Ministry of Interior", "UN Somalia"). This applies to:

1. **Downloadable Documents Section** - Each document can have a source
2. **Content Items** (news, resources, courses, voter guides) - Source for articles and resources

---

## What is "Source"?

A source field allows admins to credit where content came from:
- **Source Name**: The organization or entity (e.g., "Electoral Commission")
- **Source URL**: Optional link to the original source

**Examples:**
- Document: "Voter Registration Form" - Source: "National Electoral Commission"
- News Article: "Election Date Announced" - Source: "Ministry of Interior"
- Resource: "Electoral Laws PDF" - Source: "Parliament of Somalia"

---

## Changes Overview

| Component | Change |
|-----------|--------|
| Documents Section | Add source name and URL fields per document |
| Documents Editor | Add source input fields with localization |
| Content Form | Add source name and URL fields for all content types |

---

## Part 1: Documents Section Source

### DocumentsEditor.tsx Updates

Add new fields to the Document interface:
```typescript
interface Document {
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  file_url: string;
  file_type?: string;
  file_size?: string;
  source?: string;           // NEW: Source name
  source_so?: string;        // NEW: Source name (Somali)
  source_url?: string;       // NEW: Link to original source
}
```

Add input fields in the editor:
- Source Name (with English/Somali tabs)
- Source URL (external link)

Add section-level toggle:
- "Show Source" switch to control visibility

### DocumentsSection.tsx Updates

Display source attribution below each document:
- Shows source name as a subtle text line
- If source_url exists, makes it a clickable link
- Respects language context for localization

**Visual Example (List Layout):**
```text
+------------------------------------------+
| [PDF] Voter Registration Form            |
| Official form for voter registration     |
| 2.5 MB · Source: Electoral Commission ←  |
|                              [Download]  |
+------------------------------------------+
```

---

## Part 2: Content Items Source

### ContentForm.tsx Updates

Add source fields to the form schema:
```typescript
const baseSchema = z.object({
  // ... existing fields
  source: z.string().max(200).optional(),      // NEW
  source_url: z.string().url().optional(),     // NEW
});
```

Add UI inputs in the form:
- Source Name input field
- Source URL input field

Store in metadata JSONB column (existing pattern).

### Display on Frontend

Update content display components to show source attribution where applicable.

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/admin/section-editors/DocumentsEditor.tsx` | Add source fields + show source toggle |
| `src/components/sections/DocumentsSection.tsx` | Display source attribution |
| `src/pages/admin/ContentForm.tsx` | Add source name and URL fields |
| `src/pages/admin/PageBuilder.tsx` | Pass showSource prop to editor |
| `src/components/admin/settings/SystemPageSectionManager.tsx` | Pass showSource prop to editor |

---

## Implementation Details

### DocumentsEditor Changes

1. **Add to Document interface:**
   - `source?: string` - Source organization name
   - `source_so?: string` - Somali translation
   - `source_url?: string` - External link

2. **Add to props:**
   - `showSource: boolean`
   - `onShowSourceChange: (show: boolean) => void`

3. **Add to UI:**
   - Toggle switch "Show Source Attribution"
   - Source inputs inside each document card (English/Somali tabs)
   - Source URL input below source name

### DocumentsSection Changes

1. **Read from settings:**
   - `show_source` boolean flag
   - Per-document `source`, `source_so`, `source_url`

2. **Display logic:**
   - If `show_source` is true and document has source:
     - Show "Source: {source_name}" text
     - If `source_url` exists, wrap in anchor tag

### ContentForm Changes

1. **Add to form schema:**
   ```typescript
   source: z.string().max(200).optional(),
   source_url: z.string().optional(),
   ```

2. **Add to metadata storage** (same pattern as other fields)

3. **Add UI section:**
   - "Source Attribution" card with:
     - Source Name input
     - Source URL input (with link icon)

---

## Localization

| Field | English | Somali |
|-------|---------|--------|
| Source | Source | Isha |
| Source URL | Source URL | URL-ka Isha |
| Show Source | Show Source | Muuji Isha |

---

## No Database Changes Required

All source data is stored in existing JSONB columns:
- Documents: `page_sections.settings.documents[].source`
- Content Items: `content_items.metadata.source`

---

## Summary

This implementation adds:
- **Source name field** (with localization) for documents and content items
- **Source URL field** for linking to original sources
- **Toggle to show/hide** source attribution on documents section
- **Consistent pattern** following existing field structures
- **No database migrations** - uses existing JSONB storage
