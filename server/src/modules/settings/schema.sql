create table if not exists studio_settings (
  id text primary key check (id = 'studio'),
  opens_at time not null,
  closes_at time not null,
  reminder_offset_hours integer not null check (reminder_offset_hours between 1 and 168),
  time_zone text not null check (time_zone = 'Asia/Ho_Chi_Minh'),
  check (opens_at < closes_at)
);
alter table studio_settings enable row level security;
