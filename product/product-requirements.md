# Product requirements

Status labels refer to the current prototype: **Implemented in code**, **Partial**, or **Not implemented**. “Implemented in code” does not mean verified end-to-end on two devices.

## Home

| Requirement | Acceptance criteria | Status |
| --- | --- | --- |
| Show a household overview | Display visible current-month income/expenses, portfolio value, health check-ins, open trips, and pending groceries | Implemented in code; no signed-in mobile E2E verification |
| Offer household and person scopes | Scope changes update totals using rows visible to the current account | Partial; person selection depends on accessible profile rows and cannot expose another account’s private rows |

## Money

| Requirement | Acceptance criteria | Status |
| --- | --- | --- |
| Record income and expenses | Required amount, category, date, and type persist and reappear in the list | Implemented in code; no signed-in mobile E2E verification |
| Mark monthly income | A recurring flag can be recorded and included in the dashboard’s monthly income calculation | Partial; no monthly transaction generation or recurrence editor |
| Track investment holdings | Save name, category, invested total, market value, start date, notes, owner, and visibility | Implemented in code |
| Add a contribution | A contribution record and holding invested total update atomically | Implemented in database; RPC existence and grants verified, app invocation not end-to-end verified |
| Allocate shared expense | User can assign amount or percentage across household members and see allocation summaries | Not implemented |

## Health

| Requirement | Acceptance criteria | Status |
| --- | --- | --- |
| Complete daily checklist | Each yes/no item can be checked and unchecked for the current day | Implemented in code; account-level behavior not E2E verified |
| Add checklist item | New item is private to the signed-in account and appears in the list | Implemented in code |
| Save height and weight | Measurements persist by owner; BMI is calculated from the latest available values | Implemented in code |
| Review history and trends | Show measurements over time and useful health reports | Not implemented |
| Track custom numeric health metrics | Support quantity and numeric target entry | Not implemented; existing schema can describe item types, but current screen is yes/no focused |

## Trips

| Requirement | Acceptance criteria | Status |
| --- | --- | --- |
| Create shared trip | Save name, destination, dates, budget, status, and notes | Implemented in code |
| Manage checklist | Add an item and update completion state | Implemented in code |
| Link trip expense | Expense has a trip link and appears in Money | Implemented in code; no app E2E verification |

## Groceries

| Requirement | Acceptance criteria | Status |
| --- | --- | --- |
| Maintain a shared list | Add, edit, and delete a named item with quantity and notes | Implemented in code |
| Mark an item ordered | Store order total and date and link one Money expense | Implemented in code and RPC; no app E2E verification |
| Prevent duplicate order expense | Repeated RPC call for the same item updates the linked transaction | Implemented in database function; concurrency behavior not load-tested |

## Non-functional requirements

- Preserve RLS on existing data tables: the migration does not disable RLS or replace policies.
- Keep money display in INR for this prototype.
- Show loading, empty, and error states on core screens where implemented.
- Avoid storing a Supabase service-role credential in the client.
