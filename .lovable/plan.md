

## Make Footer Resource Links Filter by Category on Resources Page

### What this changes
Currently, the footer "Resource Links" navigate to separate pages. You want them to link to the Resources page and automatically show only that category's content when clicked.

### How it will work
- Clicking a resource link in the footer (e.g., "Laws") will navigate to `/resources?category=Laws`
- The Resources page will read the `category` parameter from the URL and pre-select that category filter
- The filter buttons on the Resources page will also update the URL, so the selected category is shareable via URL

### Technical details

**1. Update `src/pages/Resources.tsx`**
- Import `useSearchParams` from `react-router-dom`
- Initialize `selectedCategory` from the URL query parameter `category` (defaulting to "All")
- When a user clicks a category filter button, update the URL search params instead of just local state
- This keeps the URL and filter state in sync

**2. Update `src/components/layout/Footer.tsx`**
- Change resource links from `<Link to={link.href}>` to `<Link to={"/resources?category=" + link.key}>`
- Only apply this for links that represent resource categories (use the `href` or `key` to determine)
- Links that aren't resource categories (like "/updates") will continue to navigate normally

**3. No changes needed to admin settings or database**
- The existing resource link configuration in Site Settings remains unchanged
- The `key` field on each resource link already matches the category filter key used on the Resources page

