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

-- Keys the app makes for itself the first time it needs them: one pair signs notifications, one lets the clock in the database call the app.
create table if not exists app_keys (
  name  text primary key,
  value text not null
);

-- A phone or computer that asked for reminders as notifications.
create table if not exists push_devices (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users on delete cascade,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  zone       text not null,
  created_at timestamptz not null default now()
);
create index if not exists push_devices_user on push_devices (user_id);

-- Remembers what each device was told, so nothing arrives twice.
create table if not exists push_sent (
  device_id uuid not null references push_devices on delete cascade,
  item_id   text not null,
  due       timestamptz not null,
  primary key (device_id, item_id, due)
);

-- When a reminder should ring where that person is. Nine in the morning if it has no time. Null if it is done or cannot be read.
create or replace function reminder_due(d jsonb, zone text) returns timestamptz language plpgsql stable as $$
declare t timestamptz;
begin
  if d->>'done' = 'true' then return null; end if;
  t := ((d->>'date') || ' ' || coalesce(nullif(d->>'time', ''), '09:00'))::timestamp at time zone zone;
  if d->>'later' ~ '^[0-9]{12,14}$' then t := greatest(t, to_timestamp((d->>'later')::bigint / 1000)); end if;
  return t;
exception when others then return null;
end $$;

-- What has to be sent right now. Anything more than two hours late is left for the app itself to show.
create or replace view push_waiting with (security_invoker = true) as
select p.id as device_id, p.endpoint, p.p256dh, p.auth, i.id as item_id, i.data->>'text' as text, w.due
from push_devices p
join items i on i.user_id = p.user_id and i.collection = 'reminders'
cross join lateral (select reminder_due(i.data, p.zone) as due) w
where w.due <= now() and w.due > now() - interval '2 hours' and w.due > p.created_at
  and not exists (select 1 from push_sent s where s.device_id = p.id and s.item_id = i.id and s.due = w.due);

-- "Forgot password" links. Only a hash is kept, each works once and for an hour.
create table if not exists password_resets (
  token_hash text primary key,
  user_id    uuid not null references users on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists password_resets_user on password_resets (user_id);

-- Only the app, which owns these tables, may read them. This also shuts out the public web API that Supabase can switch on.
alter table users enable row level security;
alter table sessions enable row level security;
alter table failed_signins enable row level security;
alter table items enable row level security;
alter table photos enable row level security;
alter table app_keys enable row level security;
alter table push_devices enable row level security;
alter table push_sent enable row level security;
alter table password_resets enable row level security;
revoke execute on function reminder_due(jsonb, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on users, sessions, failed_signins, items, photos, money_by_month, app_keys, push_devices, push_sent, push_waiting, password_resets from %I', r);
    end if;
  end loop;
end $$;
