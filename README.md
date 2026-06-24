# ProposalPilot

**Bilingual RFP & grant compliance tracker for Bangladeshi organizations.**

ProposalPilot helps NGOs, SMEs, and consultancies turn dense RFP / grant
documents into an actionable compliance matrix — so nothing mandatory gets
missed before the submission deadline.

> Live preview: https://win-grant-wiz.lovable.app

---

## What it does

- **Project workspace** for every RFP / grant opportunity (Overview, Documents,
  Requirements, Compliance Matrix, Proposal Draft, Activity).
- **Readiness score** (0–100) with Red / Amber / Green bands so teams know at a
  glance whether a proposal is submission-ready.
- **Compliance matrix** tracking every mandatory and optional requirement as
  MET / PARTIAL / MISSING, with a "What's blocking 100%" panel.
- **Deadline tracker** across all active projects with urgency highlighting.
- **Bilingual UI** — full English ⇄ বাংলা (Bangla) toggle on every page,
  persisted across sessions. Hind Siliguri for Bangla typography.
- **Bangladeshi currency formatting** — Taka (৳) with lakh / crore grouping
  (e.g. `৳32,50,00,000`) and optional Bengali numerals.
- **Demo seed data** — four realistic Bangladeshi opportunities (LGED tender,
  UNDP climate grant, Grameenphone CSR, SME Foundation grant) for first-run users.

## Tech stack

- **TanStack Start v1** (React 19, Vite 7) — file-based routing under `src/routes/`
- **TanStack Query** for data loading
- **Tailwind CSS v4** with semantic design tokens in `src/styles.css`
- **shadcn/ui** components
- **Lovable Cloud** (Supabase) — Postgres with RLS, auth, storage
- **Server functions** (`createServerFn`) for app-internal RPC
- Deployed on Cloudflare Workers (edge)

## Design system

Hardcoded brand palette — do not swap for generic Tailwind defaults:

| Token   | Hex       | Use                       |
| ------- | --------- | ------------------------- |
| Primary | `#1B2B5E` | Deep navy — headers, CTAs |
| Accent  | varies    | Status badges, highlights |

Typography: **Inter** (Latin) + **Hind Siliguri** (Bangla), both loaded via
`<link>` in `src/routes/__root.tsx`.

## Project structure

```
src/
├── routes/                      # File-based routes
│   ├── __root.tsx               # App shell (head, providers, Outlet)
│   ├── index.tsx                # Public landing page
│   ├── login.tsx / signup.tsx
│   ├── _authenticated/          # Auth-gated layout
│   │   ├── route.tsx            # Sidebar + auth gate
│   │   ├── dashboard.tsx
│   │   ├── deadlines.tsx
│   │   ├── settings.tsx
│   │   └── projects/$id.*.tsx   # Project workspace tabs
│   └── api/public/seed-demo.ts  # Public seed endpoint
├── lib/
│   ├── api.functions.ts         # Server functions (RPC)
│   ├── seed.functions.ts        # Demo data seeding
│   ├── scoring.ts               # Readiness score logic
│   ├── scoring-band.ts          # R/A/G band thresholds
│   └── i18n.ts                  # EN/বাংলা dictionary + formatters
├── components/
│   └── lang-toggle.tsx
└── integrations/supabase/       # Auto-generated — do not edit
```

## Getting started

```bash
bun install
bun dev          # http://localhost:8080
```

Demo login: **demo@proposalpilot.app / Demo1234!**

A first-run user with no projects sees an empty state with a "Seed demo data"
CTA that populates the four sample Bangladeshi opportunities.

## Data model (Supabase)

- `projects` — RFP / grant opportunities (funder, deadline, grant_amount)
- `documents` — uploaded PDFs and extraction status
- `requirements` — extracted mandatory / optional requirements
- `compliance_checks` — MET / PARTIAL / MISSING per requirement
- `readiness_scores` — calculated score + counts (met / partial / missing / mandatory_missing)
- `user_roles` — role-based access (separate table, never on profile)

All tables have RLS enabled and explicit GRANTs to `authenticated` / `service_role`.

## Internationalization

All UI strings live in `src/lib/i18n.ts`. To add a key:

```ts
// src/lib/i18n.ts
export const dict = {
  en: { myKey: 'My label' },
  bn: { myKey: 'আমার লেবেল' },
};
```

Then in a component:

```tsx
const { T } = useLang();
return <span>{T.myKey}</span>;
```

Extracted requirement text from uploaded PDFs stays in its source language —
only UI chrome translates.

## Scripts

| Command       | What it does                  |
| ------------- | ----------------------------- |
| `bun dev`     | Start Vite dev server         |
| `bun build`   | Production build              |
| `bun preview` | Preview production build      |

## License

Proprietary — built with [Lovable](https://lovable.dev).
