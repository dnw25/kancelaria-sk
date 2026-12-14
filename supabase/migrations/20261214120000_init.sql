-- Initial schema: docs/design-spec.md §14, docs/implementation-plan.md Phase 3.
-- Times are timestamptz; the UI always shows Europe/Warsaw.

-- Who may use the admin panel. Sign-ups are disabled in Supabase; the adwokat's user id is inserted by hand.
create table public.admins (
  user_id uuid primary key
);

-- True only for an admin who has passed TOTP (aal2). Every admin policy uses it.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.admins where user_id = auth.uid());
$$;

create table public.consultation_types (
  id smallint primary key generated always as identity,
  slug text not null unique,
  name text not null,
  duration_min int not null check (duration_min > 0),
  buffer_min int not null default 15 check (buffer_min >= 0),
  mode text not null check (mode in ('office', 'phone')),
  active boolean not null default true
);

-- Weekly schedule. weekday: 0 = Sunday … 6 = Saturday (as JS getDay and Postgres dow).
create table public.availability_rules (
  id smallint primary key generated always as identity,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null check (end_time > start_time)
);

-- One-off changes: block a whole day (no times), block some hours, or add extra hours.
create table public.availability_exceptions (
  id bigint primary key generated always as identity,
  date date not null,
  start_time time,
  end_time time,
  kind text not null check (kind in ('block', 'extra')),
  note text,
  check ((start_time is null and end_time is null and kind = 'block') or (start_time is not null and end_time > start_time))
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  type_id smallint not null references public.consultation_types (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'declined', 'cancelled', 'expired', 'done', 'no_show')),
  area text,
  name text not null,
  phone text not null,
  email text not null,
  opposing_party text,
  note text check (char_length(note) <= 500),
  internal_note text,
  manage_token_hash text not null unique,
  created_at timestamptz not null default now(),
  -- No two active bookings may overlap (stronger than a unique start time: covers 30 and 60 min types).
  constraint bookings_no_overlap exclude using gist (tstzrange(starts_at, ends_at) with &&)
    where (status in ('pending', 'confirmed'))
);
create index bookings_starts_at_idx on public.bookings (starts_at);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('aktualnosc', 'notatka')),
  area text, -- practice-area slug for notes (content/areas.ts)
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  body_json jsonb not null default '{}'::jsonb,
  legal_state_date date,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  published_at timestamptz,
  updated_at timestamptz not null default now()
);
create index posts_published_idx on public.posts (published_at desc) where status in ('published', 'scheduled');

-- Singleton row.
create table public.settings (
  id boolean primary key default true check (id),
  min_notice_hours int not null default 24,
  max_weeks_ahead int not null default 8,
  pending_expiry_hours int not null default 48
);

create table public.audit_log (
  id bigint primary key generated always as identity,
  actor uuid,
  action text not null,
  entity text not null,
  entity_id text,
  at timestamptz not null default now()
);

-- Row Level Security: on everywhere. Anyone may read published posts and active consultation types.
-- Everything else belongs to the admin. Public booking writes go through the server with the service role.
alter table public.admins enable row level security;
alter table public.consultation_types enable row level security;
alter table public.availability_rules enable row level security;
alter table public.availability_exceptions enable row level security;
alter table public.bookings enable row level security;
alter table public.posts enable row level security;
alter table public.settings enable row level security;
alter table public.audit_log enable row level security;

create policy "public reads published posts" on public.posts for select to anon, authenticated
  using (status in ('published', 'scheduled') and published_at <= now());
create policy "public reads active types" on public.consultation_types for select to anon, authenticated
  using (active);

create policy "admin all" on public.consultation_types for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.availability_rules for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.availability_exceptions for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.posts for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin reads" on public.audit_log for select to authenticated using (public.is_admin());

-- What the public calendar needs, without any personal data: busy intervals, the schedule and the window.
create function public.availability_snapshot(from_ts timestamptz, to_ts timestamptz)
returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'rules', (select coalesce(jsonb_agg(r order by weekday, start_time), '[]') from (select weekday, start_time, end_time from availability_rules) r),
    'exceptions', (select coalesce(jsonb_agg(e order by date), '[]') from (
      select date, start_time, end_time, kind from availability_exceptions
      where date between (from_ts at time zone 'Europe/Warsaw')::date and (to_ts at time zone 'Europe/Warsaw')::date) e),
    'busy', (select coalesce(jsonb_agg(b order by starts_at), '[]') from (
      select starts_at, ends_at from bookings
      where status in ('pending', 'confirmed') and starts_at < to_ts and ends_at > from_ts) b),
    'settings', (select to_jsonb(s) - 'id' from settings s)
  );
$$;
revoke all on function public.availability_snapshot(timestamptz, timestamptz) from public;
grant execute on function public.availability_snapshot(timestamptz, timestamptz) to anon, authenticated;

-- Seed: office 60 min, phone 30 min; Mon–Fri 9:30–18:00; default settings.
insert into public.consultation_types (slug, name, duration_min, mode) values
  ('kancelaria', 'W kancelarii, Łowicz', 60, 'office'),
  ('telefon', 'Telefonicznie', 30, 'phone');
insert into public.availability_rules (weekday, start_time, end_time)
  select d, '09:30', '18:00' from generate_series(1, 5) d;
insert into public.settings default values;
