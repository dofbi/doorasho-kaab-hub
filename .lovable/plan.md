
## Plan: Add gradient color stop position controls

Today the gradient is `linear-gradient(<dir>, <from>, <to>)` — colors are evenly distributed (0% → 100%). The user wants to control where each color stop sits (e.g. `from 20%` → `to 80%`) so they can shift the blend point.

### Changes

**1. Extend `SectionSettings`** in `src/pages/DynamicPage.tsx` and `src/components/admin/PagePreview.tsx`:
- `gradient_from_position?: number` (0–100, default 0)
- `gradient_to_position?: number` (0–100, default 100)

**2. Update gradient render logic** (both files):
```tsx
const fromPos = settings.gradient_from_position ?? 0;
const toPos = settings.gradient_to_position ?? 100;
backgroundImage: `linear-gradient(${dir}, ${from} ${fromPos}%, ${to} ${toPos}%)`
```

**3. Add controls in `src/pages/admin/PageBuilder.tsx`** Hero editor (only when style = `gradient`):
- Two sliders (shadcn `Slider`) labeled "From color position (%)" and "To color position (%)", range 0–100, shown next to the existing color pickers.
- Persist to `gradient_from_position` / `gradient_to_position` in section settings.

### Backward compatibility
Older pages without the new fields default to `0%` / `100%` — identical to current behavior.

### Out of scope
- Multi-stop gradients (3+ colors).
- Radial / conic gradients.
