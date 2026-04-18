
The user wants the Ambassadors page content to be editable from the admin Site Settings panel, similar to how other system pages (Home, Learn, etc.) are customizable.

## Investigation
Looking at `useSiteSettings.ts`, system pages follow a pattern: a `page_<name>` setting key with typed structure (hero, sections, etc.). I'll mirror that for Ambassadors. Need to check `SystemPagesEditor.tsx` and how existing system pages are wired in admin.
