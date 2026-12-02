-- Crew Phase 1 - row-level security
-- Helper functions are security definer so policies never recurse into `members`.

create or replace function public.member_of(p_agency uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.agency_id = p_agency and m.user_id = auth.uid());
$$;

create or replace function public.is_manager(p_agency uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.agency_id = p_agency and m.user_id = auth.uid() and m.role = 'manager');
$$;

create or replace function public.member_id_for(p_agency uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select m.id from public.members m where m.agency_id = p_agency and m.user_id = auth.uid() limit 1;
$$;

-- Can the current user see inside this project? Managers: everything in the agency.
-- Employees: only projects they are invited to.
create or replace function public.project_visible(p_agency uuid, p_project uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_manager(p_agency)
    or exists (
      select 1 from public.project_members pm
      join public.members m on m.id = pm.member_id
      where pm.project_id = p_project and m.user_id = auth.uid()
    );
$$;

-- Employee's department within a project (for runs visibility)
create or replace function public.project_department(p_project uuid)
returns text language sql stable security definer set search_path = public as $$
  select pm.department from public.project_members pm
  join public.members m on m.id = pm.member_id
  where pm.project_id = p_project and m.user_id = auth.uid() limit 1;
$$;

alter table public.agencies enable row level security;
alter table public.members enable row level security;
alter table public.agency_invites enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.agents enable row level security;
alter table public.memory_items enable row level security;
alter table public.memory_item_versions enable row level security;
alter table public.events enable row level security;
alter table public.cards enable row level security;
alter table public.runs enable row level security;
alter table public.model_registry enable row level security;
alter table public.credit_balances enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.jobs enable row level security;

-- agencies
create policy agencies_select on public.agencies for select to authenticated using (public.member_of(id));
create policy agencies_update on public.agencies for update to authenticated using (public.is_manager(id)) with check (public.is_manager(id));

-- members
create policy members_select on public.members for select to authenticated using (public.member_of(agency_id));
create policy members_update_mgr on public.members for update to authenticated using (public.is_manager(agency_id)) with check (public.is_manager(agency_id));

-- invites: managers read/create; acceptance goes through a service-role route
create policy invites_select on public.agency_invites for select to authenticated using (public.is_manager(agency_id));
create policy invites_insert on public.agency_invites for insert to authenticated with check (public.is_manager(agency_id));

-- projects
create policy projects_select on public.projects for select to authenticated using (public.project_visible(agency_id, id));
create policy projects_insert on public.projects for insert to authenticated with check (public.is_manager(agency_id));
create policy projects_update on public.projects for update to authenticated using (public.is_manager(agency_id)) with check (public.is_manager(agency_id));

-- project_members
create policy pmembers_select on public.project_members for select to authenticated
  using (public.project_visible((select p.agency_id from public.projects p where p.id = project_id), project_id));
create policy pmembers_insert on public.project_members for insert to authenticated
  with check (public.is_manager((select p.agency_id from public.projects p where p.id = project_id)));
create policy pmembers_delete on public.project_members for delete to authenticated
  using (public.is_manager((select p.agency_id from public.projects p where p.id = project_id)));

-- agents
create policy agents_select on public.agents for select to authenticated using (public.project_visible(agency_id, project_id));
create policy agents_write on public.agents for insert to authenticated with check (public.is_manager(agency_id));
create policy agents_update on public.agents for update to authenticated using (public.is_manager(agency_id)) with check (public.is_manager(agency_id));
create policy agents_delete on public.agents for delete to authenticated using (public.is_manager(agency_id));

-- memory items: readable inside the project; people in the project can add/edit
create policy memory_select on public.memory_items for select to authenticated using (public.project_visible(agency_id, project_id));
create policy memory_insert on public.memory_items for insert to authenticated
  with check (public.project_visible(agency_id, project_id) and updated_by_member = public.member_id_for(agency_id));
create policy memory_update on public.memory_items for update to authenticated
  using (public.project_visible(agency_id, project_id))
  with check (public.project_visible(agency_id, project_id) and updated_by_member = public.member_id_for(agency_id));

create policy memory_versions_select on public.memory_item_versions for select to authenticated
  using (exists (select 1 from public.memory_items mi where mi.id = item_id and public.project_visible(mi.agency_id, mi.project_id)));

-- events: the team room
create policy events_select on public.events for select to authenticated using (public.project_visible(agency_id, project_id));
create policy events_insert on public.events for insert to authenticated
  with check (public.project_visible(agency_id, project_id) and author_member = public.member_id_for(agency_id) and author_agent is null);

-- cards
create policy cards_select on public.cards for select to authenticated using (public.project_visible(agency_id, project_id));
create policy cards_insert on public.cards for insert to authenticated
  with check (public.project_visible(agency_id, project_id) and created_by_member = public.member_id_for(agency_id) and created_by_agent is null);
create policy cards_update_mgr on public.cards for update to authenticated
  using (public.is_manager(agency_id)) with check (public.is_manager(agency_id));

-- runs: managers see all; employees see runs for their department's agents in their projects
create policy runs_select_mgr on public.runs for select to authenticated using (public.is_manager(agency_id));
create policy runs_select_emp on public.runs for select to authenticated
  using (
    public.project_visible(agency_id, project_id)
    and exists (
      select 1 from public.agents a
      where a.id = runs.agent_id and a.department = public.project_department(runs.project_id)
    )
  );

-- model registry: readable by any signed-in user, writable only via service role
create policy registry_select on public.model_registry for select to authenticated using (true);

-- credits: managers only
create policy balances_select on public.credit_balances for select to authenticated using (public.is_manager(agency_id));
create policy ledger_select on public.credit_ledger for select to authenticated using (public.is_manager(agency_id));

-- jobs: service role only (RLS on, no user policies)

-- ============ memory versioning trigger ============
create or replace function public.memory_version_trigger()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.memory_item_versions(item_id, version, title, content, changed_by_member, changed_by_agent, change_summary)
    values (new.id, 1, new.title, new.content, new.updated_by_member, new.updated_by_agent, 'created');
    return new;
  end if;
  if tg_op = 'UPDATE' and (new.content is distinct from old.content or new.title is distinct from old.title) then
    new.version := old.version + 1;
    new.updated_at := now();
    insert into public.memory_item_versions(item_id, version, title, content, changed_by_member, changed_by_agent, change_summary)
    values (new.id, new.version, new.title, new.content, new.updated_by_member, new.updated_by_agent, 'updated');
  end if;
  return new;
end $$;

drop trigger if exists memory_versioning on public.memory_items;
create trigger memory_versioning before insert or update on public.memory_items
for each row execute function public.memory_version_trigger();

-- last-seen state for "changed since you last looked"
create table if not exists public.project_member_state (
  project_id uuid not null references public.projects(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  last_seen_memory_at timestamptz not null default now(),
  last_seen_room_at timestamptz not null default now(),
  primary key (project_id, member_id)
);
alter table public.project_member_state enable row level security;
create policy pms_select on public.project_member_state for select to authenticated
  using (member_id = public.member_id_for((select p.agency_id from public.projects p where p.id = project_id)));
create policy pms_upsert on public.project_member_state for insert to authenticated
  with check (member_id = public.member_id_for((select p.agency_id from public.projects p where p.id = project_id)));
create policy pms_update on public.project_member_state for update to authenticated
  using (member_id = public.member_id_for((select p.agency_id from public.projects p where p.id = project_id)));

-- realtime
do $$
begin
  begin execute 'alter publication supabase_realtime add table public.events'; exception when duplicate_object then null; end;
  begin execute 'alter publication supabase_realtime add table public.cards'; exception when duplicate_object then null; end;
  begin execute 'alter publication supabase_realtime add table public.memory_items'; exception when duplicate_object then null; end;
  begin execute 'alter publication supabase_realtime add table public.agents'; exception when duplicate_object then null; end;
end $$;
