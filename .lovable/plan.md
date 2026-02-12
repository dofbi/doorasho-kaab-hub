

## Change Detail Page URLs to Use Post Name (Slug) Instead of ID

### What Changes
Currently, article, resource, and course detail pages use UUIDs in the URL (e.g., `/updates/c9d41b7a-05fb-475b-...`). After this change, they will use human-readable slugs (e.g., `/updates/my-article-title`).

### Files to Update

**1. Routes -- `src/App.tsx`**
- `/updates/:id` becomes `/updates/:slug`
- `/resources/:id` becomes `/resources/:slug`
- `/learn/:courseId` becomes `/learn/:slug`

**2. Detail Pages -- query by slug instead of id**

- `src/pages/ArticleDetail.tsx`: Change `useParams` to get `slug`, query with `.eq("slug", slug)` instead of `.eq("id", id)`
- `src/pages/ResourceDetail.tsx`: Same change -- query by `slug`
- `src/pages/CourseDetail.tsx`: Same change -- query by `slug`, also update the lessons query to use the fetched course's `id`

**3. Links -- use slug in URLs**

- `src/pages/Updates.tsx`: Change links from `/updates/${update.id}` to `/updates/${update.slug}`
- `src/pages/Resources.tsx`: Change link from `/resources/${resource.id}` to `/resources/${resource.slug}`
- `src/pages/Learn.tsx`: Change link from `/learn/${course.id}` to `/learn/${course.slug}`
- `src/components/widgets/WidgetRenderer.tsx`: Update links to use slug (already partially does this as fallback)
- `src/components/sections/RecentNewsSection.tsx`: Change link from `/updates/${article.id}` to `/updates/${article.slug}`

### Important Notes
- The `content_items` table already has a `slug` column, so no database changes are needed.
- For CourseDetail, the lessons query currently uses `courseId` (the UUID). After switching to slug-based routing, we first fetch the course by slug, then use the returned `course.id` to fetch lessons.
- If any content item lacks a slug, we fall back to the `id` in the link URL to avoid broken links.

