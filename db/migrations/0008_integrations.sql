-- Channel connectors: Gmail, Slack, WhatsApp etc. via Composio (free tier first)
create table if not exists public.integrations (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  provider text not null,                 -- 'gmail' | 'slack' | 'whatsapp'
  status text not null default 'pending', -- 'pending' | 'active' | 'error' | 'revoked'
  account_label text not null default '', -- e.g. the connected email address
  external_account_id text not null default '', -- provider-side connected account id
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, provider, account_label)
);
alter table public.integrations enable row level security;

create policy integrations_member_read on public.integrations
  for select using (public.member_of(agency_id));
create policy integrations_manager_write on public.integrations
  for all using (public.is_manager(agency_id)) with check (public.is_manager(agency_id));

-- Routing rules: which channel traffic lands in which project
create table if not exists public.integration_routes (
  id uuid primary key default gen_random_uuid(),
  integration_id uuid not null references public.integrations(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  match text not null, -- domain or address, lowercase, e.g. 'acme.com' or 'client@acme.com'
  created_at timestamptz not null default now(),
  unique (integration_id, match)
);
alter table public.integration_routes enable row level security;

create policy routes_member_read on public.integration_routes
  for select using (
    exists (select 1 from public.integrations i where i.id = integration_id and public.member_of(i.agency_id))
  );
create policy routes_manager_write on public.integration_routes
  for all using (
    exists (select 1 from public.integrations i where i.id = integration_id and public.is_manager(i.agency_id))
  ) with check (
    exists (select 1 from public.integrations i where i.id = integration_id and public.is_manager(i.agency_id))
  );
