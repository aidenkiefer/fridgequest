begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(27);

-- 81 is an admin. 82 plays.
insert into auth.users (id) values ('88888888-0000-4000-8000-000000000081'), ('88888888-0000-4000-8000-000000000082');
insert into private.admins (user_id) values ('88888888-0000-4000-8000-000000000081');
insert into wallets (user_id, crumbs) values ('88888888-0000-4000-8000-000000000082', 100000)
  on conflict (user_id) do update set crumbs = 100000;
delete from private.crate_weeks where week_start = private.shop_week_at(now());
insert into private.crate_weeks (week_start, crate_id, place) values
  (private.shop_week_at(now()), 'castle-1', 1), (private.shop_week_at(now()), 'beach-1', 2);

create function pg_temp.act_as(p_cook integer) returns void language sql as $$
  select set_config('request.jwt.claims', '{"sub":"88888888-0000-4000-8000-0000000000' || p_cook || '","is_anonymous":false}', true);
$$;
create function pg_temp.chances(p_box text) returns jsonb language sql as $$
  select jsonb_object_agg(rarity, per_thousand) from private.cosmetic_crate_chances where crate_id = p_box;
$$;

select is((select count(*) from private.cosmetic_crates where available and odds_id = '10000000-0000-4000-8000-000000000001'),
  12::bigint, 'every box on sale starts on the standard odds');
select ok(not has_function_privilege('anon', 'public.admin_loot_odds()', 'execute'), 'visitors cannot read the templates');
select ok(not has_function_privilege('authenticated', 'private.fill_crate_chances(uuid)', 'execute'), 'nobody can fill chances directly');

select pg_temp.act_as(82);
select throws_ok('select admin_loot_odds()', '42501', 'admin_required', 'players cannot read the templates');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), 'Mine', 0, 0, 0, 1000)$$, '42501', 'admin_required', 'players cannot save one');
select throws_ok($$select admin_use_loot_odds('castle-1', '10000000-0000-4000-8000-000000000001')$$, '42501', 'admin_required', 'players cannot use one');
select throws_ok($$select admin_delete_loot_odds('10000000-0000-4000-8000-000000000001')$$, '42501', 'admin_required', 'players cannot delete one');
-- Standard boxes, from before anything changes.
select private.ensure_rewards('88888888-0000-4000-8000-000000000082');
create temp table early on commit drop as select gen_random_uuid() as id from generate_series(1, 200);
select private.purchase_crate('88888888-0000-4000-8000-000000000082', 'castle-1', id) from early;

select pg_temp.act_as(81);
select lives_ok($$select admin_save_loot_odds('20000000-0000-4000-8000-000000000001', '  Commons only ', 1000, 0, 0, 0)$$, 'an admin adds a template');
select is(admin_loot_odds() -> 1, '{"id": "20000000-0000-4000-8000-000000000001", "name": "Commons only", "common": 1000, "uncommon": 0, "rare": 0, "legendary": 0, "boxes": []}'::jsonb,
  'it is listed with its odds and no boxes');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), 'Short', 900, 0, 0, 0)$$, '22023', 'invalid_odds', 'odds must add up');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), 'Negative', 1100, -100, 0, 0)$$, '22023', 'invalid_odds', 'a chance is never negative');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), ' ', 1000, 0, 0, 0)$$, '22023', 'invalid_odds', 'a template needs a name');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), 'commons ONLY', 1000, 0, 0, 0)$$, '22023', 'odds_name_taken', 'names are not repeated');

select lives_ok($$select admin_use_loot_odds('castle-1', '20000000-0000-4000-8000-000000000001')$$, 'an admin puts it on a box');
select is(pg_temp.chances('castle-1'), '{"common": 1000}'::jsonb, 'the box now holds only commons');
select is(pg_temp.chances('beach-1'), '{"common": 250, "uncommon": 550, "rare": 125, "legendary": 75}'::jsonb, 'other boxes keep theirs');
select ok(private.crate_ready('castle-1'), 'the box stays on sale');
select throws_ok($$select admin_use_loot_odds('garden-1', '20000000-0000-4000-8000-000000000001')$$, '22023', 'invalid_box', 'a retired box keeps its odds');
select throws_ok($$select admin_use_loot_odds('castle-1', gen_random_uuid())$$, '22023', 'odds_not_found', 'the template must exist');

select pg_temp.act_as(82);
create temp table opened on commit drop as
  select 'new' as age, open_cosmetic_crate('castle-1', gen_random_uuid()) ->> 'rarity' as rarity from generate_series(1, 200)
  union all select 'early', private.open_purchase('88888888-0000-4000-8000-000000000082', id) ->> 'rarity' from early;
select is((select count(*) from opened where age = 'new' and rarity <> 'common'), 0::bigint, 'a new box rolls the new odds');
-- Three in four standard boxes beat a common, so 200 of them always do somewhere.
select ok((select count(*) from opened where age = 'early' and rarity <> 'common') > 100, 'a box bought earlier keeps its odds');

select pg_temp.act_as(81);
select admin_save_loot_odds('20000000-0000-4000-8000-000000000001', 'Up to uncommon', 600, 400, 0, 0);
select is(pg_temp.chances('castle-1'), '{"common": 600, "uncommon": 400}'::jsonb, 'editing a template changes the boxes that use it');
select throws_ok($$select admin_delete_loot_odds('20000000-0000-4000-8000-000000000001')$$, '22023', 'odds_in_use', 'a template in use is kept');
delete from private.cosmetic_crate_loot where crate_id = 'castle-1'
  and cosmetic_id in (select id from cosmetics where rarity = 'legendary');
select throws_ok($$select admin_save_loot_odds('20000000-0000-4000-8000-000000000001', 'All', 250, 250, 250, 250)$$, '22023',
  'odds_without_pieces', 'a box never rolls a rarity it has no piece of');
select is(pg_temp.chances('castle-1'), '{"common": 600, "uncommon": 400}'::jsonb, 'a refused change leaves the box alone');
update private.cosmetic_crates set odds_id = '10000000-0000-4000-8000-000000000001' where id = 'castle-1';
select lives_ok($$select admin_delete_loot_odds('20000000-0000-4000-8000-000000000001')$$, 'an unused template can be deleted');
select is(jsonb_array_length(admin_loot_odds()), 1, 'and is gone');

select * from finish();
rollback;
