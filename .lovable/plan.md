
## Goal
Make the "Experience" field label appear bold and larger — matching the visual weight of the "Background" section title — while the help text ("Do you have experience in any of the following?") stays as a muted subtitle.

## Scope
Only affects checkbox fields rendered as multi-select option groups (the case at line 554+ where `f.options.length > 0`). Other field labels (Education Level, Occupation, Current Work Status, etc.) stay as today.

## Change — `src/components/ambassadors/AmbassadorApplicationForm.tsx`

In the `case "checkbox":` branch (multi-select group with options), render a custom heading instead of relying on the default field `<Label>` wrapper at the bottom of `renderField`.

Approach: inside the checkbox-with-options control block, render the title and subtitle ourselves with bold/large styling:

```tsx
<div className="space-y-3">
  <div>
    <h3 className="text-lg font-bold tracking-tight">
      {labelText} {f.required && <span className="text-destructive">*</span>}
    </h3>
    {help && <p className="text-sm text-muted-foreground mt-1">{help}</p>}
  </div>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
    {/* existing checkbox option items */}
  </div>
</div>
```

And in the wrapper return at line 653–662, **suppress the duplicate `<Label>` and `help` rendering** when the field is a multi-option checkbox (since we render them inside `control`). Simplest: skip rendering the outer `<Label>` and the outer `help` paragraph for `f.type === "checkbox" && f.options?.length > 0`.

## Not touched
- "Background" section heading itself (already correct).
- Other field labels (text, select, radio, single boolean checkbox).
- Validation, schema, wizard, autosave, duplicate protection.

## Files touched
- `src/components/ambassadors/AmbassadorApplicationForm.tsx` (only the checkbox-with-options renderer + the outer label conditional).
