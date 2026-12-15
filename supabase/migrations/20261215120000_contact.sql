-- Contact details the adwokat edits in the panel (Ustawienia). Empty = the default from lib/site.ts.
-- The settings table already has its row, RLS policy and grants (20261214140000_grants.sql).
alter table public.settings
  add column street text,
  add column city text,
  add column phone text,
  add column email text,
  add column hours text;
