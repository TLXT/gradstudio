-- Staff jobs and uploaded preview photos (docs/api/08-jobs.md).
create table if not exists jobs (
  id          text primary key check (char_length(id) between 1 and 128),
  booking_id  text not null,
  assignee_id text not null references users (id),
  title       text not null,
  task_type   text not null check (task_type in ('makeup', 'shoot', 'edit')),
  status      text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  starts_at   timestamptz,
  ends_at     timestamptz,
  location    text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists jobs_assignee on jobs (assignee_id, starts_at);
create index if not exists jobs_booking on jobs (booking_id);
-- A booking has at most one job of each type (edit is created once, on the first saved selection).
create unique index if not exists jobs_one_per_type on jobs (booking_id, task_type) where status <> 'cancelled';

create table if not exists previews (
  id           text primary key check (char_length(id) between 1 and 128),
  booking_id   text not null,
  job_id       text references jobs (id),
  storage_key  text not null check (storage_key ~ '^[a-f0-9]{32}\.(png|jpg)$' or storage_key like 'seed:%'),
  mime         text not null check (mime in ('image/jpeg', 'image/png')),
  size_bytes   integer not null check (size_bytes between 1 and 5242880),
  alt          text not null default '',
  position     integer not null,                              -- upload order inside the booking
  uploaded_at  timestamptz not null default now(),
  unique (booking_id, position)
);
create index if not exists previews_booking on previews (booking_id, position);
