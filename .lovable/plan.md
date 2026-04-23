
Add a Close (X) button and a Download icon to the Share dialog on `src/pages/ResourceDetail.tsx`.

## Behavior

- **Close (X) button**: A circular icon button in the top-right corner of the Share dialog header. Clicking it sets `shareOpen` to `false`. (Note: shadcn `DialogContent` already renders a built-in X close in the corner — we'll add an explicit, styled one inside the header for clearer visual presence as requested.)
- **Download icon**: When `meta.file_url` is present, render a "Download" tile in the share grid (alongside Facebook, Twitter, etc.). It uses the `Download` lucide icon and acts as a normal `<a href={meta.file_url} download>` link. Clicking it triggers the browser download and closes the dialog.
- If `meta.file_url` is empty, the Download tile is omitted (no broken link).

## Changes to `src/pages/ResourceDetail.tsx`

1. **Header X button** — In the `DialogHeader` (around line 381), wrap title + description in a flex row and append a small `Button variant="ghost" size="icon"` with the `X` icon on the right. `onClick={() => setShareOpen(false)}`. Add `aria-label` localized ("Xidh" / "Close").
   - Keep header layout: title/description on the left taking remaining space, X button shrink-0 on the right.
2. **Download tile in social grid** — In the grid loop (around line 397), prepend a conditional Download tile (only when `meta.file_url` exists). It mirrors the styling of the social anchors (`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border`), uses the `Download` icon, label "Download" / "Soo Degso", and `onClick={() => setShareOpen(false)}` to close after click. Hover color: `hover:bg-primary/10 hover:text-primary`.
3. No changes to imports (`Download` and `X` are already imported).
4. No changes to native share button, copy link, or social link logic.

## Validation

- Open `/resources/<slug>`, click Share.
- Dialog shows an X button in the header — clicking it closes the dialog.
- When the resource has a downloadable file, a "Download" tile appears as the first item in the social grid; clicking it downloads the file and closes the dialog.
- All existing share/copy actions continue to work unchanged.
