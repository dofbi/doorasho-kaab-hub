

# Add Updated Date Field to Documents Form

## Overview

Add a date picker field to the DocumentsEditor component that allows admins to specify when a document was last updated. This date will be displayed on the public-facing Voter Guide page alongside the document information.

---

## Changes Required

### 1. Update Document Interface

**File:** `src/components/admin/section-editors/DocumentsEditor.tsx`

Add `updated_date` field to the Document interface:

```typescript
interface Document {
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  file_url: string;
  file_type?: string;
  file_size?: string;
  source?: string;
  source_so?: string;
  source_url?: string;
  updated_date?: string;  // ISO date string
}
```

### 2. Add Date Picker to Document Form

Add a date picker field in the DocumentsEditor, positioned near the file size field:

| Field | Type | Placement |
|-------|------|-----------|
| Updated Date | Date Picker (Popover + Calendar) | After File Size field |

### 3. Add Toggle for Display Control

Add a new toggle switch in the layout settings:

- **Show Updated Date** - Controls whether the date is displayed on the public page

### 4. Update DocumentsSection Display

**File:** `src/components/sections/DocumentsSection.tsx`

Update the Document interface and render logic to display the updated date with localization:
- English: "Updated: Jan 15, 2025"
- Somali: "La cusbooneysiiyey: Jan 15, 2025"

---

## Implementation Details

### DocumentsEditor Changes

Add date picker imports and UI:

```tsx
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// In the document form, after file size:
<div className="space-y-2">
  <Label>Updated Date</Label>
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline" className={cn(...)}>
        <CalendarIcon className="mr-2 h-4 w-4" />
        {doc.updated_date 
          ? format(new Date(doc.updated_date), "PPP") 
          : "Select date"}
      </Button>
    </PopoverTrigger>
    <PopoverContent className="w-auto p-0" align="start">
      <Calendar
        mode="single"
        selected={doc.updated_date ? new Date(doc.updated_date) : undefined}
        onSelect={(date) => updateDocument(index, { 
          updated_date: date?.toISOString() 
        })}
        className="p-3 pointer-events-auto"
      />
    </PopoverContent>
  </Popover>
</div>
```

### Props Extension

Add new prop to DocumentsEditorProps:

```typescript
showUpdatedDate: boolean;
onShowUpdatedDateChange: (show: boolean) => void;
```

### VoterGuideDocumentsManager Update

Update the manager to handle the new `show_updated_date` setting:

```typescript
const DEFAULT_SETTINGS: DocumentsSettings = {
  // ... existing fields
  show_updated_date: true,
};
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/admin/section-editors/DocumentsEditor.tsx` | Add updated_date to interface, add date picker UI, add showUpdatedDate toggle |
| `src/components/sections/DocumentsSection.tsx` | Update interface, add render logic for updated date |
| `src/components/admin/settings/VoterGuideDocumentsManager.tsx` | Add show_updated_date to settings |

---

## Visual Layout

```text
Document Form Card
├── Document 1
│   ├── [Tabs: English | Somali]
│   │   ├── Title
│   │   └── Description
│   ├── Source Attribution
│   │   ├── [Tabs: English | Somali]
│   │   │   └── Source Name
│   │   └── Source URL
│   ├── File Upload
│   ├── File URL | File Size
│   ├── Updated Date  ← NEW DATE PICKER
│   └── File Type
```

---

## Display Format

On the public Voter Guide page, the updated date will appear:

| Layout | Display Location |
|--------|------------------|
| Grid/Cards | Below file size, above download button |
| List | In the metadata area with file size and source |

Format: "Updated: Jan 15, 2025" (localized)

