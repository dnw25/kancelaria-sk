-- The reminder job marks each booking once, so a late or repeated cron run never sends twice.
alter table public.bookings add column reminded_at timestamptz;
