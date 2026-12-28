alter table public.profiles
  add column name_color text not null default 'red'
    check (length(trim(name_color)) between 1 and 64),
  add column personality text not null default 'bold'
    check (length(trim(personality)) between 1 and 64);
