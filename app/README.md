# OurLife app source

This folder contains a copy of the existing Expo app source and the additive Supabase migration used by the prototype. It intentionally excludes the author’s `.env`, local build output, Expo cache, and `node_modules`.

## Local run prerequisites

1. Install Node.js and run `npm install` in this folder.
2. Create `.env` from `.env.example` and add a Supabase URL and publishable/anon key for a project you control.
3. Provision the existing OurLife base schema first. The included migration only adds columns, indexes, and functions to the existing `money_transactions`, `investment_holdings`, `trips`, and `grocery_items` tables. It is not a full schema bootstrap.
4. Start the Expo app with `npx expo start`.

Do not use a service-role key in the mobile client. Do not use the author’s personal Supabase project for a public demo.

## Backend migration

`supabase/migrations/202612270001_ourlife_mvp.sql` is an additive migration. It preserves existing tables and RLS policies. Review the current schema and test against a non-production Supabase project before applying it anywhere else.
