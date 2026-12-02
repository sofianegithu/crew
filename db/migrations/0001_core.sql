-- Crew Phase 1 - core schema
-- Every tenant table carries agency_id and is RLS-protected (0002_rls.sql).

create extension if not exists pgcrypto;

-- ============ agencies & members ============
create table if not exists public.agencies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan text not null default 'pilot',
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('manager','employee')),
  display_name text not null default '',
  email text not null default '',
  created_at timestamptz not null default now(),
  unique (agency_id, user_id)
);
create index if not exists members_user_idx on public.members(user_id);
create index if not exists members_agency_idx on public.members(agency_id);

create table if not exists public.agency_invites (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  email text not null,
  role text not null default 'employee' check (role in ('manager','employee')),
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  invited_by uuid references public.members(id),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============ projects ============
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  name text not null,
  event_type text not null default 'general',
  status text not null default 'active' check (status in ('active','archived')),
  credit_cap numeric(12,2),
  created_by uuid references public.members(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_agency_idx on public.projects(agency_id);

create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  department text,
  added_by uuid references public.members(id),
  created_at timestamptz not null default now(),
  primary key (project_id, member_id)
);

-- ============ model registry & agents ============
create table if not exists public.model_registry (
  id text primary key,             -- e.g. "openrouter:meta-llama/llama-3.3-70b-instruct:free"
  provider text not null,
  model_id text not null,
  label text not null,
  tier text not null check (tier in ('economy','balanced','premium')),
  input_usd_per_mtok numeric(12,6) not null default 0,
  output_usd_per_mtok numeric(12,6) not null default 0,
  credit_markup numeric(6,3) not null default 1.5,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  department text not null check (department in ('creative','budget','runofshow','clientcomms','boss','custom')),
  instructions text not null default '',
  model_id text not null references public.model_registry(id),
  is_starter boolean not null default false,
  created_by uuid references public.members(id),
  created_at timestamptz not null default now()
);
create index if not exists agents_project_idx on public.agents(project_id);

-- ============ shared project memory ============
create table if not exists public.memory_items (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  type text not null check (type in ('brief','budget_line','vendor','timeline','feedback','note')),
  title text not null,
  content jsonb not null default '{}'::jsonb,
  version int not null default 1,
  updated_by_member uuid references public.members(id),
  updated_by_agent uuid references public.agents(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists memory_project_idx on public.memory_items(project_id, type);

create table if not exists public.memory_item_versions (
  id bigint generated always as identity primary key,
  item_id uuid not null references public.memory_items(id) on delete cascade,
  version int not null,
  title text not null,
  content jsonb not null,
  changed_by_member uuid references public.members(id),
  changed_by_agent uuid references public.agents(id),
  change_summary text,
  changed_at timestamptz not null default now(),
  unique (item_id, version)
);

-- ============ team room event log ============
create table if not exists public.events (
  id bigint generated always as identity primary key,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  kind text not null check (kind in ('message','agent_output','card','memory_change','system','handoff')),
  author_member uuid references public.members(id),
  author_agent uuid references public.agents(id),
  department text,
  body text not null default '',
  mentions jsonb not null default '[]'::jsonb,   -- ["agent:<uuid>", "member:<uuid>"]
  citations jsonb not null default '[]'::jsonb,  -- [memory_item uuid]
  card_id uuid,
  model_id text,
  credits numeric(12,4),
  created_at timestamptz not null default now()
);
create index if not exists events_project_idx on public.events(project_id, id desc);

-- ============ boss agent cards ============
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  kind text not null check (kind in ('decision','risk','idea')),
  department text,
  severity text check (severity in ('low','medium','high')),
  title text not null,
  body text not null default '',
  options jsonb not null default '[]'::jsonb,        -- [{label, detail}]
  recommendation text,
  status text not null default 'open' check (status in ('open','approved','revised','dismissed','accepted')),
  owner_member uuid references public.members(id),
  created_by_agent uuid references public.agents(id),
  created_by_member uuid references public.members(id),
  decided_by uuid references public.members(id),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists cards_project_idx on public.cards(project_id, status);
alter table public.events add constraint events_card_fk foreign key (card_id) references public.cards(id) on delete set null;

-- ============ runs (agent metering) ============
create table if not exists public.runs (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  agent_id uuid references public.agents(id) on delete set null,
  trigger_event_id bigint,
  model_id text,
  status text not null default 'queued' check (status in ('queued','running','done','failed','blocked_cap','blocked_loop')),
  tokens_in int not null default 0,
  tokens_out int not null default 0,
  cost_usd numeric(12,6) not null default 0,
  credits_charged numeric(12,4) not null default 0,
  error text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists runs_project_idx on public.runs(project_id, created_at desc);
create index if not exists runs_agent_idx on public.runs(agent_id, created_at desc);

-- ============ credits ============
create table if not exists public.credit_balances (
  agency_id uuid primary key references public.agencies(id) on delete cascade,
  balance numeric(12,2) not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_ledger (
  id bigint generated always as identity primary key,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  run_id uuid references public.runs(id) on delete set null,
  kind text not null check (kind in ('grant','purchase','reserve','settle','release','adjustment')),
  amount numeric(12,4) not null,          -- signed; negative = spend/hold
  balance_after numeric(12,2) not null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists ledger_agency_idx on public.credit_ledger(agency_id, id desc);

-- Append-only: no updates or deletes ever.
revoke update, delete on public.credit_ledger from public;
revoke update, delete on public.credit_ledger from authenticated;
revoke update, delete on public.credit_ledger from anon;

-- ============ background job queue ============
create table if not exists public.jobs (
  id bigint generated always as identity primary key,
  kind text not null,                      -- 'agent_run' | 'boss_tick'
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued','running','done','failed')),
  attempts int not null default 0,
  run_after timestamptz not null default now(),
  locked_at timestamptz,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists jobs_drain_idx on public.jobs(status, run_after) where status = 'queued';

-- ============ credit functions (service role only) ============
create or replace function public.reserve_credits(p_agency uuid, p_project uuid, p_amount numeric, p_run uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_balance numeric;
begin
  insert into public.credit_balances(agency_id, balance) values (p_agency, 0)
  on conflict (agency_id) do nothing;
  select balance into v_balance from public.credit_balances where agency_id = p_agency for update;
  if v_balance < p_amount then
    return false;
  end if;
  update public.credit_balances set balance = balance - p_amount, updated_at = now() where agency_id = p_agency;
  insert into public.credit_ledger(agency_id, project_id, run_id, kind, amount, balance_after, note)
  values (p_agency, p_project, p_run, 'reserve', -p_amount, v_balance - p_amount, 'reserve for agent run');
  return true;
end $$;

create or replace function public.settle_credits(p_agency uuid, p_project uuid, p_reserved numeric, p_actual numeric, p_run uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_balance numeric; v_delta numeric;
begin
  v_delta := p_reserved - p_actual;   -- positive delta = refund unused reservation
  select balance into v_balance from public.credit_balances where agency_id = p_agency for update;
  if v_balance is null then v_balance := 0; end if;
  update public.credit_balances set balance = balance + v_delta, updated_at = now() where agency_id = p_agency;
  insert into public.credit_ledger(agency_id, project_id, run_id, kind, amount, balance_after, note)
  values (p_agency, p_project, p_run, 'settle', v_delta, v_balance + v_delta,
          'settle run: reserved ' || p_reserved || ', actual ' || p_actual);
end $$;

create or replace function public.grant_credits(p_agency uuid, p_amount numeric, p_kind text, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare v_balance numeric;
begin
  insert into public.credit_balances(agency_id, balance) values (p_agency, 0)
  on conflict (agency_id) do nothing;
  select balance into v_balance from public.credit_balances where agency_id = p_agency for update;
  update public.credit_balances set balance = balance + p_amount, updated_at = now() where agency_id = p_agency;
  insert into public.credit_ledger(agency_id, kind, amount, balance_after, note)
  values (p_agency, p_kind, p_amount, v_balance + p_amount, p_note);
end $$;

-- Project spend vs cap
create or replace function public.project_spend(p_project uuid)
returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(sum(r.credits_charged), 0) from public.runs r
  where r.project_id = p_project and r.status = 'done';
$$;

-- ============ seed: model registry (Cloudflare Workers AI free allocation to start) ============
insert into public.model_registry (id, provider, model_id, label, tier, input_usd_per_mtok, output_usd_per_mtok, credit_markup)
values
  ('cfai:@cf/meta/llama-3.1-8b-instruct', 'cfai', '@cf/meta/llama-3.1-8b-instruct', 'Llama 3.1 8B (free)', 'economy', 0, 0, 1.5),
  ('cfai:@cf/meta/llama-3.3-70b-instruct-fp8-fast', 'cfai', '@cf/meta/llama-3.3-70b-instruct-fp8-fast', 'Llama 3.3 70B (free)', 'balanced', 0, 0, 1.5),
  ('cfai:@cf/mistral/mistral-7b-instruct-v0.1', 'cfai', '@cf/mistral/mistral-7b-instruct-v0.1', 'Mistral 7B (free)', 'premium', 0, 0, 1.5)
on conflict (id) do nothing;
