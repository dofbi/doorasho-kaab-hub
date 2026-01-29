
# Add Updated Date Field to Resources

## Overview

Add an "Updated Date" field to the Resource document form in the admin content editor, and display it on both the Resources list page and the Resource detail page.

---

## Current Architecture

Resources are stored in the `content_items` table with type-specific data in the `metadata` JSONB column:

```text
content_items
├── id, title, excerpt, body, ...
└── metadata: {
      file_url, file_size, file_type,
      source, source_url
      // ❌ updated_date is missing
    }
```

---

## Changes Required

### 1. Update ContentForm Schema and Fields

**File:** `src/pages/admin/ContentForm.tsx`

Add `updated_date` to:
- The `resourceSchema` validation
- The `FormValues` type
- The form default values
- The metadata object when saving
- The form population when editing
- The revert-to-version handler

Add a date picker UI in the "Document Upload" card section:

```tsx
<div className="space-y-2">
  <Label>Document Updated Date</Label>
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">
        <CalendarIcon className="mr-2 h-4 w-4" />
        {field.value ? format(new Date(field.value), "PPP") : "Select date"}
      </Button>
    </PopoverTrigger>
    <PopoverContent>
      <Calendar
        mode="single"
        selected={field.value ? new Date(field.value) : undefined}
        onSelect={(date) => field.onChange(date?.toISOString())}
        className="p-3 pointer-events-auto"
      />
    </PopoverContent>
  </Popover>
</div>
```

### 2. Display on Resources List Page

**File:** `src/pages/Resources.tsx`

Extract `updated_date` from metadata and display it in each resource card:

```tsx
// In getMetadata function
updated_date: metadata?.updated_date as string | undefined,

// In card display, after source attribution
{meta.updated_date && (
  <p className="text-xs text-muted-foreground mt-1">
    {language === 'so' ? 'La cusbooneysiiyey' : 'Updated'}: 
    {format(new Date(meta.updated_date), 'PP')}
  </p>
)}
```

### 3. Display on Resource Detail Page

**File:** `src/pages/ResourceDetail.tsx`

Extract `updated_date` from metadata and display in the meta section:

```tsx
// In getMetadata function
updated_date: (metadata?.updated_date as string) || null,

// In the meta display area, after source attribution
{meta.updated_date && (
  <p className="text-sm text-muted-foreground mt-4">
    {language === 'so' ? 'La cusbooneysiiyey' : 'Last Updated'}: 
    {format(new Date(meta.updated_date), 'MMMM d, yyyy')}
  </p>
)}
```

---

## Visual Layout

### Admin Form (ContentForm.tsx)

```text
Document Upload Card
├── Upload File (PDF, DOCX)
│   └── [File preview or upload area]
└── Document Updated Date  ← NEW
    └── [Date Picker Button]
```

### Resources List Card

```text
Resource Card
├── [Icon] Resource Title
├── PDF • 2.5 MB • January 2025
├── Source: PEC (badge)
└── Updated: Jan 15, 2025  ← NEW
```

### Resource Detail Page

```text
Resource Detail
├── Category Badge  |  PDF  |  2.5 MB  |  📅 January 15, 2025
├── Title
├── Excerpt
├── [Download Button] [Open in New Tab]
├── Content/Body
├── Source: PEC (badge)
└── Last Updated: January 15, 2025  ← NEW
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/admin/ContentForm.tsx` | Add updated_date to schema, form fields, metadata, and UI |
| `src/pages/Resources.tsx` | Add format import, extract updated_date in getMetadata, display in cards |
| `src/pages/ResourceDetail.tsx` | Extract updated_date in getMetadata, display after source attribution |

---

## Implementation Steps

1. **ContentForm.tsx**
   - Import `Calendar`, `CalendarIcon`, `format` from date-fns
   - Add `updated_date: z.string().optional()` to resourceSchema
   - Add `updated_date?: string` to FormValues type
   - Add `updated_date: ""` to form defaultValues
   - Extract `updated_date` in useEffect when populating form
   - Add `updated_date: values.updated_date` to resource metadata in saveMutation
   - Add `updated_date` handling in handleRevertToVersion
   - Add date picker UI in the resource Document Upload card

2. **Resources.tsx**
   - Import `format` from date-fns
   - Add `updated_date` to getMetadata return object
   - Display localized date in resource cards

3. **ResourceDetail.tsx**
   - Add `updated_date` to getMetadata return object
   - Display localized date in the detail view

---

## Localization

| English | Somali |
|---------|--------|
| Updated | La cusbooneysiiyey |
| Last Updated | Wakhtigii La Cusbooneysiiyey |

---

## Testing Checklist

After implementation:
1. Navigate to Admin > Content > Resources > Edit or Create new
2. Upload a document and set an "Updated Date" using the date picker
3. Save the resource
4. Check the Resources list page - verify the updated date appears on the card
5. Click into the Resource detail page - verify the date appears in the meta section
6. Test language switching to verify Somali translation works
