create table if not exists studio_resources (
  id text primary key check (char_length(id) between 1 and 64),
  name text not null check (char_length(name) between 1 and 100),
  kind text not null check (kind in ('makeup', 'photographer', 'room')),
  user_id text references users(id),
  check ((kind = 'room' and user_id is null) or (kind <> 'room' and user_id is not null))
);

create table if not exists resource_busy (
  id text primary key,
  resource_id text not null references studio_resources(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text not null,
  check (starts_at < ends_at)
);
create index if not exists resource_busy_resource_time on resource_busy(resource_id, starts_at, ends_at);

-- Express connects as the table owner. No direct access for Supabase Data API
-- roles is intended; policies must be deliberately added if that changes.
alter table studio_resources enable row level security;
alter table resource_busy enable row level security;
