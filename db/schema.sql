-- Safe to run again: it only creates what is missing.
create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);
create unique index if not exists users_email on users (lower(email));

-- Only a hash of the session token is kept, so a copy of this table cannot sign anyone in.
create table if not exists sessions (
  token_hash text primary key,
  user_id    uuid not null references users on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_user on sessions (user_id);

create table if not exists failed_signins (
  email text not null,
  at    timestamptz not null default now()
);
create index if not exists failed_signins_email on failed_signins (email, at);

-- One row per habit, to-do, goal, day, book, and so on.
create table if not exists items (
  user_id    uuid not null references users on delete cascade,
  collection text not null,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, collection, id)
);

create table if not exists photos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users on delete cascade,
  mime       text not null,
  bytes      bytea not null,
  created_at timestamptz not null default now()
);
create index if not exists photos_user on photos (user_id);

-- Plain columns for money, handy for your own SQL.
create or replace view money_by_month with (security_invoker = true) as
select user_id, data->>'month' as month, data->>'kind' as kind, data->>'name' as category,
       (data->>'amount')::numeric as amount, data->>'note' as note
from items where collection = 'money';

-- Only the app, which owns these tables, may read them. This also shuts out the public web API that Supabase can switch on.
alter table users enable row level security;
alter table sessions enable row level security;
alter table failed_signins enable row level security;
alter table items enable row level security;
alter table photos enable row level security;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on users, sessions, failed_signins, items, photos, money_by_month from %I', r);
    end if;
  end loop;
end $$;
