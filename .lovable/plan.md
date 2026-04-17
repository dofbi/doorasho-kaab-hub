
## Plan: Add Share button to Resource Detail page

Add a Share button next to the Download / Open buttons on `/resources/:slug`.

### Behavior
- On click, use the **Web Share API** (`navigator.share`) on supported devices (mobile + most modern browsers) to open the native share sheet with title + URL.
- Fallback (desktop browsers without `navigator.share`): copy the page URL to clipboard via `navigator.clipboard.writeText` and show a toast confirmation ("Link copied" / "Link-ka waa la koobiyeeyay").

### File change
**`src/pages/ResourceDetail.tsx`**
1. Import `Share2` from `lucide-react` and `useToast` from `@/hooks/use-toast`.
2. Add a `handleShare` function that builds `{ title, text: excerpt, url: window.location.href }`, tries `navigator.share`, falls back to clipboard + toast.
3. Render a new outline `<Button>` with `Share2` icon in the action row (line 152–166), bilingual label: "Wadaag" / "Share". Always visible (even if no `file_url`) — move the share button into its own small row above/below the download row so it shows for resources without a downloadable file too. Simplest: keep the existing download row when `file_url` exists and add the Share button inside it; also render a standalone share row when `file_url` is missing.

### Out of scope
- No social-network-specific buttons (Facebook/Twitter/WhatsApp). Native share sheet covers all of these on mobile.
- No share counts or analytics.
