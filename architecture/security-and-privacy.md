# Security and privacy model

## Intended record model

Each feature record carries a household ID, owner ID, and visibility value where supported. Reads and writes go through Supabase RLS. For private records, the intended rule is that the owner can access the row. Shared rows are visible to household members. Shared ownership remains attributable to the creating account.

## What the project actually does

- Existing RLS was inspected on module tables and remained enabled after the additive migration.
- App screens query with the signed-in Supabase session; they do not use a service-role key.
- Home totals are calculated from returned rows and are not fetched through a privileged reporting endpoint.
- Health entries are written with the signed-in member as owner and private visibility.
- The grocery RPC checks authentication, household membership, and private/shared visibility, then locks the item before creating or updating a linked expense.
- The contribution RPC checks authentication, membership, and visibility before inserting a contribution and incrementing its holding.
- The current repo copy excludes `.env` and uses placeholders in `.env.example`.

## Security limitations and review items

- The source includes an invitation-acceptance RPC call, but this portfolio migration does not define that RPC. Its presence and policy behavior in the target database were not verified as part of this portfolio task. Treat invitation acceptance as incomplete until checked.
- No automated RLS test suite or two-account privacy test was run.
- Function execute grants and schema presence were verified; authenticated function behavior was not exercised from the app.
- `EXPO_PUBLIC_SUPABASE_KEY` is a client-side publishable/anon key by design; a service-role key must never be placed in the mobile environment.
- Screenshots must be captured using synthetic demo data and reviewed for personal data before publication.
- The migration is not a full fresh-project bootstrap and requires its existing helper function and base tables.

## Publication checks

Do not commit `.env`, `.env.local`, Supabase service-role credentials, passwords, invitation tokens, personal financial/health data, or unreviewed screenshots. Secret history review must be repeated immediately before the first push.
