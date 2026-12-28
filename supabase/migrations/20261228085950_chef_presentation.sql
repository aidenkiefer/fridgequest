alter table public.profiles
  add column presentation text not null default 'androgynous'
    check (length(trim(presentation)) between 1 and 64),
  add column eye_color text not null default 'cocoa'
    check (length(trim(eye_color)) between 1 and 64);
