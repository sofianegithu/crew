-- Budget alerts: one row per (scope, period, level) so each threshold alerts once.
create table if not exists public.budget_alerts (
  id bigserial primary key,
  scope text not null check (scope in ('day','month')),
  period text not null,            -- '2026-12-04' or '2026-12'
  level text not null,             -- '70%','90%','exceeded'
  usd numeric not null,
  budget_usd numeric not null,
  emailed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (scope, period, level)
);
alter table public.budget_alerts enable row level security;
-- no policies: service role only

-- Runs every 15 minutes; calls the Worker's alert route with the shared secret (same pattern as the drain cron).
create or replace function public.budget_check_http() returns void
language plpgsql security definer set search_path = public as $$
declare v_url text; v_secret text;
begin
  select value into v_url from public.app_config where key = 'drain_url';
  select value into v_secret from public.app_config where key = 'drain_secret';
  if v_url is null or v_secret is null then return; end if;
  perform net.http_post(
    url := replace(v_url, '/api/jobs/drain', '/api/admin/budget-check'),
    headers := jsonb_build_object('x-drain-secret', v_secret, 'content-type', 'application/json'),
    body := '{}'::jsonb,
    timeout_milliseconds := 8000
  );
end $$;
do $$ begin
  if not exists (select 1 from cron.job where jobname = 'crew-budget-check') then
    perform cron.schedule('crew-budget-check', '*/15 * * * *', 'select public.budget_check_http()');
  end if;
end $$;
