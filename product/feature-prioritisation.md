# Feature prioritisation

## MVP prioritisation model

This case study uses a qualitative value, trust, and effort lens. It does not use customer-derived scores or numeric RICE estimates because no research or usage data is available.

| Priority | Capability | Why now | Current state |
| --- | --- | --- | --- |
| P0 | Authentication and household access | A shared product needs separate accounts and a household boundary | Existing auth and household creation flow; invitation acceptance remains unverified |
| P0 | Private/shared record visibility | Trust is a prerequisite for personal money and health records | Existing RLS is retained; client flows need two-account verification |
| P0 | Money capture and holding history | Financial records are a high-value repeat job | CRUD and contribution path in code; shared allocation is missing |
| P0 | Daily health checklist and personal measures | Creates a fast individual routine without mixing records | Checklist and BMI entry in code; no trends/history UI |
| P1 | Trips and preparation checklist | A small, bounded shared planning workflow | CRUD and checklist in code |
| P1 | Grocery list to Money link | Prevents a common cross-module duplicate | Repeat-safe RPC and UI path in code |
| P2 | Reports and analytics | Valuable after capture is reliable and definitions are trusted | Not implemented as a dedicated reporting area |
| P2 | Integrations and reminders | Could reduce manual work after core workflows are validated | Not implemented |

## Deliberate cuts

The prototype excludes credit-card account tracking, payment-method requirements, booking integrations, itinerary engines, photo memories, notifications, and full reports. These cuts keep the first product surface legible and reduce backend dependencies.

## Open product decision

Shared expense allocation is a material gap. The next product decision should define whether the MVP needs amount and percentage splits at creation, or whether a simpler “shared, unallocated” state is acceptable for the first validation cycle.
