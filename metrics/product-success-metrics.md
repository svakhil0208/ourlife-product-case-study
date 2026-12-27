# Product success metrics

All metrics below are **proposed measurement ideas**, not observed results or targets. Establish baselines and thresholds only after recruiting consenting test households and defining event instrumentation.

| Metric | Proposed definition | Why it matters | Guardrail |
| --- | --- | --- | --- |
| Activation | Share of new households that create one shared record and one private record within seven days | Tests whether the private/shared model is understandable | Do not count a household as activated by signup alone |
| Weekly active household | Household with at least one meaningful member action in a rolling seven-day window | Measures repeat coordination activity | Count distinct households, not only individual sessions |
| Expense tracking adoption | Active households logging at least one expense during a calendar month | Tests Money capture value | Separate private and shared expense counts; do not expose row details in analytics |
| Investment tracking engagement | Share of households with a holding created or contribution entered in a month | Tests a less frequent, high-value workflow | Distinguish holdings from new contributions |
| Health checklist completion | Median completed items per active member-day and percentage of active days with any completion | Measures routine consistency | Keep health event analytics private/minimised and opt-in |
| Grocery list completion | Share of grocery lists with at least one item marked ordered and linked to one expense | Tests end-to-end list usefulness | Monitor duplicate linked expenses and failed RPCs |
| Shared-record reliability | Successful shared writes divided by attempted shared writes | Tests cross-member collaboration quality | Track RLS denials separately from transient network errors |

## Measurement approach

Start with privacy-reviewed, aggregate event counts. Do not log transaction descriptions, health values, destination details, or grocery item names in analytics. Verify event definitions with test scenarios before using them in a portfolio claim.
