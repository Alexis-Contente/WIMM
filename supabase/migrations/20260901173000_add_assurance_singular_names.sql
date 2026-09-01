-- Singular category names + Assurance (after Loyer).

update public.categories
set name = 'Abonnement'
where slug = 'abonnements';

update public.categories
set name = 'Énergie'
where slug = 'energies';

update public.categories
set name = 'Consommation'
where slug = 'consommations';

update public.categories
set sort_order = sort_order + 10;

update public.categories set sort_order = 1 where slug = 'loyer';
update public.categories set sort_order = 3 where slug = 'abonnements';
update public.categories set sort_order = 4 where slug = 'energies';
update public.categories set sort_order = 5 where slug = 'consommations';
update public.categories set sort_order = 6 where slug = 'epargne';
update public.categories set sort_order = 7 where slug = 'autre';

insert into public.categories
  (slug, name, tracks_actuals, sort_order)
values
  ('assurance', 'Assurance', false, 2);
