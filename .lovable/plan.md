
# Display Checklist Items from Page Builder Sections in Voter Guide Card

## Problem

The "Election Day Checklist" card on the Voter Guide page shows "No checklist items available" even though an admin has added checklist items via the System Page Section Manager.

**Root Cause**: The card is querying the `content_items` table (which has no voter_guide checklist items), but the actual checklist is stored in the `page_sections` table as a "checklist" section type.

**Current Data**:
- `content_items` with `content_type = 'voter_guide'` and `category = 'Checklist'`: **0 records**
- `page_sections` with `section_type = 'checklist'` for voter-guide: **1 record** containing 3 checklist items:
  - "Valid ID Required"
  - "Know Your Polling Station"
  - "Voting Hours"

---

## Solution

Modify `VoterGuide.tsx` to extract checklist items from the system page sections instead of querying `content_items`.

---

## Implementation

### Changes to VoterGuide.tsx

**1. Extract checklist items from page sections:**

Similar to how we fixed documents, we'll extract checklist data from `additionalSections`:

```typescript
// Extract checklist items from page sections
const sectionChecklist = additionalSections
  .filter(section => section.section_type === 'checklist')
  .flatMap(section => {
    const settings = section.settings as Record<string, any>;
    return (settings?.items || []).map((item: any, index: number) => ({
      id: `${section.id}-${index}`,
      text: item.text || '',
      text_so: item.text_so,
      description: item.description,
      description_so: item.description_so,
      is_required: item.is_required,
    }));
  });
```

**2. Update the checklist card to use section data:**

- Replace `checklistItems` (from query) with `sectionChecklist`
- Update `checkedItems` state to use index-based keys (matching the extracted IDs)
- Update progress calculation to use `sectionChecklist.length`
- Display localized text using `getText()` helper

**3. Remove the old content_items query for checklist:**

Delete the `useQuery` for `voter-guide-checklist` since it's no longer needed.

**4. Filter out checklist sections from SectionRenderer:**

Update the filter to exclude both `documents` and `checklist` section types:

```typescript
{additionalSections
  .filter(section => 
    section.section_type !== 'documents' && 
    section.section_type !== 'checklist'
  )
  .map(section => (
    <SectionRenderer key={section.id} section={section} />
  ))}
```

---

## Updated Checklist Card Display

The card will show:
- Localized checklist item text
- Optional description below each item
- Checkbox with check/uncheck interaction
- Progress bar with completion count
- Required/important indicator (amber warning icon)

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/VoterGuide.tsx` | Extract checklist from page sections, update card display, remove old query, filter SectionRenderer |

---

## Visual Result

```text
+------------------------------------------+
| Election Day Checklist     2 of 3 completed |
| [============================--------]    |
+------------------------------------------+
| [✓] Valid ID Required                     |
| [✓] Know Your Polling Station            |
|     Find your designated polling station |
|     using our interactive map...         |
| [ ] Voting Hours                          |
+------------------------------------------+
```

---

## Summary

- **Single file change**: `VoterGuide.tsx`
- **No database changes**: Uses existing `page_sections` data
- **Integrates with admin workflow**: Checklist items added via System Page Section Manager will appear in the card
- **Consistent pattern**: Same approach as the documents fix
