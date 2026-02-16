
# Convert Regular Updates from List to Card Grid Layout

## What Changes
The "Regular Updates" section on the Updates page currently displays articles as horizontal list items (rows with text and a chevron). This will be changed to a card-based grid layout matching the style of the "Featured" section above it -- each update shown as a vertical card with an image area, category badge, date, title, excerpt, and a "Read More" link.

## Technical Details

### File Modified
- `src/pages/Updates.tsx` (lines 200-235)

### Changes
1. **Grid layout**: Replace `<div className="space-y-4">` with a responsive grid: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
2. **Card structure**: Replace the horizontal list `<article>` with a vertical card layout matching the featured cards:
   - Image area (or gradient placeholder with Newspaper icon when no image)
   - Category badge, region, and relative timestamp
   - Title with hover effect
   - Excerpt (2-line clamp)
   - "Read More" link with arrow
3. **Remove** the `ChevronRight` icon (not needed in card layout)

The featured section remains unchanged -- only the regular updates list becomes a card grid.
