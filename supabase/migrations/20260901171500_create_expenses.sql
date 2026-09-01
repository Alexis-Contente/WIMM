-- MVP: seeded categories, reusable panel lines, monthly snapshots.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tracks_actuals boolean not null default false,
  sort_order integer not null unique
);

create table public.expense_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  category_id uuid not null references public.categories (id),
  label text not null,
  amount numeric(10, 2) not null,
  created_at timestamptz not null default now(),
  constraint expense_items_label_check
    check (char_length(trim(label)) > 0),
  constraint expense_items_amount_check
    check (amount > 0)
);

create table public.monthly_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  category_id uuid not null references public.categories (id),
  expense_item_id uuid references public.expense_items (id)
    on delete set null,
  label text not null,
  amount numeric(10, 2) not null,
  month date not null,
  created_at timestamptz not null default now(),
  constraint monthly_items_label_check
    check (char_length(trim(label)) > 0),
  constraint monthly_items_amount_check
    check (amount > 0),
  constraint monthly_items_month_start_check
    check (month = date_trunc('month', month)::date)
);

create index expense_items_user_id_idx
  on public.expense_items (user_id);

create index monthly_items_user_month_idx
  on public.monthly_items (user_id, month);

create unique index monthly_items_source_once_idx
  on public.monthly_items (user_id, month, expense_item_id)
  where expense_item_id is not null;

create table public.month_snapshots (
  user_id uuid not null references public.users (id) on delete cascade,
  month date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, month),
  constraint month_snapshots_month_start_check
    check (month = date_trunc('month', month)::date)
);

alter table public.categories enable row level security;
alter table public.expense_items enable row level security;
alter table public.monthly_items enable row level security;
alter table public.month_snapshots enable row level security;

create policy categories_select_authenticated
  on public.categories
  for select
  to authenticated
  using (true);

create policy expense_items_select_own
  on public.expense_items
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy expense_items_insert_own
  on public.expense_items
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy expense_items_update_own
  on public.expense_items
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy expense_items_delete_own
  on public.expense_items
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create policy monthly_items_select_own
  on public.monthly_items
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy monthly_items_insert_own
  on public.monthly_items
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy monthly_items_update_own
  on public.monthly_items
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy monthly_items_delete_own
  on public.monthly_items
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create policy month_snapshots_select_own
  on public.month_snapshots
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy month_snapshots_insert_own
  on public.month_snapshots
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

grant select on table public.categories to authenticated;
grant select, insert, update, delete
  on table public.expense_items to authenticated;
grant select, insert, update, delete
  on table public.monthly_items to authenticated;
grant select, insert
  on table public.month_snapshots to authenticated;

insert into public.categories
  (slug, name, tracks_actuals, sort_order)
values
  ('loyer', 'Loyer', false, 1),
  ('abonnements', 'Abonnements', false, 2),
  ('energies', 'Énergies', false, 3),
  ('consommations', 'Consommations', true, 4),
  ('epargne', 'Épargne', false, 5),
  ('autre', 'Autre', true, 6);
