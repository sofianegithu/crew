-- 0005: scheduled job drain.
-- Keeps agents working even when no team room is open: pg_cron calls the
-- worker's protected /api/jobs/drain endpoint every minute via pg_net.
-- Secrets are NOT in this file. After applying, insert once via SQL editor:
--   insert into public.app_config (key, value) values
--     ('drain_url', 'https://<your-worker-host>/api/jobs/drain'),
--     ('drain_secret', '<same value as the worker DRAIN_SECRET secret>');

create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.app_config (
  key text primary key,
  value text not null
);
alter table public.app_config enable row level security;
-- no policies: only the service role (and cron, running as postgres) can read it

create or replace function public.drain_jobs_http() returns void
language plpgsql
as $$
declare
  v_url text;
  v_secret text;
begin
  select value into v_url from public.app_config where key = 'drain_url';
  select value into v_secret from public.app_config where key = 'drain_secret';
  if v_url is null or v_secret is null then
    return;
  end if;
  perform net.http_post(
    url := v_url,
    headers := jsonb_build_object('content-type', 'application/json', 'x-drain-secret', v_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 5000
  );
end;
$$;

do $$
begin
  if not exists (select 1 from cron.job where jobname = 'crew-drain-jobs') then
    perform cron.schedule('crew-drain-jobs', '* * * * *', 'select public.drain_jobs_http()');
  end if;
end;
$$;
