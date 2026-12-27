# Product roadmap

This is a proposed sequence, not a committed delivery plan.

## Now: prove correctness and trust

- Add shared expense allocation by amount and percentage, with validation and visible split summaries.
- Exercise sign-in, CRUD, RLS boundaries, and shared updates with two test accounts on iOS and Android.
- Add repeatable automated checks around contribution totals and grocery expense idempotency.
- Make user-facing account and household setup behavior explicit; verify the invitation acceptance RPC exists in the target schema.

## Next: improve repeat use

- Add measurement history and weight trend views.
- Clarify monthly recurring-income behavior and let users review recurring entries.
- Add a lightweight monthly overview once capture and data definitions are reliable.
- Improve attribution and reconciliation for shared expenses.

## Later: explore connected workflows

- Evaluate reminders and notifications with user research.
- Explore calendar, bank, retailer, or booking integrations only where users identify repeated manual work.
- Consider multi-currency support after validating the need and conversion rules.

## Gates before expanding scope

1. Both members can complete the core flows without a developer helping.
2. A privacy review confirms that private data is not exposed through dashboards, reports, or joins.
3. Grocery orders and investment contributions remain consistent under retries and network failure.
