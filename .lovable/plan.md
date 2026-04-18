
The new reference shows two variants of a floating pill navbar:
- Top: only active item shows a label ("Home"), others are icon-only
- Bottom: active item has a soft tinted square-rounded background with primary-colored icon + label, inactive items show icon + label in muted color

I'll go with the bottom variant (matches previous request and shows labels for all — better UX).

### Changes to `src/components/layout/BottomNav.tsx`

Restructure into a floating pill:
- Outer `<nav>`: `fixed bottom-0 left-0 right-0 z-50 lg:hidden px-4 pb-4 safe-area-pb pointer-events-none`
- Inner container: `pointer-events-auto mx-auto max-w-md bg-card rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-border/40 px-3 py-2 flex items-center justify-around gap-1`
- Each `<Link>`: `flex flex-col items-center justify-center flex-1 rounded-2xl px-2 py-1.5 transition-all active:scale-95`
  - Active: `bg-primary/10 text-primary` with primary-colored icon
  - Inactive: `text-muted-foreground` with no background
- Icon: `h-5 w-5 mb-0.5`
- Label: `text-[10px] font-medium`, shown for all items

`Layout.tsx` already has `pb-20` — sufficient for the floating bar with bottom margin. No change needed.

### File to change
- `src/components/layout/BottomNav.tsx` — restructure to floating pill with tinted active state
