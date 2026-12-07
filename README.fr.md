# DoorashoKaab

**Digital Civic Engagement for Youth in Somalia's Elections**

DoorashoKaab est une plateforme web et une application mobile de participation citoyenne pour la Somalie. Elle permet aux jeunes de s'informer sur les candidats et les programmes, de signaler les irrégularités électorales, de participer à des sondages citoyens et d'accéder à des ressources d'éducation civique, y compris hors connexion.

Le projet est porté par **Bareedo Platform Somalia**, avec le soutien du **Fonds pour l'innovation pour la participation citoyenne dans les processus électoraux en Afrique (Election Civic Tech Fund)** d'AfricTivistes.

- **Site web :** https://doorashokaab.org/
- **Application Android :** https://play.google.com/store/apps/details?id=com.base69fea7d33aa61326b91c5ef1.app
- **Application iOS :** en cours d'examen par l'App Store d'Apple

La version anglaise de cette documentation est disponible dans [README.en.md](./README.en.md).

---

## Fonctionnalités

- **Éducation civique** : contenus de vulgarisation sur le processus électoral, les droits des citoyens et les mécanismes de signalement.
- **Signalement citoyen** : les utilisateurs déclarent les irrégularités électorales depuis le terrain ; chaque signalement est suivi depuis un back-office.
- **Sondages citoyens** : participation à des consultations et suivi des résultats.
- **Suivi des candidats et des programmes** : fiches de synthèse par candidat.
- **Guide de l'électeur (Voter Guide)** et ressources téléchargeables, consultables hors connexion.
- **Administration** : tableau de bord de gestion des signalements, des ambassadeurs, des articles et des utilisateurs.
- **Multilingue** : interface en **somali** et en **anglais**.

## Stack technique

| Couche | Technologies |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Router |
| Authentification | Supabase Auth (e-mail, téléphone, réinitialisation de mot de passe) |
| Base de données | Supabase (PostgreSQL) — 90 migrations dans `supabase/migrations/` |
| Edge functions | Supabase Edge Functions (`supabase/functions/`) : gestion des utilisateurs, notifications de signalements, réinitialisation de mot de passe, vérification de code de connexion |
| Vectorisation | Qdrant Cloud (base vectorielle pour la recherche sémantique) |
| Internationalisation | i18n interne, traductions `src/i18n/translations/` (`so.json`, `en.json`) |
| Déploiement | Vercel (web) · Supabase (base, auth, functions) |
| Tests | Vitest (`src/test/`), contrôle de pages end-to-end (`scripts/e2e-pages-check.mjs`) |

## Installation

**Prérequis :** Node.js 18 ou supérieur, et un compte Supabase.

```bash
git clone https://github.com/moyoung0/doorasho-kaab-hub.git
cd doorasho-kaab-hub
npm install
```

### Configuration

```bash
cp .env.example .env
```

Puis renseignez dans `.env` les trois variables :

| Variable | Rôle |
|---|---|
| `VITE_SUPABASE_PROJECT_ID` | Identifiant du projet Supabase |
| `VITE_SUPABASE_URL` | URL de l'instance Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clé de publication (anon) — clé publique, destinée au navigateur |

> Le fichier `.env` n'est pas versionné. Ne placez jamais de clé de service (`service_role`) dans une variable `VITE_` : ces variables sont exposées au navigateur.

### Lancement en local

```bash
npm run dev
```

L'application est disponible sur l'adresse indiquée par Vite (par défaut `http://localhost:5173`).

### Autres commandes

```bash
npm run build      # build de production
npm run preview    # prévisualiser le build
npm run lint       # analyse statique ESLint
npm run test       # tests unitaires Vitest
```

## Base de données

Les migrations Supabase sont versionnées dans `supabase/migrations/`. Pour appliquer les migrations sur une nouvelle instance :

```bash
supabase link --project-ref <votre-project-ref>
supabase db push
```

## Licence

Ce projet est distribué sous licence **MIT** — voir le fichier [LICENSE](./LICENSE).

Cette licence a été ajoutée dans le cadre de la clôture du projet Election Civic Tech Fund, pour permettre la réutilisation et l'adaptation de l'outil par d'autres organisations, en particulier dans le contexte électoral africain.

## Crédits

- **Porteur :** Bareedo Platform Somalia
- **Soutien :** AfricTivistes — Election Civic Tech Fund
- **Base technique :** Lovable, Supabase, Vercel, Qdrant Cloud
