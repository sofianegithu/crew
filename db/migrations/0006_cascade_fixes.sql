-- 0006: make agency/project deletion work end to end.
-- Author columns on content tables were plain FKs (NO ACTION), so deleting an
-- agency failed once any content referenced a member or agent. Re-create those
-- FKs as ON DELETE SET NULL; the columns are all nullable already.

do $$
declare
  t record;
begin
  for t in
    select * from (values
      ('agency_invites', 'invited_by', 'members'),
      ('projects', 'created_by', 'members'),
      ('project_members', 'added_by', 'members'),
      ('agents', 'created_by', 'members'),
      ('memory_items', 'updated_by_member', 'members'),
      ('memory_items', 'updated_by_agent', 'agents'),
      ('memory_item_versions', 'changed_by_member', 'members'),
      ('memory_item_versions', 'changed_by_agent', 'agents'),
      ('events', 'author_member', 'members'),
      ('events', 'author_agent', 'agents'),
      ('cards', 'owner_member', 'members'),
      ('cards', 'created_by_agent', 'agents'),
      ('cards', 'created_by_member', 'members'),
      ('cards', 'decided_by', 'members')
    ) as v(tbl, col, reftbl)
  loop
    execute format('alter table public.%I drop constraint if exists %I', t.tbl, t.tbl || '_' || t.col || '_fkey');
    execute format('alter table public.%I add constraint %I foreign key (%I) references public.%I(id) on delete set null',
      t.tbl, t.tbl || '_' || t.col || '_fkey', t.col, t.reftbl);
  end loop;
end;
$$;
