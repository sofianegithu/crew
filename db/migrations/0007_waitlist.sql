-- Early-access waitlist (public marketing page)
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  agency text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
-- no policies: service role only; the /api/waitlist route writes with the admin client
