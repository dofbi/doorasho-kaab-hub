
The Region and City `Select` dropdowns on `/voter-guide` use the default Radix select item hover/focus style, which is `focus:bg-accent focus:text-accent-foreground` (defined in `src/components/ui/select.tsx`). The user wants the hover color to use the **secondary** color instead.

### Scope decision
Changing `select.tsx` globally would affect every Select in the app (admin, forms, etc.). Safer to scope the change to just the two dropdowns on the Voter Guide page by passing a `className` to each `<SelectItem>` that overrides the focus background to `secondary`.

### Fix
In `src/pages/VoterGuide.tsx`, add `className="focus:bg-secondary focus:text-secondary-foreground"` to every `<SelectItem>` inside the Region and City `<Select>` dropdowns (including the "All Regions" / "All Cities" items and the dynamically mapped ones).

### Files to change
- `src/pages/VoterGuide.tsx` — add focus className to Region and City `<SelectItem>` elements
