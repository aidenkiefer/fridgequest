-- Relative cost, flavor, diet/texture, time, and pairings for catalog ingredients and dishes.
-- Custom pantry items stay untagged. Personal recipes keep nullable dish tags and derive them in the app.

alter table public.ingredients
  add column cost_tier smallint not null default 1 check (cost_tier between 1 and 3),
  add column flavor_sweet smallint not null default 0 check (flavor_sweet between 0 and 5),
  add column flavor_savory smallint not null default 0 check (flavor_savory between 0 and 5),
  add column flavor_salty smallint not null default 0 check (flavor_salty between 0 and 5),
  add column flavor_sour smallint not null default 0 check (flavor_sour between 0 and 5),
  add column flavor_spicy smallint not null default 0 check (flavor_spicy between 0 and 5),
  add column flavor_umami smallint not null default 0 check (flavor_umami between 0 and 5),
  add column kitchen_tags text[] not null default '{}'::text[]
    check (kitchen_tags <@ array['vegetarian','vegan','high-protein','crispy','cozy','soupy','creamy','crunchy','one-pot']::text[]);

alter table public.recipes
  add column cost_tier smallint check (cost_tier is null or cost_tier between 1 and 3),
  add column effort text check (effort is null or effort in ('quick', 'standard', 'weekend')),
  add column minutes integer check (minutes is null or minutes > 0),
  add column flavor_sweet smallint check (flavor_sweet is null or flavor_sweet between 0 and 5),
  add column flavor_savory smallint check (flavor_savory is null or flavor_savory between 0 and 5),
  add column flavor_salty smallint check (flavor_salty is null or flavor_salty between 0 and 5),
  add column flavor_sour smallint check (flavor_sour is null or flavor_sour between 0 and 5),
  add column flavor_spicy smallint check (flavor_spicy is null or flavor_spicy between 0 and 5),
  add column flavor_umami smallint check (flavor_umami is null or flavor_umami between 0 and 5),
  add column kitchen_tags text[] not null default '{}'::text[]
    check (kitchen_tags <@ array['vegetarian','vegan','high-protein','crispy','cozy','soupy','creamy','crunchy','one-pot']::text[]);

create table public.ingredient_links (
  ingredient_id text not null references public.ingredients(id) on delete cascade,
  related_id text not null references public.ingredients(id) on delete cascade,
  kind text not null check (kind in ('synergy', 'substitute')),
  primary key (ingredient_id, related_id, kind),
  check (ingredient_id <> related_id)
);
create index ingredient_links_by_related on public.ingredient_links (related_id);

alter table public.ingredient_links enable row level security;
revoke all on public.ingredient_links from public, anon, authenticated, service_role;
grant select on public.ingredient_links to authenticated;
create policy read_ingredient_links on public.ingredient_links
  for select to authenticated using (true);

-- Backfill catalog tags, starter dish tags, and pairings.

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'apple';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'creamy']::text[]
where id = 'avocado';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 5,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'banana';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'bell-pepper';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 4,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'blueberries';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'broccoli';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'cabbage';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'carrot';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'cucumber';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 1,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'garlic';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 5,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'lemon';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 5,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mushrooms';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'onion';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'potato';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'spinach';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'sweet-potato';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tomato';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'zucchini';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'butter';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian']::text[]
where id = 'cheddar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'milk';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'mozzarella';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 5,
  kitchen_tags = array['vegetarian']::text[]
where id = 'parmesan';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'yogurt';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'black-beans';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['high-protein']::text[]
where id = 'chicken';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'chickpeas';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'eggs';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'red-lentils';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'tofu';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'tuna';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 0,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'baking-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 3,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'black-pepper';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'bread';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'broth';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 1,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cinnamon';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 2,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'creamy']::text[]
where id = 'coconut-milk';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'crushed-tomatoes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cumin';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 3,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'curry-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'flour';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 5,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian']::text[]
where id = 'honey';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'oats';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'oil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'pasta';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'creamy']::text[]
where id = 'peanut-butter';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rice';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 3,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'salsa';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 0,
  flavor_salty = 5,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'salt';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 5,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'soy-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 5,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'sugar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tortillas';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 5,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'vinegar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'corn';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'peas';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'green-chilli';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'turmeric-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cardamom';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cloves';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'bay-leaf';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'squash';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'red-pepper-flakes';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'white-wine';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'heavy-cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'parsley';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'enchilada-sauce';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'shredded-monterey-jack-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ginger-paste';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'coriander-seeds';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'chilli-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'fenugreek';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'garam-masala';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'coriander';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'beef-brisket';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'white-fish-fillets';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'nutmeg';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'double-cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'jerusalem-artichokes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'leek';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'prawns';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'dill';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'gruy-re';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'thyme';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'celery';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'raw-king-prawns';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'freshly-chopped-parsley';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'cubed-feta-cheese';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'salmon';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'sake';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'sesame-seed';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'fries';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'doner-meat';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'garlic-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'hotsauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'lettuce';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'gouda-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'sour-cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'dried-oregano';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'bacon';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'oyster-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'chilli-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'spring-onions';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'pork';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'scallions';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'garlic-powder';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'ground-beef';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'lean-minced-beef';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'worcestershire-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'red-chilli-flakes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'italian-seasoning';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'basil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'quinoa';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'chili-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'smoked-paprika';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'shredded-mexican-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cilantro';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ground-ginger';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cornstarch';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'stir-fry-vegetables';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'lasagne-sheets';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mustard';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cornmeal';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'queso-fresco';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'corn-flour';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'beef';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'oregano';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'paprika';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'extra-virgin-olive-oil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'coconut';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'melted-butter';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'shortening';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'raisins';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'evaporated-milk';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'almond-essence';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'sesame-seed-oil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'starch';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ginger';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'bean-sprouts';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'bay-leaves';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'feta';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'apple-cider-vinegar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'farine';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cassava-flour';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'mayonnaise';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'beets';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'chicken-legs';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'orange-juice';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'chicken-wings';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mint';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'cottage-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'chives';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'lemon-juice';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'fish-fillet';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tempura-flour';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'soya-bean';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rye-grain';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'dark-beer';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'buttermilk';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'yeast';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'seeds';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rye-flour';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'egg-plants';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'ground-pork';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rice-vinegar';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'fish-stock';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'creme-fraiche';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'shrimp';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'minced-pork';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'salsa-lizano';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'macaroni';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mustard-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'cayenne-pepper';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'whole-milk';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'monterey-jack-cheese';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'colby-jack-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'grits';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'self-raising-flour';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'dried-mint';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ground-mahleb';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'lamb-leg';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'green-beans';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'white-wine-vinegar';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'mozzarella-balls';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'baby-plum-tomatoes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'fresh-basil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'farfalle';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'green-olives';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mulukhiyah';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'chicken-thighs';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'fish-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rice-noodles';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'lime';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'red-chilli';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'granulated-sugar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'new-potatoes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rye-bread';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'flank-steak';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'achiote-paste';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'sausages';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'full-fat-sour-cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tomato-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ground-allspice';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'pine-nuts';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'lamb';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'red-wine';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'white-cornmeal';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'turmeric';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'skirty-steak';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tomato-ketchup';

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000001'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000002'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000003'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000004'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan', 'cozy']::text[]
where id = 'f0000000-0000-4000-8000-000000000005'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian']::text[]
where id = 'f0000000-0000-4000-8000-000000000006'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'crunchy']::text[]
where id = 'f0000000-0000-4000-8000-000000000007'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 5,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'high-protein', 'creamy']::text[]
where id = 'f0000000-0000-4000-8000-000000000008'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 3,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000009'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian']::text[]
where id = 'f0000000-0000-4000-8000-000000000010'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000011'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 5,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000012'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000013'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 3,
  flavor_spicy = 1,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'creamy', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000014'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 1,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000015'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000016'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 35,
  flavor_sweet = 3,
  flavor_savory = 2,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'f0000000-0000-4000-8000-000000000017'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000018'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000019'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 1,
  flavor_umami = 3,
  kitchen_tags = array['high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000020'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 20,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'f0000000-0000-4000-8000-000000000021'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000022'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'creamy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000023'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 20,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'f0000000-0000-4000-8000-000000000024'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000025'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000026'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 40,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000027'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000028'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000029'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 40,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian', 'one-pot', 'cozy']::text[]
where id = 'f0000000-0000-4000-8000-000000000030'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['high-protein', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000031'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 3,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'cozy', 'one-pot', 'soupy']::text[]
where id = 'f0000000-0000-4000-8000-000000000032'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 1,
  flavor_sour = 2,
  flavor_spicy = 1,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'soupy', 'cozy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000033'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 35,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'soupy', 'cozy', 'creamy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000034'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 20,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'soupy', 'cozy', 'crispy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000035'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'high-protein', 'soupy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000036'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 35,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'soupy', 'cozy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000037'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 3,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'cozy', 'one-pot', 'soupy']::text[]
where id = 'f0000000-0000-4000-8000-000000000038'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 45,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000039'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000040'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'cozy']::text[]
where id = 'f0000000-0000-4000-8000-000000000041'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000042'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 20,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'crunchy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000043'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'high-protein', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000044'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 1,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'crunchy']::text[]
where id = 'f0000000-0000-4000-8000-000000000045'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'crunchy']::text[]
where id = 'f0000000-0000-4000-8000-000000000046'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 2,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 3,
  flavor_spicy = 1,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'creamy']::text[]
where id = 'f0000000-0000-4000-8000-000000000047'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000048'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'f0000000-0000-4000-8000-000000000049'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 40,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'cozy', 'creamy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000050'::uuid;

insert into public.ingredient_links (ingredient_id, related_id, kind)
select v.ingredient_id, v.related_id, v.kind
from (
  values
    ('apple', 'oats', 'synergy'),
    ('oats', 'apple', 'synergy'),
    ('apple', 'cinnamon', 'synergy'),
    ('cinnamon', 'apple', 'synergy'),
    ('apple', 'cabbage', 'synergy'),
    ('cabbage', 'apple', 'synergy'),
    ('apple', 'banana', 'substitute'),
    ('avocado', 'lemon', 'synergy'),
    ('lemon', 'avocado', 'synergy'),
    ('avocado', 'bread', 'synergy'),
    ('bread', 'avocado', 'synergy'),
    ('avocado', 'salt', 'synergy'),
    ('salt', 'avocado', 'synergy'),
    ('avocado', 'yogurt', 'substitute'),
    ('banana', 'oats', 'synergy'),
    ('oats', 'banana', 'synergy'),
    ('banana', 'peanut-butter', 'synergy'),
    ('peanut-butter', 'banana', 'synergy'),
    ('banana', 'yogurt', 'synergy'),
    ('yogurt', 'banana', 'synergy'),
    ('banana', 'apple', 'substitute'),
    ('bell-pepper', 'onion', 'synergy'),
    ('onion', 'bell-pepper', 'synergy'),
    ('bell-pepper', 'chicken', 'synergy'),
    ('chicken', 'bell-pepper', 'synergy'),
    ('bell-pepper', 'tortillas', 'synergy'),
    ('tortillas', 'bell-pepper', 'synergy'),
    ('bell-pepper', 'zucchini', 'substitute'),
    ('blueberries', 'yogurt', 'synergy'),
    ('yogurt', 'blueberries', 'synergy'),
    ('blueberries', 'oats', 'synergy'),
    ('oats', 'blueberries', 'synergy'),
    ('blueberries', 'honey', 'synergy'),
    ('honey', 'blueberries', 'synergy'),
    ('blueberries', 'banana', 'substitute'),
    ('broccoli', 'garlic', 'synergy'),
    ('garlic', 'broccoli', 'synergy'),
    ('broccoli', 'cheddar', 'synergy'),
    ('cheddar', 'broccoli', 'synergy'),
    ('broccoli', 'chicken', 'synergy'),
    ('chicken', 'broccoli', 'synergy'),
    ('broccoli', 'spinach', 'substitute'),
    ('cabbage', 'carrot', 'synergy'),
    ('carrot', 'cabbage', 'synergy'),
    ('cabbage', 'vinegar', 'synergy'),
    ('vinegar', 'cabbage', 'synergy'),
    ('cabbage', 'apple', 'synergy'),
    ('apple', 'cabbage', 'synergy'),
    ('cabbage', 'spinach', 'substitute'),
    ('carrot', 'cabbage', 'synergy'),
    ('cabbage', 'carrot', 'synergy'),
    ('carrot', 'cumin', 'synergy'),
    ('cumin', 'carrot', 'synergy'),
    ('carrot', 'honey', 'synergy'),
    ('honey', 'carrot', 'synergy'),
    ('carrot', 'sweet-potato', 'substitute'),
    ('cucumber', 'yogurt', 'synergy'),
    ('yogurt', 'cucumber', 'synergy'),
    ('cucumber', 'tomato', 'synergy'),
    ('tomato', 'cucumber', 'synergy'),
    ('cucumber', 'vinegar', 'synergy'),
    ('vinegar', 'cucumber', 'synergy'),
    ('cucumber', 'cabbage', 'substitute'),
    ('garlic', 'tomato', 'synergy'),
    ('tomato', 'garlic', 'synergy'),
    ('garlic', 'onion', 'synergy'),
    ('onion', 'garlic', 'synergy'),
    ('garlic', 'butter', 'synergy'),
    ('butter', 'garlic', 'synergy'),
    ('garlic', 'onion', 'substitute'),
    ('lemon', 'avocado', 'synergy'),
    ('avocado', 'lemon', 'synergy'),
    ('lemon', 'chicken', 'synergy'),
    ('chicken', 'lemon', 'synergy'),
    ('lemon', 'yogurt', 'synergy'),
    ('yogurt', 'lemon', 'synergy'),
    ('lemon', 'vinegar', 'substitute'),
    ('mushrooms', 'garlic', 'synergy'),
    ('garlic', 'mushrooms', 'synergy'),
    ('mushrooms', 'butter', 'synergy'),
    ('butter', 'mushrooms', 'synergy'),
    ('mushrooms', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'mushrooms', 'synergy'),
    ('mushrooms', 'tofu', 'substitute'),
    ('onion', 'garlic', 'synergy'),
    ('garlic', 'onion', 'synergy'),
    ('onion', 'bell-pepper', 'synergy'),
    ('bell-pepper', 'onion', 'synergy'),
    ('onion', 'potato', 'synergy'),
    ('potato', 'onion', 'synergy'),
    ('onion', 'garlic', 'substitute'),
    ('potato', 'onion', 'synergy'),
    ('onion', 'potato', 'synergy'),
    ('potato', 'cheddar', 'synergy'),
    ('cheddar', 'potato', 'synergy'),
    ('potato', 'eggs', 'synergy'),
    ('eggs', 'potato', 'synergy'),
    ('potato', 'sweet-potato', 'substitute'),
    ('spinach', 'eggs', 'synergy'),
    ('eggs', 'spinach', 'synergy'),
    ('spinach', 'garlic', 'synergy'),
    ('garlic', 'spinach', 'synergy'),
    ('spinach', 'chickpeas', 'synergy'),
    ('chickpeas', 'spinach', 'synergy'),
    ('spinach', 'cabbage', 'substitute'),
    ('sweet-potato', 'cumin', 'synergy'),
    ('cumin', 'sweet-potato', 'synergy'),
    ('sweet-potato', 'black-beans', 'synergy'),
    ('black-beans', 'sweet-potato', 'synergy'),
    ('sweet-potato', 'salsa', 'synergy'),
    ('salsa', 'sweet-potato', 'synergy'),
    ('sweet-potato', 'potato', 'substitute'),
    ('tomato', 'garlic', 'synergy'),
    ('garlic', 'tomato', 'synergy'),
    ('tomato', 'basil', 'synergy'),
    ('basil', 'tomato', 'synergy'),
    ('tomato', 'mozzarella', 'synergy'),
    ('mozzarella', 'tomato', 'synergy'),
    ('tomato', 'crushed-tomatoes', 'substitute'),
    ('zucchini', 'garlic', 'synergy'),
    ('garlic', 'zucchini', 'synergy'),
    ('zucchini', 'eggs', 'synergy'),
    ('eggs', 'zucchini', 'synergy'),
    ('zucchini', 'parmesan', 'synergy'),
    ('parmesan', 'zucchini', 'synergy'),
    ('zucchini', 'bell-pepper', 'substitute'),
    ('butter', 'bread', 'synergy'),
    ('bread', 'butter', 'synergy'),
    ('butter', 'garlic', 'synergy'),
    ('garlic', 'butter', 'synergy'),
    ('butter', 'eggs', 'synergy'),
    ('eggs', 'butter', 'synergy'),
    ('butter', 'oil', 'substitute'),
    ('cheddar', 'bread', 'synergy'),
    ('bread', 'cheddar', 'synergy'),
    ('cheddar', 'tomato', 'synergy'),
    ('tomato', 'cheddar', 'synergy'),
    ('cheddar', 'potato', 'synergy'),
    ('potato', 'cheddar', 'synergy'),
    ('cheddar', 'mozzarella', 'substitute'),
    ('milk', 'oats', 'synergy'),
    ('oats', 'milk', 'synergy'),
    ('milk', 'eggs', 'synergy'),
    ('eggs', 'milk', 'synergy'),
    ('milk', 'butter', 'synergy'),
    ('butter', 'milk', 'synergy'),
    ('milk', 'coconut-milk', 'substitute'),
    ('mozzarella', 'tomato', 'synergy'),
    ('tomato', 'mozzarella', 'synergy'),
    ('mozzarella', 'basil', 'synergy'),
    ('basil', 'mozzarella', 'synergy'),
    ('mozzarella', 'tortillas', 'synergy'),
    ('tortillas', 'mozzarella', 'synergy'),
    ('mozzarella', 'cheddar', 'substitute'),
    ('parmesan', 'pasta', 'synergy'),
    ('pasta', 'parmesan', 'synergy'),
    ('parmesan', 'butter', 'synergy'),
    ('butter', 'parmesan', 'synergy'),
    ('parmesan', 'lemon', 'synergy'),
    ('lemon', 'parmesan', 'synergy'),
    ('parmesan', 'cheddar', 'substitute'),
    ('yogurt', 'honey', 'synergy'),
    ('honey', 'yogurt', 'synergy'),
    ('yogurt', 'cucumber', 'synergy'),
    ('cucumber', 'yogurt', 'synergy'),
    ('yogurt', 'chickpeas', 'synergy'),
    ('chickpeas', 'yogurt', 'synergy'),
    ('yogurt', 'sour-cream', 'substitute'),
    ('black-beans', 'rice', 'synergy'),
    ('rice', 'black-beans', 'synergy'),
    ('black-beans', 'cumin', 'synergy'),
    ('cumin', 'black-beans', 'synergy'),
    ('black-beans', 'salsa', 'synergy'),
    ('salsa', 'black-beans', 'synergy'),
    ('black-beans', 'chickpeas', 'substitute'),
    ('chicken', 'broccoli', 'synergy'),
    ('broccoli', 'chicken', 'synergy'),
    ('chicken', 'garlic', 'synergy'),
    ('garlic', 'chicken', 'synergy'),
    ('chicken', 'lemon', 'synergy'),
    ('lemon', 'chicken', 'synergy'),
    ('chicken', 'tofu', 'substitute'),
    ('chickpeas', 'cumin', 'synergy'),
    ('cumin', 'chickpeas', 'synergy'),
    ('chickpeas', 'lemon', 'synergy'),
    ('lemon', 'chickpeas', 'synergy'),
    ('chickpeas', 'spinach', 'synergy'),
    ('spinach', 'chickpeas', 'synergy'),
    ('chickpeas', 'black-beans', 'substitute'),
    ('eggs', 'spinach', 'synergy'),
    ('spinach', 'eggs', 'synergy'),
    ('eggs', 'cheddar', 'synergy'),
    ('cheddar', 'eggs', 'synergy'),
    ('eggs', 'bread', 'synergy'),
    ('bread', 'eggs', 'synergy'),
    ('eggs', 'tofu', 'substitute'),
    ('red-lentils', 'cumin', 'synergy'),
    ('cumin', 'red-lentils', 'synergy'),
    ('red-lentils', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'red-lentils', 'synergy'),
    ('red-lentils', 'carrot', 'synergy'),
    ('carrot', 'red-lentils', 'synergy'),
    ('red-lentils', 'chickpeas', 'substitute'),
    ('tofu', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'tofu', 'synergy'),
    ('tofu', 'rice', 'synergy'),
    ('rice', 'tofu', 'synergy'),
    ('tofu', 'garlic', 'synergy'),
    ('garlic', 'tofu', 'synergy'),
    ('tofu', 'chicken', 'substitute'),
    ('tuna', 'yogurt', 'synergy'),
    ('yogurt', 'tuna', 'synergy'),
    ('tuna', 'cucumber', 'synergy'),
    ('cucumber', 'tuna', 'synergy'),
    ('tuna', 'pasta', 'synergy'),
    ('pasta', 'tuna', 'synergy'),
    ('tuna', 'chickpeas', 'substitute'),
    ('baking-powder', 'flour', 'synergy'),
    ('flour', 'baking-powder', 'synergy'),
    ('baking-powder', 'milk', 'synergy'),
    ('milk', 'baking-powder', 'synergy'),
    ('black-pepper', 'salt', 'synergy'),
    ('salt', 'black-pepper', 'synergy'),
    ('black-pepper', 'eggs', 'synergy'),
    ('eggs', 'black-pepper', 'synergy'),
    ('black-pepper', 'cumin', 'substitute'),
    ('bread', 'butter', 'synergy'),
    ('butter', 'bread', 'synergy'),
    ('bread', 'eggs', 'synergy'),
    ('eggs', 'bread', 'synergy'),
    ('bread', 'avocado', 'synergy'),
    ('avocado', 'bread', 'synergy'),
    ('bread', 'tortillas', 'substitute'),
    ('broth', 'rice', 'synergy'),
    ('rice', 'broth', 'synergy'),
    ('broth', 'onion', 'synergy'),
    ('onion', 'broth', 'synergy'),
    ('broth', 'carrot', 'synergy'),
    ('carrot', 'broth', 'synergy'),
    ('broth', 'soy-sauce', 'substitute'),
    ('cinnamon', 'apple', 'synergy'),
    ('apple', 'cinnamon', 'synergy'),
    ('cinnamon', 'oats', 'synergy'),
    ('oats', 'cinnamon', 'synergy'),
    ('cinnamon', 'sugar', 'synergy'),
    ('sugar', 'cinnamon', 'synergy'),
    ('cinnamon', 'honey', 'substitute'),
    ('coconut-milk', 'curry-powder', 'synergy'),
    ('curry-powder', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'chickpeas', 'synergy'),
    ('chickpeas', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'rice', 'synergy'),
    ('rice', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'milk', 'substitute'),
    ('crushed-tomatoes', 'garlic', 'synergy'),
    ('garlic', 'crushed-tomatoes', 'synergy'),
    ('crushed-tomatoes', 'pasta', 'synergy'),
    ('pasta', 'crushed-tomatoes', 'synergy'),
    ('crushed-tomatoes', 'onion', 'synergy'),
    ('onion', 'crushed-tomatoes', 'synergy'),
    ('crushed-tomatoes', 'tomato', 'substitute'),
    ('cumin', 'chickpeas', 'synergy'),
    ('chickpeas', 'cumin', 'synergy'),
    ('cumin', 'black-beans', 'synergy'),
    ('black-beans', 'cumin', 'synergy'),
    ('cumin', 'sweet-potato', 'synergy'),
    ('sweet-potato', 'cumin', 'synergy'),
    ('cumin', 'curry-powder', 'substitute'),
    ('curry-powder', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'curry-powder', 'synergy'),
    ('curry-powder', 'chickpeas', 'synergy'),
    ('chickpeas', 'curry-powder', 'synergy'),
    ('curry-powder', 'rice', 'synergy'),
    ('rice', 'curry-powder', 'synergy'),
    ('curry-powder', 'cumin', 'substitute'),
    ('flour', 'eggs', 'synergy'),
    ('eggs', 'flour', 'synergy'),
    ('flour', 'milk', 'synergy'),
    ('milk', 'flour', 'synergy'),
    ('flour', 'butter', 'synergy'),
    ('butter', 'flour', 'synergy'),
    ('flour', 'oats', 'substitute'),
    ('honey', 'yogurt', 'synergy'),
    ('yogurt', 'honey', 'synergy'),
    ('honey', 'oats', 'synergy'),
    ('oats', 'honey', 'synergy'),
    ('honey', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'honey', 'synergy'),
    ('honey', 'sugar', 'substitute'),
    ('oats', 'milk', 'synergy'),
    ('milk', 'oats', 'synergy'),
    ('oats', 'banana', 'synergy'),
    ('banana', 'oats', 'synergy'),
    ('oats', 'honey', 'synergy'),
    ('honey', 'oats', 'synergy'),
    ('oats', 'rice', 'substitute'),
    ('oil', 'garlic', 'synergy'),
    ('garlic', 'oil', 'synergy'),
    ('oil', 'eggs', 'synergy'),
    ('eggs', 'oil', 'synergy'),
    ('oil', 'potato', 'synergy'),
    ('potato', 'oil', 'synergy'),
    ('oil', 'butter', 'substitute'),
    ('pasta', 'crushed-tomatoes', 'synergy'),
    ('crushed-tomatoes', 'pasta', 'synergy'),
    ('pasta', 'garlic', 'synergy'),
    ('garlic', 'pasta', 'synergy'),
    ('pasta', 'parmesan', 'synergy'),
    ('parmesan', 'pasta', 'synergy'),
    ('pasta', 'rice', 'substitute'),
    ('peanut-butter', 'banana', 'synergy'),
    ('banana', 'peanut-butter', 'synergy'),
    ('peanut-butter', 'bread', 'synergy'),
    ('bread', 'peanut-butter', 'synergy'),
    ('peanut-butter', 'honey', 'synergy'),
    ('honey', 'peanut-butter', 'synergy'),
    ('peanut-butter', 'yogurt', 'substitute'),
    ('rice', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'rice', 'synergy'),
    ('rice', 'eggs', 'synergy'),
    ('eggs', 'rice', 'synergy'),
    ('rice', 'black-beans', 'synergy'),
    ('black-beans', 'rice', 'synergy'),
    ('rice', 'pasta', 'substitute'),
    ('salsa', 'tortillas', 'synergy'),
    ('tortillas', 'salsa', 'synergy'),
    ('salsa', 'black-beans', 'synergy'),
    ('black-beans', 'salsa', 'synergy'),
    ('salsa', 'eggs', 'synergy'),
    ('eggs', 'salsa', 'synergy'),
    ('salsa', 'crushed-tomatoes', 'substitute'),
    ('salt', 'black-pepper', 'synergy'),
    ('black-pepper', 'salt', 'synergy'),
    ('salt', 'eggs', 'synergy'),
    ('eggs', 'salt', 'synergy'),
    ('salt', 'soy-sauce', 'substitute'),
    ('soy-sauce', 'rice', 'synergy'),
    ('rice', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'tofu', 'synergy'),
    ('tofu', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'garlic', 'synergy'),
    ('garlic', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'salt', 'substitute'),
    ('sugar', 'cinnamon', 'synergy'),
    ('cinnamon', 'sugar', 'synergy'),
    ('sugar', 'butter', 'synergy'),
    ('butter', 'sugar', 'synergy'),
    ('sugar', 'flour', 'synergy'),
    ('flour', 'sugar', 'synergy'),
    ('sugar', 'honey', 'substitute'),
    ('tortillas', 'salsa', 'synergy'),
    ('salsa', 'tortillas', 'synergy'),
    ('tortillas', 'black-beans', 'synergy'),
    ('black-beans', 'tortillas', 'synergy'),
    ('tortillas', 'chicken', 'synergy'),
    ('chicken', 'tortillas', 'synergy'),
    ('tortillas', 'bread', 'substitute'),
    ('vinegar', 'cabbage', 'synergy'),
    ('cabbage', 'vinegar', 'synergy'),
    ('vinegar', 'cucumber', 'synergy'),
    ('cucumber', 'vinegar', 'synergy'),
    ('vinegar', 'oil', 'synergy'),
    ('oil', 'vinegar', 'synergy'),
    ('vinegar', 'lemon', 'substitute'),
    ('corn', 'black-beans', 'synergy'),
    ('black-beans', 'corn', 'synergy'),
    ('corn', 'butter', 'synergy'),
    ('butter', 'corn', 'synergy'),
    ('corn', 'cumin', 'synergy'),
    ('cumin', 'corn', 'synergy'),
    ('corn', 'peas', 'substitute'),
    ('peas', 'pasta', 'synergy'),
    ('pasta', 'peas', 'synergy'),
    ('peas', 'butter', 'synergy'),
    ('butter', 'peas', 'synergy'),
    ('peas', 'rice', 'synergy'),
    ('rice', 'peas', 'synergy'),
    ('peas', 'corn', 'substitute'),
    ('green-chilli', 'rice', 'synergy'),
    ('rice', 'green-chilli', 'synergy'),
    ('green-chilli', 'yogurt', 'synergy'),
    ('yogurt', 'green-chilli', 'synergy'),
    ('red-pepper-flakes', 'rice', 'synergy'),
    ('rice', 'red-pepper-flakes', 'synergy'),
    ('red-pepper-flakes', 'yogurt', 'synergy'),
    ('yogurt', 'red-pepper-flakes', 'synergy'),
    ('parsley', 'garlic', 'synergy'),
    ('garlic', 'parsley', 'synergy'),
    ('parsley', 'lemon', 'synergy'),
    ('lemon', 'parsley', 'synergy'),
    ('shredded-monterey-jack-cheese', 'bread', 'synergy'),
    ('bread', 'shredded-monterey-jack-cheese', 'synergy'),
    ('shredded-monterey-jack-cheese', 'tomato', 'synergy'),
    ('tomato', 'shredded-monterey-jack-cheese', 'synergy'),
    ('shredded-monterey-jack-cheese', 'cheddar', 'substitute'),
    ('chilli-powder', 'rice', 'synergy'),
    ('rice', 'chilli-powder', 'synergy'),
    ('chilli-powder', 'yogurt', 'synergy'),
    ('yogurt', 'chilli-powder', 'synergy'),
    ('beef-brisket', 'garlic', 'synergy'),
    ('garlic', 'beef-brisket', 'synergy'),
    ('beef-brisket', 'onion', 'synergy'),
    ('onion', 'beef-brisket', 'synergy'),
    ('beef-brisket', 'tofu', 'substitute'),
    ('white-fish-fillets', 'lemon', 'synergy'),
    ('lemon', 'white-fish-fillets', 'synergy'),
    ('white-fish-fillets', 'rice', 'synergy'),
    ('rice', 'white-fish-fillets', 'synergy'),
    ('white-fish-fillets', 'chickpeas', 'substitute'),
    ('prawns', 'lemon', 'synergy'),
    ('lemon', 'prawns', 'synergy'),
    ('prawns', 'rice', 'synergy'),
    ('rice', 'prawns', 'synergy'),
    ('prawns', 'chickpeas', 'substitute'),
    ('dill', 'garlic', 'synergy'),
    ('garlic', 'dill', 'synergy'),
    ('dill', 'lemon', 'synergy'),
    ('lemon', 'dill', 'synergy'),
    ('gruy-re', 'bread', 'synergy'),
    ('bread', 'gruy-re', 'synergy'),
    ('gruy-re', 'tomato', 'synergy'),
    ('tomato', 'gruy-re', 'synergy'),
    ('gruy-re', 'cheddar', 'substitute'),
    ('raw-king-prawns', 'lemon', 'synergy'),
    ('lemon', 'raw-king-prawns', 'synergy'),
    ('raw-king-prawns', 'rice', 'synergy'),
    ('rice', 'raw-king-prawns', 'synergy'),
    ('raw-king-prawns', 'chickpeas', 'substitute'),
    ('freshly-chopped-parsley', 'garlic', 'synergy'),
    ('garlic', 'freshly-chopped-parsley', 'synergy'),
    ('freshly-chopped-parsley', 'lemon', 'synergy'),
    ('lemon', 'freshly-chopped-parsley', 'synergy'),
    ('cubed-feta-cheese', 'bread', 'synergy'),
    ('bread', 'cubed-feta-cheese', 'synergy'),
    ('cubed-feta-cheese', 'tomato', 'synergy'),
    ('tomato', 'cubed-feta-cheese', 'synergy'),
    ('cubed-feta-cheese', 'cheddar', 'substitute'),
    ('salmon', 'lemon', 'synergy'),
    ('lemon', 'salmon', 'synergy'),
    ('salmon', 'rice', 'synergy'),
    ('rice', 'salmon', 'synergy'),
    ('salmon', 'chickpeas', 'substitute'),
    ('doner-meat', 'garlic', 'synergy'),
    ('garlic', 'doner-meat', 'synergy'),
    ('doner-meat', 'onion', 'synergy'),
    ('onion', 'doner-meat', 'synergy'),
    ('doner-meat', 'tofu', 'substitute'),
    ('hotsauce', 'rice', 'synergy'),
    ('rice', 'hotsauce', 'synergy'),
    ('hotsauce', 'yogurt', 'synergy'),
    ('yogurt', 'hotsauce', 'synergy'),
    ('lettuce', 'garlic', 'synergy'),
    ('garlic', 'lettuce', 'synergy'),
    ('lettuce', 'lemon', 'synergy'),
    ('lemon', 'lettuce', 'synergy'),
    ('gouda-cheese', 'bread', 'synergy'),
    ('bread', 'gouda-cheese', 'synergy'),
    ('gouda-cheese', 'tomato', 'synergy'),
    ('tomato', 'gouda-cheese', 'synergy'),
    ('gouda-cheese', 'cheddar', 'substitute'),
    ('sour-cream', 'yogurt', 'substitute'),
    ('bacon', 'garlic', 'synergy'),
    ('garlic', 'bacon', 'synergy'),
    ('bacon', 'onion', 'synergy'),
    ('onion', 'bacon', 'synergy'),
    ('bacon', 'tofu', 'substitute'),
    ('oyster-sauce', 'lemon', 'synergy'),
    ('lemon', 'oyster-sauce', 'synergy'),
    ('oyster-sauce', 'rice', 'synergy'),
    ('rice', 'oyster-sauce', 'synergy'),
    ('oyster-sauce', 'chickpeas', 'substitute'),
    ('chilli-sauce', 'rice', 'synergy'),
    ('rice', 'chilli-sauce', 'synergy'),
    ('chilli-sauce', 'yogurt', 'synergy'),
    ('yogurt', 'chilli-sauce', 'synergy'),
    ('pork', 'garlic', 'synergy'),
    ('garlic', 'pork', 'synergy'),
    ('pork', 'onion', 'synergy'),
    ('onion', 'pork', 'synergy'),
    ('pork', 'tofu', 'substitute'),
    ('ground-beef', 'garlic', 'synergy'),
    ('garlic', 'ground-beef', 'synergy'),
    ('ground-beef', 'onion', 'synergy'),
    ('onion', 'ground-beef', 'synergy'),
    ('ground-beef', 'tofu', 'substitute'),
    ('lean-minced-beef', 'garlic', 'synergy'),
    ('garlic', 'lean-minced-beef', 'synergy'),
    ('lean-minced-beef', 'onion', 'synergy'),
    ('onion', 'lean-minced-beef', 'synergy'),
    ('lean-minced-beef', 'tofu', 'substitute'),
    ('red-chilli-flakes', 'rice', 'synergy'),
    ('rice', 'red-chilli-flakes', 'synergy'),
    ('red-chilli-flakes', 'yogurt', 'synergy'),
    ('yogurt', 'red-chilli-flakes', 'synergy'),
    ('basil', 'garlic', 'synergy'),
    ('garlic', 'basil', 'synergy'),
    ('basil', 'lemon', 'synergy'),
    ('lemon', 'basil', 'synergy'),
    ('basil', 'tomato', 'synergy'),
    ('tomato', 'basil', 'synergy'),
    ('basil', 'mozzarella', 'synergy'),
    ('mozzarella', 'basil', 'synergy'),
    ('quinoa', 'rice', 'substitute'),
    ('chili-powder', 'rice', 'synergy'),
    ('rice', 'chili-powder', 'synergy'),
    ('chili-powder', 'yogurt', 'synergy'),
    ('yogurt', 'chili-powder', 'synergy'),
    ('smoked-paprika', 'rice', 'synergy'),
    ('rice', 'smoked-paprika', 'synergy'),
    ('smoked-paprika', 'yogurt', 'synergy'),
    ('yogurt', 'smoked-paprika', 'synergy'),
    ('shredded-mexican-cheese', 'bread', 'synergy'),
    ('bread', 'shredded-mexican-cheese', 'synergy'),
    ('shredded-mexican-cheese', 'tomato', 'synergy'),
    ('tomato', 'shredded-mexican-cheese', 'synergy'),
    ('shredded-mexican-cheese', 'cheddar', 'substitute'),
    ('cilantro', 'garlic', 'synergy'),
    ('garlic', 'cilantro', 'synergy'),
    ('cilantro', 'lemon', 'synergy'),
    ('lemon', 'cilantro', 'synergy'),
    ('queso-fresco', 'bread', 'synergy'),
    ('bread', 'queso-fresco', 'synergy'),
    ('queso-fresco', 'tomato', 'synergy'),
    ('tomato', 'queso-fresco', 'synergy'),
    ('queso-fresco', 'cheddar', 'substitute'),
    ('beef', 'garlic', 'synergy'),
    ('garlic', 'beef', 'synergy'),
    ('beef', 'onion', 'synergy'),
    ('onion', 'beef', 'synergy'),
    ('beef', 'tofu', 'substitute'),
    ('paprika', 'rice', 'synergy'),
    ('rice', 'paprika', 'synergy'),
    ('paprika', 'yogurt', 'synergy'),
    ('yogurt', 'paprika', 'synergy'),
    ('cheese', 'bread', 'synergy'),
    ('bread', 'cheese', 'synergy'),
    ('cheese', 'tomato', 'synergy'),
    ('tomato', 'cheese', 'synergy'),
    ('cheese', 'cheddar', 'substitute'),
    ('feta', 'bread', 'synergy'),
    ('bread', 'feta', 'synergy'),
    ('feta', 'tomato', 'synergy'),
    ('tomato', 'feta', 'synergy'),
    ('feta', 'cheddar', 'substitute'),
    ('chicken-legs', 'garlic', 'synergy'),
    ('garlic', 'chicken-legs', 'synergy'),
    ('chicken-legs', 'onion', 'synergy'),
    ('onion', 'chicken-legs', 'synergy'),
    ('chicken-legs', 'tofu', 'substitute'),
    ('chicken-wings', 'garlic', 'synergy'),
    ('garlic', 'chicken-wings', 'synergy'),
    ('chicken-wings', 'onion', 'synergy'),
    ('onion', 'chicken-wings', 'synergy'),
    ('chicken-wings', 'tofu', 'substitute'),
    ('mint', 'garlic', 'synergy'),
    ('garlic', 'mint', 'synergy'),
    ('mint', 'lemon', 'synergy'),
    ('lemon', 'mint', 'synergy'),
    ('cottage-cheese', 'bread', 'synergy'),
    ('bread', 'cottage-cheese', 'synergy'),
    ('cottage-cheese', 'tomato', 'synergy'),
    ('tomato', 'cottage-cheese', 'synergy'),
    ('cottage-cheese', 'cheddar', 'substitute'),
    ('chives', 'garlic', 'synergy'),
    ('garlic', 'chives', 'synergy'),
    ('chives', 'lemon', 'synergy'),
    ('lemon', 'chives', 'synergy'),
    ('fish-fillet', 'lemon', 'synergy'),
    ('lemon', 'fish-fillet', 'synergy'),
    ('fish-fillet', 'rice', 'synergy'),
    ('rice', 'fish-fillet', 'synergy'),
    ('fish-fillet', 'chickpeas', 'substitute'),
    ('ground-pork', 'garlic', 'synergy'),
    ('garlic', 'ground-pork', 'synergy'),
    ('ground-pork', 'onion', 'synergy'),
    ('onion', 'ground-pork', 'synergy'),
    ('ground-pork', 'tofu', 'substitute'),
    ('fish-stock', 'lemon', 'synergy'),
    ('lemon', 'fish-stock', 'synergy'),
    ('fish-stock', 'rice', 'synergy'),
    ('rice', 'fish-stock', 'synergy'),
    ('fish-stock', 'chickpeas', 'substitute'),
    ('shrimp', 'lemon', 'synergy'),
    ('lemon', 'shrimp', 'synergy'),
    ('shrimp', 'rice', 'synergy'),
    ('rice', 'shrimp', 'synergy'),
    ('shrimp', 'chickpeas', 'substitute'),
    ('minced-pork', 'garlic', 'synergy'),
    ('garlic', 'minced-pork', 'synergy'),
    ('minced-pork', 'onion', 'synergy'),
    ('onion', 'minced-pork', 'synergy'),
    ('minced-pork', 'tofu', 'substitute'),
    ('salsa-lizano', 'rice', 'synergy'),
    ('rice', 'salsa-lizano', 'synergy'),
    ('salsa-lizano', 'yogurt', 'synergy'),
    ('yogurt', 'salsa-lizano', 'synergy'),
    ('cayenne-pepper', 'rice', 'synergy'),
    ('rice', 'cayenne-pepper', 'synergy'),
    ('cayenne-pepper', 'yogurt', 'synergy'),
    ('yogurt', 'cayenne-pepper', 'synergy'),
    ('monterey-jack-cheese', 'bread', 'synergy'),
    ('bread', 'monterey-jack-cheese', 'synergy'),
    ('monterey-jack-cheese', 'tomato', 'synergy'),
    ('tomato', 'monterey-jack-cheese', 'synergy'),
    ('monterey-jack-cheese', 'cheddar', 'substitute'),
    ('colby-jack-cheese', 'bread', 'synergy'),
    ('bread', 'colby-jack-cheese', 'synergy'),
    ('colby-jack-cheese', 'tomato', 'synergy'),
    ('tomato', 'colby-jack-cheese', 'synergy'),
    ('colby-jack-cheese', 'cheddar', 'substitute'),
    ('dried-mint', 'garlic', 'synergy'),
    ('garlic', 'dried-mint', 'synergy'),
    ('dried-mint', 'lemon', 'synergy'),
    ('lemon', 'dried-mint', 'synergy'),
    ('lamb-leg', 'garlic', 'synergy'),
    ('garlic', 'lamb-leg', 'synergy'),
    ('lamb-leg', 'onion', 'synergy'),
    ('onion', 'lamb-leg', 'synergy'),
    ('lamb-leg', 'tofu', 'substitute'),
    ('mozzarella-balls', 'bread', 'synergy'),
    ('bread', 'mozzarella-balls', 'synergy'),
    ('mozzarella-balls', 'tomato', 'synergy'),
    ('tomato', 'mozzarella-balls', 'synergy'),
    ('mozzarella-balls', 'cheddar', 'substitute'),
    ('fresh-basil', 'garlic', 'synergy'),
    ('garlic', 'fresh-basil', 'synergy'),
    ('fresh-basil', 'lemon', 'synergy'),
    ('lemon', 'fresh-basil', 'synergy'),
    ('fresh-basil', 'tomato', 'synergy'),
    ('tomato', 'fresh-basil', 'synergy'),
    ('fresh-basil', 'mozzarella', 'synergy'),
    ('mozzarella', 'fresh-basil', 'synergy'),
    ('chicken-thighs', 'garlic', 'synergy'),
    ('garlic', 'chicken-thighs', 'synergy'),
    ('chicken-thighs', 'onion', 'synergy'),
    ('onion', 'chicken-thighs', 'synergy'),
    ('chicken-thighs', 'tofu', 'substitute'),
    ('fish-sauce', 'lemon', 'synergy'),
    ('lemon', 'fish-sauce', 'synergy'),
    ('fish-sauce', 'rice', 'synergy'),
    ('rice', 'fish-sauce', 'synergy'),
    ('fish-sauce', 'chickpeas', 'substitute'),
    ('red-chilli', 'rice', 'synergy'),
    ('rice', 'red-chilli', 'synergy'),
    ('red-chilli', 'yogurt', 'synergy'),
    ('yogurt', 'red-chilli', 'synergy'),
    ('flank-steak', 'garlic', 'synergy'),
    ('garlic', 'flank-steak', 'synergy'),
    ('flank-steak', 'onion', 'synergy'),
    ('onion', 'flank-steak', 'synergy'),
    ('flank-steak', 'tofu', 'substitute'),
    ('achiote-paste', 'rice', 'synergy'),
    ('rice', 'achiote-paste', 'synergy'),
    ('achiote-paste', 'yogurt', 'synergy'),
    ('yogurt', 'achiote-paste', 'synergy'),
    ('sausages', 'garlic', 'synergy'),
    ('garlic', 'sausages', 'synergy'),
    ('sausages', 'onion', 'synergy'),
    ('onion', 'sausages', 'synergy'),
    ('sausages', 'tofu', 'substitute'),
    ('full-fat-sour-cream', 'yogurt', 'substitute'),
    ('lamb', 'garlic', 'synergy'),
    ('garlic', 'lamb', 'synergy'),
    ('lamb', 'onion', 'synergy'),
    ('onion', 'lamb', 'synergy'),
    ('lamb', 'tofu', 'substitute'),
    ('skirty-steak', 'garlic', 'synergy'),
    ('garlic', 'skirty-steak', 'synergy'),
    ('skirty-steak', 'onion', 'synergy'),
    ('onion', 'skirty-steak', 'synergy'),
    ('skirty-steak', 'tofu', 'substitute')
) as v(ingredient_id, related_id, kind)
where exists (select 1 from public.ingredients i where i.id = v.ingredient_id)
  and exists (select 1 from public.ingredients i where i.id = v.related_id)
on conflict do nothing;
