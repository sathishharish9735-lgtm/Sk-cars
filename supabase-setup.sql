-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- Change 2468 below if you want a different admin password (use the same value in both places).

create table listings (
  id text primary key, created_at timestamptz default now(),
  title text, year text, km text, fuel text, owners text, gear text, notes text, phone text,
  color text, ins text, acc text, svc text, keys text, feat text, img text
);
create table leads (
  id text primary key, created_at timestamptz default now(),
  name text, city text, phone text, expected text, notes text, email text, call_time text, state text
);

alter table listings enable row level security;
alter table leads enable row level security;
create policy "read listings" on listings for select to anon using (true);
create policy "add listings" on listings for insert to anon with check (true);
create policy "add leads" on leads for insert to anon with check (true);

create or replace function admin_check(pwd text) returns boolean
language sql security definer set search_path = public as $$ select pwd = '2468' $$;

create or replace function admin_delete(listing_id text, pwd text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if pwd <> '2468' then return false; end if;
  delete from listings where id = listing_id;
  return true;
end $$;

insert into storage.buckets (id, name, public) values ('car-photos', 'car-photos', true) on conflict do nothing;
create policy "upload car photos" on storage.objects for insert to anon with check (bucket_id = 'car-photos');
