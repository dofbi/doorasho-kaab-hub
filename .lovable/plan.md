
# Enhancing Pages with Edit & Duplicate Features

## Overview

This plan adds the ability to edit existing page metadata directly from the Pages list and duplicate pages (including all their sections) with a single click.

---

## Current State

The Pages admin panel currently supports:
- Creating new pages via a dialog
- Deleting pages with confirmation
- Publishing/unpublishing pages
- Navigating to the PageBuilder to edit sections
- Viewing published pages externally

**Missing features:**
- Quick edit of page metadata (title, slug, descriptions) without navigating away
- Duplicate page functionality
- More comprehensive action menu

---

## Proposed Enhancements

### 1. Edit Page Dialog

Add an "Edit Page" dialog similar to the Create dialog that allows quick editing of:
- Title (English & Somali)
- URL Slug
- Description (English & Somali)
- Meta title & Meta description

This provides a fast way to update page metadata without leaving the list view.

### 2. Duplicate Page Feature

Add a "Duplicate" button that:
- Creates a copy of the page with "(Copy)" appended to the title
- Generates a new unique slug (e.g., "original-slug-copy")
- Copies all sections from the original page to the new page
- Sets the new page as a draft (unpublished)
- Navigates to the new page's builder after duplication

### 3. Enhanced Actions Menu

Replace individual action buttons with a dropdown menu containing:
- **Edit Content** - Navigate to PageBuilder (existing functionality)
- **Edit Settings** - Open edit metadata dialog (new)
- **Duplicate** - Create a copy of the page (new)
- **View Page** - Open in new tab (if published)
- **Publish/Unpublish** - Toggle publication status
- **Delete** - With confirmation dialog

---

## Technical Implementation

### New Hook: useDuplicatePage

Create a new mutation hook in `usePages.ts` that:
1. Fetches the original page data
2. Fetches all sections for the original page
3. Creates a new page with modified title/slug
4. Creates copies of all sections linked to the new page
5. Returns the new page ID for navigation

### Files to Modify

| File | Changes |
|------|---------|
| `src/hooks/usePages.ts` | Add `useDuplicatePage` hook |
| `src/pages/admin/Pages.tsx` | Add EditPageDialog, duplicate button, dropdown menu |

---

## Component Details

### EditPageDialog Component

A dialog component that:
- Pre-fills form with existing page data
- Validates slug uniqueness (except for current page)
- Calls `useUpdatePage` mutation on submit
- Shows loading state during save

### Dropdown Actions Menu

```text
+---------------------------+
| Edit Content          ->  |
| Edit Settings         ✏️  |
| Duplicate             📋  |
+---------------------------+
| View Page             🔗  | (if published)
| Unpublish/Publish     👁️  |
+---------------------------+
| Delete                🗑️  |
+---------------------------+
```

Using Radix DropdownMenu for consistent styling.

### Duplicate Page Flow

1. User clicks "Duplicate" from dropdown
2. Show loading toast: "Duplicating page..."
3. Create new page with title: "{Original Title} (Copy)"
4. Create new slug: "{original-slug}-copy" (with number if exists)
5. Copy all sections maintaining sort order
6. Show success toast with link to new page
7. Optionally navigate to the new page builder

---

## UI Improvements

### Page Cards

Each page card will show:
- Title with badge (Published/Draft)
- URL slug
- Description (truncated)
- Last updated timestamp
- **Dropdown menu** button (replaces current action buttons)

This declutters the UI while providing more functionality.

### Mobile Responsiveness

- Dropdown menu works well on mobile
- Dialog forms are scrollable on small screens
- Touch-friendly tap targets

---

## Implementation Order

1. Add `useDuplicatePage` hook to `usePages.ts`
2. Create `EditPageDialog` component in `Pages.tsx`
3. Implement `DropdownMenu` for page actions
4. Connect duplicate functionality with navigation
5. Test all flows and edge cases

---

## Summary

| Feature | Description |
|---------|-------------|
| Edit Settings | Quick metadata editing without leaving list |
| Duplicate | One-click page cloning with all sections |
| Dropdown Menu | Cleaner UI with all actions organized |
| Smart Slug | Auto-generates unique slugs for copies |
