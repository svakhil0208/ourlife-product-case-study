# Design decisions

## Five stable destinations

The primary navigation is Home, Money, Health, Trips, and Groceries. These map to the four repeated jobs plus a lightweight household overview. The former “More” and template Explore areas are not part of the product’s primary story.

## One task per module

- Money separates transactions from holdings and contributions.
- Health puts today’s checklist first and treats measures as a separate profile task.
- Trips keeps creation small and moves checklist and expense details to the selected trip.
- Groceries separates pending and ordered items and asks for the total only when ordering.

## Privacy is visible in data behavior

The client writes an owner ID and visibility on records. Shared visibility does not erase ownership. Dashboards query through Supabase RLS and only sum the rows returned to the signed-in account.

## Avoid duplicate financial records

Grocery expense creation is handled by an RPC that locks the item and stores a transaction link. Contributions are handled by an RPC that writes the contribution and updates its holding in the same database transaction.

## Deliberate trade-offs

- A recurring income flag keeps the initial form small; it does not create future transactions.
- A simple trip status replaces itinerary and booking complexity.
- A yes/no health checklist prioritises quick daily capture; it does not cover a full health tracking product.
- Shared-expense custom allocation is absent, so the current Money workflow does not fully meet the intended household-finance experience.

## Visual direction

The prototype uses a dark background, restrained warm accent, rounded surfaces, and a small number of list and summary components. These are implementation choices, not results of usability testing.
