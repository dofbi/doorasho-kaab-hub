
Add the year to event cards. Currently the date badge on event cards shows only month abbreviation + day (e.g. "MAR 15"). User wants the year visible too.

### Files & changes

**1. `src/components/sections/EventsCarouselSection.tsx`** (date badge ~line 116-122)
Add a year line below the day in the floating date badge:
```tsx
<div className="text-xs font-medium text-muted-foreground uppercase">
  {format(dateObj, "MMM")}
</div>
<div className="text-2xl font-bold text-primary leading-none">
  {format(dateObj, "d")}
</div>
<div className="text-[10px] font-medium text-muted-foreground mt-0.5">
  {format(dateObj, "yyyy")}
</div>
```

**2. `src/components/sections/EventsGridSection.tsx`**
Apply the same date-badge change so grid cards match carousel cards.

### Notes
- Uses existing `date-fns` `format`. Year shown smaller below the day so the badge stays compact.
- Inline meta rows (Clock/MapPin) untouched — the floating top-left badge is the only change.
- No editor changes (year is derived from the existing `date` field).
