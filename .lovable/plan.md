

# Dedicated Documents Tab for Voter Guide Settings

## Overview

Create a prominent, dedicated "Downloadable Documents" tab directly within the Voter Guide settings editor. This will make document management more visible and intuitive compared to the current approach where admins must scroll down to "Additional Sections" and manually add a "Downloadable Documents" section.

---

## Current Flow (Confusing)

```text
Admin Settings > System Pages > Voter Guide
    |
    +-- Hero Section Editor
    +-- [Save Button]
    +-- Additional Sections (generic card at bottom)
            |
            +-- [Select "Downloadable Documents" from dropdown]
            +-- [Then expand and edit documents]
```

**Problems:**
- Documents are buried under "Additional Sections"
- Requires knowing to look for this option
- Not immediately obvious that this is how to manage Voter Guide documents

---

## Proposed Flow (Intuitive)

```text
Admin Settings > System Pages > Voter Guide
    |
    +-- [Tabs: General | Documents | Checklist | Additional Sections]
            |
            +-- General Tab:
            |       - Hero Section Editor
            |       - [Save Button]
            |
            +-- Documents Tab:
            |       - Full DocumentsEditor UI (same as current)
            |       - Direct file upload support
            |       - Localized titles/descriptions
            |       - Source attribution
            |
            +-- Checklist Tab:
            |       - Full ChecklistEditor UI (same as current)
            |       - Add/remove checklist items
            |       - Required item flagging
            |
            +-- Additional Sections Tab:
                    - For other section types (testimonials, FAQs, etc.)
```

**Benefits:**
- Documents tab is immediately visible and accessible
- Checklist also gets its own prominent tab
- Clear separation of primary content from optional sections
- Same editor functionality, better organization

---

## Implementation Details

### 1. Modify VoterGuidePageEditor Component

**File:** `src/components/admin/settings/SystemPagesEditor.tsx`

Update `VoterGuidePageEditor` to use a tabbed interface:

| Tab | Content |
|-----|---------|
| General | Hero editor + Save button |
| Documents | Dedicated DocumentsEditor with data from/to page_sections |
| Checklist | Dedicated ChecklistEditor with data from/to page_sections |
| More Sections | Filtered SystemPageSectionManager (excluding documents/checklist) |

### 2. Create Helper Hooks for Direct Section Access

Create functions within the component to:
- Find or create the documents section automatically
- Find or create the checklist section automatically
- Update these sections directly when the editor changes

### 3. Filter SystemPageSectionManager

Modify the "Additional Sections" display to exclude documents and checklist types since they now have dedicated tabs.

---

## Technical Implementation

### VoterGuidePageEditor Changes

```tsx
function VoterGuidePageEditor() {
  // Existing settings state...
  
  // Add tabs for organized content
  return (
    <Tabs defaultValue="general" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="documents">
          <FileDown className="h-4 w-4 mr-2" />
          Documents
        </TabsTrigger>
        <TabsTrigger value="checklist">
          <CheckSquare className="h-4 w-4 mr-2" />
          Checklist
        </TabsTrigger>
        <TabsTrigger value="sections">More Sections</TabsTrigger>
      </TabsList>
      
      <TabsContent value="general">
        {/* Hero editor + Save button */}
      </TabsContent>
      
      <TabsContent value="documents">
        {/* Dedicated DocumentsEditor */}
      </TabsContent>
      
      <TabsContent value="checklist">
        {/* Dedicated ChecklistEditor */}
      </TabsContent>
      
      <TabsContent value="sections">
        {/* SystemPageSectionManager with filtered types */}
      </TabsContent>
    </Tabs>
  );
}
```

### New VoterGuideDocumentsManager Component

A wrapper component that:
1. Fetches the existing documents section (or creates one on first edit)
2. Renders the DocumentsEditor with the section's data
3. Auto-saves changes to the page_sections table

### New VoterGuideChecklistManager Component

Same pattern for checklist items.

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/admin/settings/SystemPagesEditor.tsx` | Restructure VoterGuidePageEditor with tabs |
| `src/components/admin/settings/VoterGuideDocumentsManager.tsx` | **New file** - Dedicated documents management |
| `src/components/admin/settings/VoterGuideChecklistManager.tsx` | **New file** - Dedicated checklist management |

---

## User Experience Improvement

| Before | After |
|--------|-------|
| Scroll to find "Additional Sections" | Click "Documents" tab immediately visible |
| Select section type from dropdown | Documents editor ready to use |
| Wait for section to be created | Auto-creates section on first document add |
| Separate save for each section | Changes save automatically |

---

## Data Flow

```text
                    page_sections table
                           |
                           v
    +---------------------------------------------+
    |  id: uuid                                   |
    |  page_id: __system_voter_guide page id      |
    |  section_type: 'documents'                  |
    |  settings: { documents: [...] }             |
    +---------------------------------------------+
                           |
                           v
              VoterGuideDocumentsManager
              (reads/writes settings.documents)
                           |
                           v
                    DocumentsEditor
              (same UI as Additional Sections)
                           |
                           v
                   VoterGuide.tsx
              (displays in Documents card)
```

---

## Testing Checklist

After implementation:
1. Navigate to Admin > Settings > Site Settings > System Pages > Voter Guide
2. Verify the new tabbed interface appears
3. Click "Documents" tab and add a document with file upload
4. Verify the document appears on the public /voter-guide page
5. Click "Checklist" tab and add checklist items
6. Verify items appear in the checklist card on /voter-guide
7. Click "More Sections" and verify documents/checklist are not in the dropdown

