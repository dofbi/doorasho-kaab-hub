

## Fix: Rich Text Editor Cannot Create Lists, Quotes, etc.

### Root Cause

There is a feedback loop in `src/components/admin/RichTextEditor.tsx`:

1. User clicks "Bullet List" button -- editor toggles the list
2. `onUpdate` fires, calling `onChange(editor.getHTML())` which updates the parent's `content` state
3. The `useEffect` on lines 81-85 detects `content !== editor.getHTML()` (because the HTML may serialize slightly differently mid-update) and calls `editor.commands.setContent(content)`, which **resets the editor** and destroys the list/quote formatting

### Fix

**File: `src/components/admin/RichTextEditor.tsx`**

- Remove the problematic `useEffect` that syncs external content changes on every render
- Replace it with a more targeted approach: only sync content when the editor is first created or when content changes **and the editor is not focused** (i.e., the change came from outside, not from user typing)
- This prevents the feedback loop while still allowing programmatic content updates (e.g., loading saved content)

The updated `useEffect` will check `editor.isFocused` before overwriting content:

```typescript
useEffect(() => {
  if (editor && !editor.isFocused && content !== editor.getHTML()) {
    editor.commands.setContent(content);
  }
}, [content, editor]);
```

### What This Fixes
- Bullet lists, ordered lists, blockquotes, headings, and all other block-level formatting will work correctly
- External content updates (e.g., loading saved data) still sync properly
- No visual or UX changes -- the editor looks and behaves the same, but formatting now works

