# System architecture

## Components

- **Expo mobile client:** React Native and Expo Router screens under `app/src/app`. `RecordScreen` supplies a shared create/edit/delete pattern for simple records; module screens own more specific interactions.
- **Supabase client:** `app/src/lib/supabase.ts` creates a client from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`, with persistent session storage.
- **Supabase Auth:** Email/password sign-in and sign-up. The app checks household membership after authentication.
- **Postgres:** Existing household, transaction, investment, health, trip, and grocery tables with row-level security.
- **RPC functions:** `add_investment_contribution` and `record_grocery_order` perform atomic multi-row writes with household-membership and visibility checks.

## Request path

```mermaid
flowchart LR
  Screens[Expo Router screens] --> Client[Supabase JS client]
  Client --> Auth[Supabase Auth session]
  Client --> DB[Postgres tables]
  DB --> RLS[Existing row-level security]
  Client --> Contribution[add_investment_contribution]
  Client --> Grocery[record_grocery_order]
  Contribution --> DB
  Grocery --> DB
```

## Main data flows

- Home reads visible transactions, holdings, health logs, trips, and groceries in parallel, then calculates visible summaries on-device.
- Money writes `money_transactions` and `investment_holdings`; contributions use the contribution RPC and `investment_contributions`.
- Health writes private `health_tracking_items` and `health_logs` owned by the signed-in user.
- Trips writes `trips` and `trip_checklists`. A trip expense is a `money_transactions` row with `trip_id`.
- Groceries reads a `grocery_lists` row and its `grocery_items`. The order RPC updates the item and one linked Money transaction.

## Technical limitations

- There is no generated TypeScript database schema, automated query contract test, offline queue, or conflict-resolution layer.
- The current migrations are a delta for an existing schema rather than a reproducible baseline for a fresh Supabase project.
- There is no verified deployment pipeline or production build in this case study.
- Client-side dashboard summaries are only as complete as the records RLS returns; no privileged reporting service bypasses RLS.
