
Make the Resources search box icon-only: replace the always-visible text input with a search icon button that expands into an input on click (and collapses when empty + blurred).

## Behavior

- Default state: a single search icon button (no visible input field) sits in the filter row where the search box is today.
- Click the icon → the input expands inline (animated width) and auto-focuses.
- User types → results filter as they do today.
- Collapse rules:
  - If input is empty and loses focus → collapse back to icon-only.
  - If input has text, show a small "×" clear button inside; clicking it clears the text and collapses.
  - Pressing `Escape` clears and collapses.
- The category and source dropdowns stay where they are; the icon-only search sits at the start of the row and no longer dominates the width.
- Counts ("Showing X of Y") and all filter logic remain unchanged.

## Change to `src/pages/Resources.tsx`

1. Add local state: `const [searchOpen, setSearchOpen] = useState(false)` and a ref to the input for focusing.
2. Replace the current search `<Input>` block with a small wrapper:
   - When `searchOpen === false` and `searchTerm === ""`: render a `Button` variant `outline` size `icon` containing the `Search` lucide icon. `onClick` sets `searchOpen=true` and focuses the input on next tick.
   - When `searchOpen === true` or `searchTerm !== ""`: render the existing `Input` with the search icon inside (left), plus an `X` clear button on the right when `searchTerm` is non-empty. Width animates from `w-10` to `w-64` (desktop) / `w-full` (mobile) via Tailwind `transition-all duration-200`.
3. `onBlur` of the input: if `searchTerm === ""`, set `searchOpen=false`.
4. `onKeyDown`: if key is `Escape`, clear `searchTerm` and set `searchOpen=false`.
5. Clear button: sets `searchTerm=""`, sets `searchOpen=false`, no refetch (filtering is client-side).
6. Remove the old wide search wrapper from the filters grid; the icon-only control becomes a fixed-width item at the start.

No changes to:
- Data fetching or filter logic (still matches current scope).
- Category pills, source dropdown, counts.
- i18n keys (the existing search placeholder is reused when expanded).

## Files involved

- `src/pages/Resources.tsx`

## Validation

- On `/resources`, the search box is replaced by a single search icon button by default.
- Clicking the icon expands an input inline, focused and ready to type.
- Typing filters resources as before; an `×` appears to clear.
- Clearing or blurring an empty input collapses it back to the icon.
- `Escape` collapses and clears.
- Category/Source filters and result counts continue to work.
