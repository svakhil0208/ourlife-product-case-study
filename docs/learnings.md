# Learnings

## Product learnings

- A combined dashboard is a privacy problem as much as a presentation problem. Aggregation must be bounded by the same visibility rules as record lists.
- A record’s creator and its audience are separate concepts. Shared visibility should not erase ownership.
- Cross-module links need an explicit source-of-truth rule. Grocery order expense creation and investment contribution updates are safer when treated as atomic database operations.
- “Recurring” requires a product definition. A flag is not a recurring schedule, and a schedule is not the same as generating transactions.
- A shorter MVP is useful only if the remaining core paths are genuinely complete. Shared expense allocation remains a central gap.

## Technical learnings

- Existing schema inspection matters: the current app’s earlier queries used names such as `investments`, `health_entries`, and `groceries`, while the database used `investment_holdings`, `health_logs`, and `grocery_items`.
- RLS-enabled screens can still fail if client writes do not satisfy insert policies. The generic record writer needs an authenticated owner ID even for shared rows.
- A successful TypeScript check cannot prove that a Supabase query matches a live schema or that the user’s RLS policy permits the write.
- Bundle output is not equivalent to device runtime verification.

## Next validation loop

Use two synthetic household accounts, run every acceptance criterion, capture only privacy-safe screenshots, and maintain separate evidence for code checks, database checks, and user-facing flow checks.
