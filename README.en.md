# DoorashoKaab

**Digital Civic Engagement for Youth in Somalia's Elections**

DoorashoKaab is a web platform and mobile application for citizen participation in Somalia. It enables young people to learn about candidates and their programmes, report electoral irregularities, take part in citizen polls, and access civic education resources, including offline.

The project is led by **Bareedo Platform Somalia**, with support from **AfricTivistes' Fund for Innovation for Citizen Participation in Electoral Processes in Africa (Election Civic Tech Fund)**.

- **Website:** https://doorashokaab.org/
- **Android app:** https://play.google.com/store/apps/details?id=com.base69fea7d33aa61326b91c5ef1.app
- **iOS app:** under review by the Apple App Store

The French version of this documentation is available in [README.fr.md](./README.fr.md).

---

## Features

- **Civic education** — plain-language content on the electoral process, citizens' rights and reporting mechanisms.
- **Citizen reporting** — users report electoral irregularities from the field; each report is tracked through a back-office.
- **Citizen polls** — participation in consultations and follow-up on results.
- **Candidate and programme tracking** — summary sheets per candidate.
- **Voter Guide** and downloadable resources, usable offline.
- **Administration** — dashboards for managing reports, ambassadors, articles and users.
- **Multilingual** — interface in **Somali** and **English**.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Router |
| Authentication | Supabase Auth (email, phone, password reset) |
| Database | Supabase (PostgreSQL) — 90 migrations in `supabase/migrations/` |
| Edge functions | Supabase Edge Functions (`supabase/functions/`): user management, incident notifications, password reset, login code verification |
| Vectorisation | Qdrant Cloud (vector store for semantic search) |
| Internationalisation | internal i18n, translations in `src/i18n/translations/` (`so.json`, `en.json`) |
| Deployment | Vercel (web) · Supabase (database, auth, functions) |
| Tests | Vitest (`src/test/`), end-to-end page check (`scripts/e2e-pages-check.mjs`) |

## Installation

**Prerequisites:** Node.js 18 or later, and a Supabase account.

```bash
git clone https://github.com/moyoung0/doorasho-kaab-hub.git
cd doorasho-kaab-hub
npm install
```

### Configuration

```bash
cp .env.example .env
```

Then fill in the three variables in `.env`:

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_PROJECT_ID` | Supabase project identifier |
| `VITE_SUPABASE_URL` | Supabase instance URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable (anon) key — a public key, meant for the browser |

> The `.env` file is not versioned. Never place a service_role key in a `VITE_` variable: these variables are exposed to the browser.

### Running locally

```bash
npm run dev
```

The app is served on the address Vite prints (by default `http://localhost:5173`).

### Other commands

```bash
npm run build      # production build
npm run preview    # preview the build
npm run lint       # ESLint static analysis
npm run test       # Vitest unit tests
```

## Database

The Supabase migrations are versioned in `supabase/migrations/`. To apply them to a new instance:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Licence

This project is distributed under the **MIT License** — see the [LICENSE](./LICENSE) file.

This licence was added during the project closure so that the tool can be reused and adapted by other organisations, particularly in an African electoral context.

## Credits

- **Led by:** Bareedo Platform Somalia
- **Supported by:** AfricTivistes — Election Civic Tech Fund
- **Built on:** Lovable, Supabase, Vercel, Qdrant Cloud
