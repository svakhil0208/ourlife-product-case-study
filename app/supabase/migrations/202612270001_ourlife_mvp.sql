-- Simplified MVP additions for the existing OurLife schema.
-- No existing table, household, account, policy, or record is recreated.
begin;

alter table public.money_transactions
  add column if not exists is_recurring boolean not null default false,
  add column if not exists trip_id uuid references public.trips(id) on delete set null;

alter table public.investment_holdings
  add column if not exists investment_start_date date;

alter table public.trips
  add column if not exists status text not null default 'planned';

alter table public.grocery_items
  add column if not exists notes text;

do $$ begin
  if not exists (select 1 from pg_constraint where conname='trips_status_check' and conrelid='public.trips'::regclass) then
    alter table public.trips add constraint trips_status_check check (status in ('planned','ongoing','completed'));
  end if;
end $$;

create index if not exists money_transactions_trip_date_idx on public.money_transactions(trip_id, transaction_date desc) where trip_id is not null;
create index if not exists health_logs_owner_date_idx on public.health_logs(owner_id, logged_at desc);
create index if not exists grocery_items_list_pending_idx on public.grocery_items(list_id, is_purchased, created_at desc);
create unique index if not exists grocery_items_money_transaction_unique on public.grocery_items(money_transaction_id) where money_transaction_id is not null;

-- Atomic, repeat-safe grocery order recording. Row locking ensures a reopened
-- or concurrently submitted order edits the existing expense instead of adding one.
create or replace function public.record_grocery_order(p_item_id uuid, p_amount numeric, p_purchase_date date)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare item_row public.grocery_items%rowtype; tx_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if p_amount <= 0 then raise exception 'Order expense must be greater than zero'; end if;
  select * into item_row from public.grocery_items where id=p_item_id for update;
  if not found then raise exception 'Grocery item not found'; end if;
  if not public.is_household_member(item_row.household_id) then raise exception 'Household membership required'; end if;
  if item_row.visibility <> 'shared' and item_row.owner_id <> auth.uid() then raise exception 'This grocery item is private'; end if;
  if item_row.money_transaction_id is not null then
    update public.money_transactions set amount=p_amount, transaction_date=coalesce(p_purchase_date,current_date), updated_at=now()
      where id=item_row.money_transaction_id returning id into tx_id;
  end if;
  if tx_id is null then
    insert into public.money_transactions(household_id,owner_id,visibility,transaction_type,amount,category,description,transaction_date)
    values(item_row.household_id,auth.uid(),'shared','expense',p_amount,'Groceries',item_row.name,coalesce(p_purchase_date,current_date))
    returning id into tx_id;
  end if;
  update public.grocery_items set is_purchased=true, price=p_amount, purchased_at=coalesce(p_purchase_date,current_date)::timestamptz, money_transaction_id=tx_id where id=p_item_id;
  return tx_id;
end $$;
revoke all on function public.record_grocery_order(uuid,numeric,date) from public;
grant execute on function public.record_grocery_order(uuid,numeric,date) to authenticated;

-- A contribution and its holding total are committed together.
create or replace function public.add_investment_contribution(p_holding_id uuid, p_amount numeric, p_contribution_date date, p_notes text default null)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare holding_row public.investment_holdings%rowtype; contribution_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if p_amount <= 0 then raise exception 'Contribution must be greater than zero'; end if;
  select * into holding_row from public.investment_holdings where id=p_holding_id for update;
  if not found then raise exception 'Investment not found'; end if;
  if not public.is_household_member(holding_row.household_id) then raise exception 'Household membership required'; end if;
  if holding_row.visibility <> 'shared' and holding_row.owner_id <> auth.uid() then raise exception 'This investment is private'; end if;
  insert into public.investment_contributions(holding_id,household_id,owner_id,visibility,amount,contribution_date,notes)
  values(holding_row.id,holding_row.household_id,holding_row.owner_id,holding_row.visibility,p_amount,coalesce(p_contribution_date,current_date),p_notes)
  returning id into contribution_id;
  update public.investment_holdings set invested_amount=invested_amount+p_amount, updated_at=now() where id=holding_row.id;
  return contribution_id;
end $$;
revoke all on function public.add_investment_contribution(uuid,numeric,date,text) from public;
grant execute on function public.add_investment_contribution(uuid,numeric,date,text) to authenticated;

commit;
