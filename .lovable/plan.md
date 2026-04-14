

## Plan: Four Improvements

### 1. Hero Background Customization for All Pages

**Problem**: Only `Index.tsx` supports `background_image`, `overlay_color`, and `overlay_opacity`. The other 6 pages (Learn, VoterGuide, Updates, Report, Track, Resources) use hardcoded `gradient-hero`.

**Solution**: Update each page's hero section to use the same pattern as `Index.tsx` -- conditionally render background image + overlay when `hero?.background_image` is set, otherwise fall back to `gradient-hero`. Create a shared `HeroSection` component to avoid duplicating the logic.

**Files to edit**:
- Create `src/components/shared/HeroSection.tsx` -- reusable hero with background_image/overlay support
- Update `src/pages/Learn.tsx`, `VoterGuide.tsx`, `Updates.tsx`, `Report.tsx`, `Track.tsx`, `Resources.tsx` to use the shared component
- The admin `SystemPagesEditor.tsx` already has the background settings UI for all page heroes (since `HeroSettings` is shared), so no admin changes needed

---

### 2. Fix Notification Badge on New Incident

**Problem**: The edge function `notify-admin-new-incident` works (confirmed: returns 200 and creates notifications). The realtime subscription and bell component are correctly set up. The likely issue is that when an **unauthenticated** user submits a report, `supabase.functions.invoke()` may fail silently because the anon user doesn't have proper authorization, or the `.catch()` swallows the error without logging it visibly.

**Solution**:
- Check edge function logs after a real submission to confirm notifications are being inserted
- Add better error logging in the Report.tsx catch block
- Verify the edge function is using the service role key (it is) to insert notifications
- The most likely fix: ensure the edge function is being invoked correctly by using a direct `fetch` call instead of `supabase.functions.invoke()` if the anon key auth header isn't being sent properly, OR ensure the edge function accepts unauthenticated calls

**Files to edit**:
- `src/pages/Report.tsx` -- improve error handling on the notification call, potentially switch to direct fetch
- Verify edge function CORS and auth headers

---

### 3. Make Quick Actions Section Customizable

**Problem**: The "What would you like to do?" section heading and subtitle are hardcoded in English/Somali in `Index.tsx`. The user wants this section's title/subtitle to be editable from admin settings.

**Solution**: Add `quick_actions_title`, `quick_actions_title_so`, `quick_actions_subtitle`, `quick_actions_subtitle_so` fields to the `HomePageSettings` interface, add corresponding inputs in the admin SystemPagesEditor, and use them in `Index.tsx`.

**Files to edit**:
- `src/hooks/useSiteSettings.ts` -- add fields to `HomePageSettings`
- `src/components/admin/settings/SystemPagesEditor.tsx` -- add editor inputs for the quick actions section title/subtitle
- `src/pages/Index.tsx` -- use the new settings values with fallbacks

---

### 4. Fix Polling Station Map: Station Count Badge and Zoom Button Overlap

**Problem**: The station count badge (`top-4 left-4`) overlaps with Leaflet's default zoom controls which are also at top-left.

**Solution**: Move the station count badge to `top-14 left-4` (below the zoom controls) or move it to `top-4 right-4` to avoid the overlap entirely.

**Files to edit**:
- `src/components/voter-guide/PollingStationMap.tsx` -- reposition station count badge

---

### Technical Details

**Shared HeroSection component** will accept:
- `hero` settings object (with background_image, overlay_color, overlay_opacity)
- `children` for the inner content
- `className` for additional styling

**Quick Actions settings** will add 4 new optional string fields to `HomePageSettings` and 4 text inputs in the admin panel under a "Quick Actions Section" heading.

**Notification fix** will add `console.error` logging and test with a direct fetch to rule out auth issues with `supabase.functions.invoke()` for unauthenticated users.

