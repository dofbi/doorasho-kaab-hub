
# Fix RichTextEditor List Styling and Convert Region to Text Input

## Overview

Two issues to fix:
1. **Bullet/Numbered List not displaying properly** - The TipTap editor's list toolbar buttons work but the lists don't show bullet points or numbers due to missing CSS
2. **Region field as text input** - Convert the Region dropdown (for News content type) to a simple text input field

---

## Issue Analysis

### 1. List Styling Problem

The TipTap styles in `src/index.css` are missing `list-style-type` properties. Tailwind's Preflight CSS resets remove default browser list styling, so we need to explicitly add them back.

**Current CSS (lines 247-249):**
```css
.tiptap {
  ul, ol {
    padding: 0 1rem;
    /* Missing list-style-type */
  }
}
```

### 2. Region Field Dropdown

Currently in `src/pages/admin/ContentForm.tsx` (lines 875-898), the Region field uses a `Select` dropdown with predefined options:
```tsx
const regions = ["National", "Mogadishu", "Hargeisa", ...];
// ...
<Select onValueChange={field.onChange} value={field.value}>
  <SelectTrigger>
    <SelectValue placeholder="Select region" />
  </SelectTrigger>
  <SelectContent>
    {regions.map((r) => (
      <SelectItem key={r} value={r}>{r}</SelectItem>
    ))}
  </SelectContent>
</Select>
```

---

## Implementation Steps

### Step 1: Fix TipTap List Styling

Update `src/index.css` to add list-style-type properties:

```css
.tiptap {
  ul, ol {
    padding: 0 1rem;
  }
  
  ul {
    list-style-type: disc;
  }
  
  ol {
    list-style-type: decimal;
  }
}
```

This will make bullet points and numbered lists visible in the RichTextEditor.

### Step 2: Convert Region to Text Input

Update `src/pages/admin/ContentForm.tsx`:

**Replace the Select component with an Input:**

```tsx
<FormField
  control={form.control}
  name="region"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Region</FormLabel>
      <FormControl>
        <Input 
          placeholder="e.g., Mogadishu, Banadir" 
          {...field}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

**Also remove the unused `regions` constant** (line 79) since it will no longer be needed:
```tsx
// Remove this line:
const regions = ["National", "Mogadishu", "Hargeisa", "Kismayo", "Bosaso", "Baidoa"];
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/index.css` | Add `list-style-type: disc` for `ul` and `list-style-type: decimal` for `ol` in the `.tiptap` scope |
| `src/pages/admin/ContentForm.tsx` | Replace Region `Select` dropdown with `Input` text field, remove unused `regions` constant |

---

## Result

After implementation:
- Bullet lists (•) and numbered lists (1. 2. 3.) will display correctly in the RichTextEditor
- Region field becomes a free-form text input instead of a dropdown with limited options
- Existing content with region data will continue to work (text values are compatible)
