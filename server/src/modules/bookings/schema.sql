-- TẠM (#35): bản bookings tối thiểu theo docs/plans/pa4-t-decisions.md, để #35 chạy được trước khi có #34.
-- Nguyên thay cả thư mục modules/bookings bằng bản của mình.
create table if not exists bookings (
  id               text primary key,
  customer_id      text not null references users (id),
  status           text not null check (status in ('pending_deposit', 'booked', 'completed', 'cancelled')),
  package_id       text not null,
  package_name     text not null,
  photo_quota      integer not null check (photo_quota > 0),
  total_amount     integer not null,
  deposit_amount   integer not null,
  balance_amount   integer not null,
  deposit_status   text not null default 'pending' check (deposit_status in ('pending', 'paid')),
  balance_status   text not null default 'pending' check (balance_status in ('pending', 'paid')),
  photographer_id  text not null references users (id),
  makeup_id        text references users (id),
  room_id          text not null,
  shoot_starts_at  timestamptz not null,
  shoot_ends_at    timestamptz not null,
  makeup_starts_at timestamptz,
  makeup_ends_at   timestamptz,
  final_file_url   text,
  photos_ready     boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
-- Busy time that does not come from a booking (in #34 this belongs to the schedule module).
create table if not exists resource_busy (
  resource_type text not null check (resource_type in ('staff', 'room')),
  resource_id   text not null,
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  reason        text not null,
  primary key (resource_type, resource_id, starts_at)
);
