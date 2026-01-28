
# Add Downloadable Documents and Checklist Sections for Voter Guide

## Overview

This plan adds two new section types to the Page Builder system specifically useful for the Voter Guide (and any other page):

1. **Downloadable Documents Section** - A section where admins can list downloadable files (PDFs, forms, guides)
2. **Checklist Section** - An interactive checklist with items voters can mentally check off (voter requirements, what to bring, etc.)

Both sections will be available in the Page Builder and the System Page Section Manager, following the established patterns.

---

## New Section Types

| Section Type | Description | Use Case |
|--------------|-------------|----------|
| `documents` | Grid/list of downloadable files with icons, titles, descriptions | Voter registration forms, election laws, candidate info sheets |
| `checklist` | Interactive checklist with checkable items | Voter requirements, what to bring on election day |

---

## Technical Architecture

### Data Flow

```text
Admin: System Pages Editor / Page Builder
                    |
                    v
        page_sections table (settings JSONB)
                    |
                    v
     SectionRenderer -> DocumentsSection / ChecklistSection
```

### Settings Schema

**DocumentsSection Settings:**
```typescript
interface Document {
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  file_url: string;           // URL to the file (from storage or external)
  file_type?: string;         // pdf, doc, xlsx, etc.
  file_size?: string;         // e.g., "2.5 MB"
  icon?: string;              // Lucide icon name
}

interface DocumentsSectionSettings {
  documents: Document[];
  layout: 'grid' | 'list' | 'cards';
  columns: 2 | 3 | 4;
  show_description: boolean;
  show_file_size: boolean;
  show_download_count: boolean;  // Future enhancement
}
```

**ChecklistSection Settings:**
```typescript
interface ChecklistItem {
  text: string;
  text_so?: string;
  description?: string;
  description_so?: string;
  icon?: string;
  is_required?: boolean;      // Marks important items
}

interface ChecklistSectionSettings {
  items: ChecklistItem[];
  style: 'checkbox' | 'numbered' | 'bullets';
  columns: 1 | 2;
  show_progress: boolean;     // Show completion progress bar
  allow_interaction: boolean; // Users can check items (local state)
}
```

---

## Files to Create

### Section Components

| File | Purpose |
|------|---------|
| `src/components/sections/DocumentsSection.tsx` | Renders downloadable document cards/list |
| `src/components/sections/ChecklistSection.tsx` | Renders interactive checklist |

### Section Editors

| File | Purpose |
|------|---------|
| `src/components/admin/section-editors/DocumentsEditor.tsx` | Admin UI for managing documents |
| `src/components/admin/section-editors/ChecklistEditor.tsx` | Admin UI for managing checklist items |

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/sections/index.ts` | Export new sections |
| `src/components/sections/SectionRenderer.tsx` | Add rendering cases for `documents` and `checklist` |
| `src/components/admin/section-editors/index.ts` | Export new editors |
| `src/pages/admin/PageBuilder.tsx` | Add section types and editor cases |
| `src/components/admin/settings/SystemPageSectionManager.tsx` | Add section types and editor cases |

---

## Component Details

### 1. DocumentsSection.tsx

**Features:**
- Displays documents in grid, list, or card layout
- File type icon (PDF, Word, Excel, etc.) using Lucide icons
- Download button with external link support
- Optional file size display
- Full English/Somali translation support
- Responsive design

**Display:**
```text
+------------------------------------------+
|  Downloadable Documents                   |
|  Download important election resources    |
+------------------------------------------+
|  +----------+  +----------+  +----------+ |
|  | [PDF]    |  | [DOC]    |  | [PDF]    | |
|  | Voter    |  | Election |  | Polling  | |
|  | Guide    |  | Calendar |  | Stations | |
|  | 2.5 MB   |  | 1.2 MB   |  | 800 KB   | |
|  | Download |  | Download |  | Download | |
|  +----------+  +----------+  +----------+ |
+------------------------------------------+
```

**Icon Mapping:**
- PDF -> `FileText` (red)
- DOC/DOCX -> `FileText` (blue)  
- XLS/XLSX -> `FileSpreadsheet` (green)
- PPT/PPTX -> `Presentation` (orange)
- Image files -> `Image`
- Generic -> `File`

### 2. ChecklistSection.tsx

**Features:**
- Interactive checkboxes (local state, not persisted)
- Optional progress bar showing completion
- Numbered, bullet, or checkbox styles
- Required items highlighted
- 1 or 2 column layout
- Full localization support

**Display:**
```text
+------------------------------------------+
|  Election Day Checklist                   |
|  Make sure you have everything ready      |
+------------------------------------------+
|  [=========>        ] 3/7 completed       |
+------------------------------------------+
|  [x] Valid national ID or passport        |
|  [x] Know your polling station location   |
|  [x] Registered to vote                   |
|  [ ] Arrive before closing time (8 PM)    |
|  [ ] Check candidate list                 |
|  [ ] Bring a pen (optional)               |
|  [!] Vote in secret - don't show ballot   |
+------------------------------------------+
```

---

## Editor Details

### DocumentsEditor.tsx

**Admin Controls:**
- Add/remove/reorder documents
- English/Somali tabs for title and description
- File URL input (can be external URL or Supabase storage URL)
- File type dropdown (auto-detected from URL extension)
- File size input (manual entry)
- Icon picker
- Layout selector (grid/list/cards)
- Column count selector (2-4)
- Toggle switches for descriptions and file size display

### ChecklistEditor.tsx

**Admin Controls:**
- Add/remove/reorder checklist items
- English/Somali tabs for text and description
- "Required" checkbox for important items
- Icon picker for each item
- Style selector (checkbox/numbered/bullets)
- Column selector (1-2)
- Toggle for progress bar display
- Toggle for user interaction (allow checking)

---

## PageBuilder.tsx Updates

Add to `SECTION_TYPES` array:

```typescript
{ value: "documents", label: "Downloadable Documents", icon: <FileDown className="h-4 w-4" /> },
{ value: "checklist", label: "Checklist", icon: <CheckSquare className="h-4 w-4" /> },
```

Add editor cases in `renderSettingsEditor()`:

```typescript
case "documents":
  return (
    <DocumentsEditor
      documents={(settings.documents as Document[]) || []}
      onChange={(documents) => updateSettings("documents", documents)}
      layout={(settings.layout as 'grid' | 'list' | 'cards') || 'grid'}
      onLayoutChange={(layout) => updateSettings("layout", layout)}
      columns={(settings.columns as number) || 3}
      onColumnsChange={(columns) => updateSettings("columns", columns)}
      showDescription={(settings.show_description as boolean) !== false}
      onShowDescriptionChange={(show) => updateSettings("show_description", show)}
      showFileSize={(settings.show_file_size as boolean) !== false}
      onShowFileSizeChange={(show) => updateSettings("show_file_size", show)}
    />
  );

case "checklist":
  return (
    <ChecklistEditor
      items={(settings.items as ChecklistItem[]) || []}
      onChange={(items) => updateSettings("items", items)}
      style={(settings.style as 'checkbox' | 'numbered' | 'bullets') || 'checkbox'}
      onStyleChange={(style) => updateSettings("style", style)}
      columns={(settings.columns as number) || 1}
      onColumnsChange={(columns) => updateSettings("columns", columns)}
      showProgress={(settings.show_progress as boolean) || false}
      onShowProgressChange={(show) => updateSettings("show_progress", show)}
      allowInteraction={(settings.allow_interaction as boolean) !== false}
      onAllowInteractionChange={(allow) => updateSettings("allow_interaction", allow)}
    />
  );
```

---

## SectionRenderer.tsx Updates

Add rendering cases:

```typescript
case 'documents':
  return <DocumentsSection title={title} content={content} settings={settings} />;
case 'checklist':
  return <ChecklistSection title={title} content={content} settings={settings} />;
```

---

## SystemPageSectionManager.tsx Updates

Add to `SECTION_TYPES` array:

```typescript
{ value: "documents", label: "Downloadable Documents", icon: FileDown },
{ value: "checklist", label: "Checklist", icon: CheckSquare },
```

Add editor cases following the same pattern as existing sections.

---

## Voter Guide Use Cases

### Downloadable Documents
- Voter registration form
- Sample ballot
- Candidate information sheet
- Election calendar
- Electoral laws summary
- Polling station list by region

### Checklist Items
- **Before Election Day:**
  - Valid ID or passport
  - Know your polling station
  - Check your registration status
  - Review candidates

- **On Election Day:**
  - Arrive before 8 PM
  - Bring valid ID
  - Vote in secret
  - Don't show your ballot
  - Report any issues

---

## Storage Consideration

Documents can be:
1. **External URLs** - Links to existing documents hosted elsewhere
2. **Supabase Storage** - Files uploaded to the `content-files` bucket (already public)

The editor will accept any URL, giving admins flexibility to link to existing resources or upload new files.

---

## Localization

Both sections follow the established pattern:
- `title` / `title_so` for section headers
- Individual items have `_so` variants for all text fields
- Rendering uses `useLanguage()` context
- Editors use English/Somali tabs

---

## Database

No schema changes required. All settings stored in existing `settings` JSONB column of `page_sections` table.

---

## Summary

This implementation adds:
- **2 new section types** (Documents and Checklist)
- **4 new component files** (2 sections + 2 editors)
- **Updates to 5 existing files** for integration
- **Full localization support**
- **Reuses existing UI patterns** for consistency
- **No database changes required**

These sections are perfect for the Voter Guide and can be used on any page to provide downloadable resources and interactive checklists to help citizens prepare for elections.
