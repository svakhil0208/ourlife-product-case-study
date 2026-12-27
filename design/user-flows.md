# User flows

## Record a transaction

```mermaid
flowchart TD
  A[Open Money] --> B[Choose Income or Expense]
  B --> C[Enter amount, category, date, description]
  C --> D[Choose Private or Shared]
  D --> E[Save to money_transactions]
  E --> F{Supabase accepts write?}
  F -- yes --> G[Refresh visible transaction list]
  F -- no --> H[Show save error]
```

## Add an investment contribution

```mermaid
flowchart TD
  A[Open an existing holding] --> B[Enter amount, date, optional notes]
  B --> C[Call add_investment_contribution RPC]
  C --> D{Owner or shared household access?}
  D -- no --> E[Reject]
  D -- yes --> F[Insert contribution and increment holding total atomically]
  F --> G[Refresh holding values]
```

## Order a grocery item

```mermaid
flowchart TD
  A[Choose pending item] --> B[Enter order total and purchase date]
  B --> C[Call record_grocery_order RPC]
  C --> D[Lock grocery item]
  D --> E{Existing linked transaction?}
  E -- yes --> F[Update linked Money expense]
  E -- no --> G[Create one shared Money expense]
  F --> H[Mark ordered and store link]
  G --> H
```

## Review private health data

```mermaid
flowchart LR
  A[Signed-in member] --> B[Health screen]
  B --> C[Owner-filtered query]
  C --> D[RLS applies again]
  D --> E[Own private checklist and measures]
```
