

## Fix: Rich Text Editor Formatting (Lists, Blockquotes, etc.)

### Problem

When you click the bullet list, numbered list, or blockquote buttons in the editor, the formatting is immediately stripped away. The editor appears to "eat" the formatting as soon as it's applied.

### Root Cause

The current fix (checking `!editor.isFocused`) is insufficient. When you click a toolbar button:

1. The editor loses focus momentarily (the button receives focus)
2. The toolbar handler calls `editor.chain().focus().toggleBulletList().run()` which re-focuses the editor and applies formatting
3. `onUpdate` fires, calling `onChange(newHTML)` which updates the parent form state
4. React re-renders with the new `content` prop
5. The `useEffect` sees `content !== editor.getHTML()` -- and since the editor briefly lost focus during the button click, `!editor.isFocused` can be true at the wrong moment, causing `setContent()` to reset the editor

### Solution

Replace the fragile focus-based check with a ref-based approach that tracks what content we last emitted via `onChange`. This way, the `useEffect` only resets editor content when the parent sends truly external changes (e.g., loading saved data), not when it echoes back what the editor itself just produced.

### Technical Details

**File: `src/components/admin/RichTextEditor.tsx`**

1. Add a `useRef` to track the last HTML string sent via `onChange`
2. In the `onUpdate` callback, store `editor.getHTML()` in the ref before calling `onChange`
3. In the `useEffect`, only call `setContent()` when `content` differs from both the ref value AND the current editor HTML -- this means the change came from outside, not from the editor itself

```typescript
// Add ref to track last emitted content
const lastEmittedHtml = useRef(content);

// In useEditor config:
onUpdate: ({ editor }) => {
  const html = editor.getHTML();
  lastEmittedHtml.current = html;
  onChange(html);
},

// Replace the useEffect:
useEffect(() => {
  if (editor && content !== lastEmittedHtml.current) {
    lastEmittedHtml.current = content;
    editor.commands.setContent(content);
  }
}, [content, editor]);
```

This completely eliminates the feedback loop regardless of focus state, while still allowing external content updates (loading saved articles, reverting to a version) to work correctly.

