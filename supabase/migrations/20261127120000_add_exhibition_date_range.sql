alter table public.exhibition
add column if not exists start_date date,
add column if not exists end_date date;

update public.exhibition
set
  start_date = coalesce(start_date, date),
  end_date = coalesce(end_date, date);

alter table public.exhibition
alter column start_date set not null,
alter column end_date set not null;