-- Newer Supabase projects no longer grant table access to the API roles automatically,
-- so every request failed with 42501 "permission denied". Grant it explicitly; RLS still decides which rows.
grant usage on schema public to anon, authenticated, service_role;

-- The server (secret key) does all booking and admin writes.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Logged-in users: admin policies require TOTP and an admins row.
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Visitors: only what the public policies allow.
grant select on public.posts, public.consultation_types to anon;
