
# Add Source Attribution for Uploaded Content ✅

## Status: COMPLETED

This plan has been implemented. Source attribution is now available for:
1. **Downloadable Documents Section** - Each document can have a source with localization
2. **Content Items** (news, resources, courses, voter guides) - Source for all content types

---

## Implementation Summary

### Documents Section
- Added `source`, `source_so`, and `source_url` fields to Document interface
- Added "Show Source" toggle to DocumentsEditor
- DocumentsSection renders source with optional link below each document
- Full English/Somali localization support

### Content Items
- Added `source` and `source_url` fields to ContentForm schema
- Added Source Attribution card with name and URL inputs
- Source data stored in metadata JSONB column
- Available for all content types (news, resources, courses, voter guides)

### Files Modified
- `src/components/admin/section-editors/DocumentsEditor.tsx`
- `src/components/sections/DocumentsSection.tsx`
- `src/pages/admin/ContentForm.tsx`
- `src/pages/admin/PageBuilder.tsx`
- `src/components/admin/settings/SystemPageSectionManager.tsx`

### No Database Changes Required
All source data stored in existing JSONB columns.
