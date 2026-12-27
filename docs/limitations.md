# Known limitations

## Product gaps

- No custom amount/percentage allocation UI for shared expenses despite an existing `transaction_splits` table.
- The Money module has no dedicated Household/Akhil/Krishna filter and cannot select a different private-record owner. RLS correctly prevents one person from reading the other’s private records.
- Recurring income is a flag used by the monthly overview, not a scheduled recurrence engine.
- Health is currently a yes/no daily checklist plus height/weight/BMI entry. There are no weight history charts, numeric health tracker flows, or complete combined health summaries.
- No dedicated reports section, savings and insurance workflows, reminders, notifications, itinerary builder, maps, booking support, or photo memories.
- Invitation acceptance is called by the app, but its backing RPC was not verified as present in the current migration/database.

## Engineering and validation gaps

- No signed-in iPhone/Android end-to-end verification was performed during this work.
- Contribution and grocery RPCs were checked for presence and authenticated execute grants, but not invoked through an authenticated app session.
- No automated test suite, lint setup, or CI workflow is included.
- The additive migration depends on an existing OurLife schema and helper function; a new Supabase project cannot be provisioned from this repo alone.
- Migration changes were applied directly through the existing Supabase SQL Editor. A production-grade migration history workflow is not established in this case study.
- The checked-in assets are not product screenshots. Recruiter-facing screenshots remain to be captured using safe demo data.

## Publication boundary

The repository copy contains no `.env` file. It has an `.env.example` with placeholders. Do not add personal Supabase credentials, household data, financial records, or health records before publication.
