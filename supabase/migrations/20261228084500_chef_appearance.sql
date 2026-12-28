alter table public.profiles
  add column skin_color text not null default 'default'
    check (length(trim(skin_color)) between 1 and 64),
  add column hair_color text not null default 'default'
    check (length(trim(hair_color)) between 1 and 64);
