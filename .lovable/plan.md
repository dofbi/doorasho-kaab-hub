
## Plan: Set dark-mode footer background to #1D6E76

**`src/components/layout/Footer.tsx`** — root `<footer>`:
- Replace `dark:bg-sidebar-background` with `dark:bg-[#1D6E76]`.
- Light mode (`bg-primary`) and all text/opacity classes unchanged.

Final className:
```
bg-primary text-primary-foreground dark:bg-[#1D6E76] dark:text-sidebar-foreground
```

Inner `primary-foreground/10|20|60|70` utilities still render correctly since text stays near-white.
