-- Web search usage per workspace (daily plan caps) and globally (monthly free-tier cap). No query text is stored.
create table if not exists public.web_search_log (
  id bigserial primary key,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  provider text not null,
  results int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists web_search_log_agency_idx on public.web_search_log(agency_id, created_at desc);
create index if not exists web_search_log_created_idx on public.web_search_log(created_at desc);
alter table public.web_search_log enable row level security;
-- no policies: service role only
