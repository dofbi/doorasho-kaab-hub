
The footer's root already has `dark:text-[#F7F7F7]`, but the body text elements (description, links, contact info, copyright) use `text-primary-foreground/60|70` which resolves from the light-mode `--primary-foreground` token regardless of mode. I'll swap those to arbitrary `#F7F7F7` with opacity in dark mode so all body text matches.

## Plan: Apply #F7F7F7 to all dark-mode footer body text

**`src/components/layout/Footer.tsx`** — add `dark:` variants alongside existing opacity utilities:

- Description `<p>`: add `dark:text-[#F7F7F7]/70`
- Social icon hover containers: no text — skip
- Quick Links `<Link>`: add `dark:text-[#F7F7F7]/70 dark:hover:text-[#F7F7F7]`
- Resource Links `<Link>`: same as above
- Contact section heading already inherits root color — no change
- Phone/Email/Address `<li>` items + their `<a>` hover: add `dark:text-[#F7F7F7]/70 dark:hover:text-[#F7F7F7]`
- Privacy / Terms / Accessibility `<Link>`: same
- Copyright `<p>`: add `dark:text-[#F7F7F7]/60`

Section headings ("Quick Links", "Resources", "Contact Us") keep current styling — they already render at full root color (`#F7F7F7`).

No structural/markup changes; only className additions.
