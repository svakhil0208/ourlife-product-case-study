# User journeys

These journeys describe the intended experience. They are based on the prototype’s current screens and are not validated research findings.

## Add a private expense

1. Member opens Money and chooses to add a transaction.
2. Member enters amount, category, date, description, and expense type.
3. Member chooses private or shared visibility.
4. The app saves the row to `money_transactions` with the signed-in member as owner.
5. The list refreshes; Home reflects the record only if it is visible to the signed-in member.

**Current limitation:** Shared expenses cannot yet be allocated by amount or percentage.

## Add an investment and a later contribution

1. Member creates one holding with category, invested amount, current value, and start date.
2. When more money is invested, member selects that holding and records a contribution.
3. A database function inserts the contribution and updates the holding’s invested total in one transaction.

**Current limitation:** The contribution RPC is present and permission-checked, but the mobile flow has not been verified end-to-end.

## Complete a health check-in

1. Member opens Health and sees default yes/no checklist items.
2. Member toggles items as they complete them.
3. Logs are stored with the signed-in account as owner and private visibility.
4. Member can add height and weight; BMI is calculated from the latest saved values.

**Current limitation:** The screen does not yet provide a weight history chart or custom numeric metric workflow.

## Plan a trip

1. Member adds a shared trip with destination, dates, budget, and status.
2. Either household member can add or update checklist items where RLS permits.
3. A trip expense is saved as a Money transaction with the trip ID.

## Order groceries

1. Either member adds or edits an item in the shared grocery list.
2. When ordered, the member enters the order total and purchase date.
3. The RPC locks the item, creates or updates its linked Money expense, and marks the item ordered.
4. The item moves to Ordered and the linked expense appears in Money.

**Current limitation:** The RPC and schema were applied, but this journey has not been verified through two signed-in device sessions.
