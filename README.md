# OurLife

### A product management case study for privacy-aware household coordination

OurLife is a self-initiated 0-to-1 product case study exploring how two people can coordinate everyday money, health routines, trips, and groceries while keeping personal records private. It combines a concise product strategy with a React Native prototype backed by Supabase.

> **Portfolio prototype.** This repository documents product thinking and a working-in-progress technical prototype. It is not a production service. Some requirements remain unimplemented, and end-to-end use by two signed-in people has not been verified.

## The opportunity

Couples often manage household life through separate tools: spreadsheets for money, notes for trips, messaging for groceries, and personal apps for health. The hypothesis behind OurLife is that a small shared space could reduce coordination overhead without turning private financial or health information into household-visible data.

## Who it is for

The initial audience is two-person households who want a lightweight shared view of practical life admin. The prototype uses individual accounts and a shared household concept. No customer interviews, adoption data, or market validation are claimed in this case study; the audience and problem framing are product hypotheses.

## Product vision

Help two people keep everyday life in sync, with a clear boundary between what is shared and what stays personal.

## What the prototype includes

| Area | Implemented in the current code | Important boundary |
| --- | --- | --- |
| Home | Household, Akhil, and Krishna scopes; monthly visible income and expenses; portfolio, health check-in, trips, and grocery summaries | Summaries are restricted by the signed-in user’s RLS visibility. Person-specific private data from another account is not available to aggregate. |
| Money | Income and expense CRUD; monthly recurring-income flag; investment holdings and values; contribution RPC updates a holding | Custom amount or percentage allocations for shared expenses are not implemented. No automated recurring transaction generation. |
| Health | Private yes/no checklist, custom checklist items, height and weight entries, calculated BMI | Measurement history charts, custom numeric trackers, and a combined household health report are not implemented. |
| Trips | Shared trip CRUD, dates, budget, status, checklist, and expenses linked to Money | No itinerary engine, booking integrations, maps, or photo memories. |
| Groceries | Shared list, quantity, notes, edit/delete, pending and ordered states, order total/date | Order-to-expense behavior is implemented by a repeat-safe RPC but has not been exercised in the app with two user accounts. |

## Screenshots

No genuine OurLife screen captures were present in the project at preparation time. The image files in `app/assets` are app assets, not product screenshots, so they are not presented as screenshots here. See [`design/screenshots/README.md`](design/screenshots/README.md) for the places reserved for real captures.

## Product decisions and trade-offs

- **Start with four everyday jobs.** Money, health consistency, trips, and groceries provide distinct individual and shared workflows without adding reports, insurance, savings goals, or a broad settings area to the core navigation.
- **Separate shared visibility from ownership.** A record can be shared while retaining the account that created it. RLS controls what the other household member can read.
- **Keep the first travel and grocery flows shallow.** A trip has dates, budget, status, checklist, and linked expenses; a grocery item has quantity, notes, and an order total. More complex itinerary and shopping integrations are deferred.
- **Prefer atomic backend operations where duplication matters.** Grocery ordering locks the item and reuses its linked transaction. Investment contributions and holding totals are written in one database function.
- **Protect scope over dashboard completeness.** A combined card includes only rows visible to the signed-in account; it does not infer or expose another person’s private totals.

## Technical architecture

The mobile client uses Expo Router and React Native. Supabase provides email/password authentication, Postgres tables, and row-level security. Two security-definer functions perform the multi-row investment contribution and grocery expense operations after checking household membership and record visibility.

```mermaid
flowchart LR
  U[Two household members] --> A[Expo React Native app]
  A --> Auth[Supabase Auth]
  A --> API[Supabase client]
  API --> RLS[Postgres tables with existing RLS]
  API --> RPC[Contribution and grocery-order RPCs]
  RPC --> RLS
  RLS --> D[(Household records)]
```

See [`architecture/system-architecture.md`](architecture/system-architecture.md), [`architecture/database-design.md`](architecture/database-design.md), and [`architecture/security-and-privacy.md`](architecture/security-and-privacy.md).

## Technology

- React Native, Expo SDK 58, Expo Router, TypeScript
- Supabase Auth, Postgres, RLS, and RPC functions
- INR as the current display currency

## Current status and verification

The source was checked with `tsc --noEmit`. An iOS JavaScript bundle exported successfully. Android JavaScript bundling completed and output was produced, but that export process did not exit cleanly. Expo lint could not run because ESLint was absent and the CLI’s attempted install was blocked by Windows file permissions. The project’s web export also encountered a write-permission error in the existing Expo cache. No signed-in mobile end-to-end test has been completed.

See [`docs/implementation-status.md`](docs/implementation-status.md) and [`docs/limitations.md`](docs/limitations.md) for the full status and evidence.

## My role

This is a self-initiated Product Management portfolio project. My contribution is represented as product vision and strategy, problem framing, feature discovery and prioritisation, product requirements, user journeys, experience decisions, technical architecture discussions, and AI-assisted development/prototyping. This repo does not claim sole software engineering, production deployment, customer adoption, or business outcomes.

## Run the prototype

The source is under [`app/`](app/). It does not include personal credentials or a working connection to the author’s Supabase project. To run it, configure an appropriate Supabase environment and schema first; see [`app/README.md`](app/README.md). The included migration is an additive delta for an existing OurLife database, not a complete database bootstrap for a new project.

## Future opportunities

The roadmap prioritises shared-expense allocation, repeatable signed-in flow tests, and measurement history before reporting breadth or integrations. See [`product/product-roadmap.md`](product/product-roadmap.md).

## License

See [`LICENSE`](LICENSE). The source project includes Expo’s MIT license; confirm ownership and licensing of any newly added material before external reuse.
