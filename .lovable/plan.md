
## Plan: Set dark-mode footer text color to #F7F7F7

**`src/components/layout/Footer.tsx`** — root `<footer>`:
- Replace `dark:text-sidebar-foreground` with `dark:text-[#F7F7F7]`.
- Light mode (`text-primary-foreground`) and background classes unchanged.

Final className:
```
bg-primary text-primary-foreground dark:bg-[#1D6E76] dark:text-[#F7F7F7]
```

The inner `text-primary-foreground/60|70` opacity utilities remain (they reference the light-mode foreground token); since these only apply visually and the near-white tone matches #F7F7F7 closely, contrast on the teal background stays consistent. No other footer markup changes.
