create table events (id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (name in ('open','ai_plan')),
  created_at timestamptz not null default now());
alter table events enable row level security;
create policy "add own" on events for insert to authenticated with check (user_id = auth.uid());
create policy "read own" on events for select to authenticated using (user_id = auth.uid());
create table admins (user_id uuid primary key references auth.users);
alter table admins enable row level security;
create function admin_stats() returns json language sql security definer set search_path = public as $$
  select case when exists (select 1 from admins where user_id = auth.uid()) then json_build_object(
    'Total users', (select count(*) from auth.users),
    'New in 7 days', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'Active in 24 hours', (select count(distinct user_id) from events where created_at > now() - interval '1 day'),
    'Active in 7 days', (select count(distinct user_id) from events where created_at > now() - interval '7 days'),
    'AI plans made', (select count(*) from events where name = 'ai_plan')) end
$$;
