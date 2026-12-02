-- BYO provider keys: an agency's own LLM provider credentials for self-host use.
create table if not exists public.provider_keys (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  provider text not null,
  api_key text not null,
  base_url text not null default '',
  status text not null default 'untested', -- 'untested' | 'ok' | 'failed'
  last_tested_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, provider)
);
alter table public.provider_keys enable row level security;
-- Keys are credentials: managers only. API routes mask api_key on read.
create policy provider_keys_manager_all on public.provider_keys
  for all using (public.is_manager(agency_id)) with check (public.is_manager(agency_id));
