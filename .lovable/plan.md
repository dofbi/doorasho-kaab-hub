

## Fix: Rich Text Editor Formatting (Lists, Blockquotes, etc.)

### Problem
Formatting buttons (bullet list, numbered list, blockquote) still don't work despite the ref-based synchronization fix already in place.

### Root Cause
Two issues are likely at play:

1. **Focus stealing by toolbar buttons**: When you click a toolbar button, the browser's default `mousedown` behavior moves focus from the editor to the button. This causes `onBlur` to fire and can interfere with the editor's transaction handling. The standard TipTap solution is to call `e.preventDefault()` on `mousedown` for toolbar buttons, which prevents focus from leaving the editor in the first place.

2. **ToolbarButton re-created every render**: The `ToolbarButton` component is defined inside the render body of `RichTextEditor`. This means React creates a new component type on every render, causing unnecessary unmount/remount of every toolbar button. While not the primary cause, this adds instability.

### Solution

**File: `src/components/admin/RichTextEditor.tsx`**

1. Add `onMouseDown={(e) => e.preventDefault()}` to the `ToolbarButton` component so clicking toolbar buttons never steals focus from the editor -- this is the standard TipTap toolbar pattern
2. Move the `ToolbarButton` component definition outside of the `RichTextEditor` function so it isn't recreated on every render

### Technical Details

**ToolbarButton change:**
```typescript
// Move OUTSIDE the RichTextEditor component
const ToolbarButton = ({
  onClick,
  isActive = false,
  disabled = false,
  children,
  title,
}: {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title: string;
}) => (
  <Button
    type="button"
    variant="ghost"
    size="sm"
    onClick={onClick}
    onMouseDown={(e) => e.preventDefault()}  // Prevent focus stealing
    disabled={disabled}
    title={title}
    className={cn(
      "h-8 w-8 p-0",
      isActive && "bg-muted text-foreground"
    )}
  >
    {children}
  </Button>
);
```

The `onMouseDown={(e) => e.preventDefault()}` is the key fix -- it stops the browser from moving focus away from the editor when a toolbar button is clicked, which prevents any chain of events that could reset the editor content.
