-- Rich agent responses: structured blocks attached to room events.
alter table public.events add column if not exists blocks jsonb;
