-- Fix: BEFORE INSERT trigger inserted into memory_item_versions before the
-- memory_items row existed, violating the FK. Split into AFTER INSERT for the
-- initial version and BEFORE UPDATE for subsequent versions.
drop trigger if exists memory_versioning on public.memory_items;

create or replace function public.memory_version_insert_trigger()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.memory_item_versions(item_id, version, title, content, changed_by_member, changed_by_agent, change_summary)
  values (new.id, 1, new.title, new.content, new.updated_by_member, new.updated_by_agent, 'created');
  return new;
end $$;

create or replace function public.memory_version_update_trigger()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.content is distinct from old.content or new.title is distinct from old.title then
    new.version := old.version + 1;
    new.updated_at := now();
    insert into public.memory_item_versions(item_id, version, title, content, changed_by_member, changed_by_agent, change_summary)
    values (new.id, new.version, new.title, new.content, new.updated_by_member, new.updated_by_agent, 'updated');
  end if;
  return new;
end $$;

create trigger memory_versioning_ins after insert on public.memory_items
for each row execute function public.memory_version_insert_trigger();

create trigger memory_versioning_upd before update on public.memory_items
for each row execute function public.memory_version_update_trigger();
