alter table public.contact_message
add column if not exists read_at timestamptz;
