-- Capacity guards: model registry cleanup, DeepSeek, usage helpers, signup log.

-- Cloudflare retired these (error 5028). Keep the rows so history stays valid, but never route to them.
update public.model_registry set active = false
 where id in ('cfai:@cf/meta/llama-3.1-8b-instruct', 'cfai:@cf/meta/llama-3.1-8b-instruct-fp8', 'cfai:@cf/mistral/mistral-7b-instruct-v0.1');

-- Real list prices so runs.cost_usd tracks actual spend (credits still meter at max(markup, 1 credit per 1k tokens)).
update public.model_registry set input_usd_per_mtok = 0.293, output_usd_per_mtok = 2.253
 where id = 'cfai:@cf/meta/llama-3.3-70b-instruct-fp8-fast';

insert into public.model_registry (id, provider, model_id, label, tier, input_usd_per_mtok, output_usd_per_mtok, credit_markup, active)
values ('deepseek:deepseek-flash', 'deepseek', 'deepseek-flash', 'Standard', 'economy', 0.30, 1.20, 4, true)
on conflict (id) do update set input_usd_per_mtok = excluded.input_usd_per_mtok, output_usd_per_mtok = excluded.output_usd_per_mtok, active = true;

-- Credits an agency has used since 00:00 UTC.
create or replace function public.agency_credits_today(p_agency uuid) returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce(sum(credits_charged), 0) from public.runs
   where agency_id = p_agency and created_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc';
$$;

-- Runs an agency started in the last minute (burst guard).
create or replace function public.agency_runs_last_minute(p_agency uuid) returns integer
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.runs where agency_id = p_agency and created_at >= now() - interval '1 minute';
$$;

-- Workers AI free allocation used today (neurons, estimated from tokens at Cloudflare list rates).
create or replace function public.cfai_neurons_today() returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce(sum(case
      when model_id like 'cfai:@cf/meta/llama-3.3-70b%' then tokens_in * 26668.0 / 1e6 + tokens_out * 204805.0 / 1e6
      when model_id like 'cfai:%' then (tokens_in + tokens_out) * 50.0 / 1e3
      else 0 end), 0)
    from public.runs
   where model_id like 'cfai:%' and created_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc';
$$;

-- Estimated USD spend by provider since the given time (for budget alerts).
create or replace function public.spend_since(p_since timestamptz) returns table(provider text, usd numeric, runs bigint)
language sql stable security definer set search_path = public as $$
  select split_part(model_id, ':', 1), coalesce(sum(cost_usd), 0), count(*) from public.runs
   where created_at >= p_since group by 1;
$$;

-- Signup abuse: one row per new agency created, with the caller's IP hash.
create table if not exists public.signup_log (
  id bigserial primary key,
  ip_hash text not null,
  email_domain text,
  created_at timestamptz not null default now()
);
create index if not exists signup_log_ip_idx on public.signup_log(ip_hash, created_at desc);
alter table public.signup_log enable row level security;
-- no policies: service role only

-- Optional last-resort fallback for the Free plan (off unless ENABLE_NVIDIA_FALLBACK=1 and NVIDIA_API_KEY are set).
insert into public.model_registry (id, provider, model_id, label, tier, input_usd_per_mtok, output_usd_per_mtok, credit_markup, active)
values ('nvidia:nemotron-3-ultra-550b-a55b', 'nvidia', 'nvidia/nemotron-3-ultra-550b-a55b', 'Standard', 'economy', 0, 0, 4, true)
on conflict (id) do nothing;
