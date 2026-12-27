# Database design

## Existing entities used by the prototype

| Table | Purpose in the app | Key relationships |
| --- | --- | --- |
| `profiles` | Member display names | Profile ID corresponds to an auth user |
| `households`, `household_members` | Household membership boundary | A member row connects a user to a household |
| `money_transactions` | Income and expense records | Household and owner; optional trip link added by the MVP migration |
| `transaction_splits` | Existing allocation schema | Points to a transaction and household member; custom split UI is not implemented |
| `investment_holdings` | Holding identity, invested total, and current value | Household and owner |
| `investment_contributions` | Individual additions to an existing holding | Holding, household, owner |
| `health_tracking_items`, `health_logs` | Checklist definitions and daily/measurement records | Item and owner; health screen uses private owner-scoped rows |
| `trips`, `trip_checklists`, `trip_itinerary_items` | Shared trips and child records | Trip ID; MVP uses trip and checklist, not itinerary items |
| `grocery_lists`, `grocery_items` | Shared shopping list and items | Item points to list; optional link to Money transaction |

## Additive MVP migration

`app/supabase/migrations/202612270001_ourlife_mvp.sql` adds:

- `money_transactions.is_recurring` and `money_transactions.trip_id`
- `investment_holdings.investment_start_date`
- `trips.status` with a three-value check
- `grocery_items.notes`
- indexes for trip transactions, health history, pending grocery items, and unique grocery transaction links
- `record_grocery_order(...)` and `add_investment_contribution(...)`

The migration does not create duplicate module tables, replace existing RLS policies, or drop data. It was applied to the author’s existing Supabase project and the new columns and function grants were checked afterward. The functions were not invoked through an authenticated app session as part of that check.

## Important data semantics

- `owner_id` identifies who created or owns an individual record; `visibility` determines whether a household member may see it.
- Recurring income is represented by a boolean flag on a transaction. The prototype does not generate monthly transaction rows.
- Grocery order cost is represented by a Money transaction linked from `grocery_items.money_transaction_id`.
- Trip expenses are Money transactions linked by `trip_id`; no separate trip-expense table is used.
- Investment contributions are separate rows and increment `investment_holdings.invested_amount` through an RPC.

## Fresh-project limitation

The migration assumes the existing OurLife base schema and helper `is_household_member(uuid)`. It is not enough to initialize a new Supabase project on its own. A sanitized, reproducible baseline and a migration history reconciliation are future engineering work.
