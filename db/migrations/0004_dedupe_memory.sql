-- Collapse accidental duplicate memory items (same project, type, title) keeping the newest,
-- then stop new duplicates at the app layer (runner updates in place).
delete from public.memory_items a
using public.memory_items b
where a.project_id = b.project_id
  and a.type = b.type
  and lower(a.title) = lower(b.title)
  and a.updated_at < b.updated_at;
