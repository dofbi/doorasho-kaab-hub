Add a `default_view` setting to the Voter Guide page settings so admins can choose whether the polling station finder on `/voter-guide` opens in **List** or **Map** view by default.

### Files to change

1. **`src/hooks/useSiteSettings.ts`**
   - Extend `VoterGuidePageSettings`:
     ```ts
     default_view?: "list" | "map";
     ```

2. **`src/components/admin/settings/SystemPagesEditor.tsx`**
   - Under the Voter Guide General tab (next to Map Height and Default Zoom), add a "Default View" Select with options **List View** and **Map View**.
   - Persist into `page_voter_guide.setting_value.default_view` via `useUpdateSiteSetting`.

3. **`src/pages/VoterGuide.tsx`**
   - Initialize the polling-station finder view state from `pageSettings?.default_view ?? "list"`.
   - Keep the existing List/Map toggle so users can still switch at runtime — the setting only controls the initial view.

### Result
- Admin → Site Settings → Pages → Voter Guide → General now has a "Default View" selector.
- Default remains "list" if unset (no breaking change).
- Independent of the page-builder `PollingStationFinderSection` (which already has its own `defaultView`).