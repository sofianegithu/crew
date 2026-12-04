-- Stripe billing: subscription state on the agency, plus an idempotency table for webhook events.
alter table public.agencies
  add column if not exists stripe_customer_id text,
  add column if not exists stripe_subscription_id text,
  add column if not exists plan_status text,
  add column if not exists plan_period_end timestamptz;

create unique index if not exists agencies_stripe_customer_idx on public.agencies(stripe_customer_id) where stripe_customer_id is not null;

create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);
alter table public.stripe_events enable row level security;
-- no policies: service role only
