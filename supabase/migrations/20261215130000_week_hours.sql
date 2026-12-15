-- Hours set for one particular day from the week view in Dostępność. On a day with 'hours' rows,
-- those rows replace the standing weekly schedule (and a public holiday) for that day only.
alter table public.availability_exceptions drop constraint if exists availability_exceptions_kind_check;
alter table public.availability_exceptions add constraint availability_exceptions_kind_check check (kind in ('block', 'extra', 'hours'));
