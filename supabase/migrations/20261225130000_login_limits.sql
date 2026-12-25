-- Login protection: an admin session ends 7 days after login, and five failed logins lock the account.

-- Stops here if the project does not allow reading the sessions; nobody could log in otherwise.
select 1 from auth.sessions limit 1;

-- True only for an admin who has passed TOTP (aal2) and logged in within the last 7 days. Every admin policy uses it.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.admins where user_id = auth.uid())
     and exists (
       select 1 from auth.sessions
       where id = (auth.jwt() ->> 'session_id')::uuid and user_id = auth.uid() and created_at > now() - interval '7 days');
$$;

-- Failed logins per account ("email:…") and per visitor ("ip:…"). Only the server uses it.
-- To unlock an account at once: delete from public.login_attempts where key = 'email:adres@example.com';
create table public.login_attempts (
  key text primary key,
  failures int not null,
  last_at timestamptz not null default now()
);
alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;
grant all on public.login_attempts to service_role;

-- Counts an attempt before it is checked, so parallel guesses cannot slip past the limit. False = locked.
-- A lock ends 30 minutes after the last counted attempt; attempts made while locked do not extend it.
create function public.login_attempt(k text, max_failures int) returns boolean
language plpgsql set search_path = public as $$
begin
  delete from login_attempts where last_at < now() - interval '30 minutes';
  insert into login_attempts as a (key, failures) values (k, 1)
    on conflict (key) do update set failures = a.failures + 1, last_at = now() where a.failures < max_failures;
  return found;
end $$;

-- The attempt turned out right: take back its count, but keep earlier failures.
create function public.login_attempt_ok(k text) returns void
language sql set search_path = public as $$
  update login_attempts set failures = failures - 1 where key = k and failures > 0;
$$;

revoke all on function public.login_attempt(text, int), public.login_attempt_ok(text) from public, anon, authenticated;
grant execute on function public.login_attempt(text, int), public.login_attempt_ok(text) to service_role;
