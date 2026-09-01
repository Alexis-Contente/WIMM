-- App user row, 1-1 with auth.users.
-- "user" is a reserved word; the table is public.users.

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;

create policy users_select_own
  on public.users
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy users_update_own
  on public.users
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

grant select, update on table public.users to authenticated;

create schema if not exists private;

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure private.handle_new_user();

insert into public.users (id, email)
select id, email
from auth.users
on conflict (id) do nothing;
