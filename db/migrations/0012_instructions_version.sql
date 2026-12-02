-- Agents keep a version counter on their instructions so self-tuning is auditable.
alter table public.agents add column if not exists instructions_version int not null default 1;
