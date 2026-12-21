-- package_id is the catalogue contract ID. Catalogue's DB module is not yet
-- present on this branch; its owner must supply the package FK/query in N3.
create table if not exists bookings (
  id text primary key,
  conversation_id text not null unique references conversations(id),
  proposal_id text not null unique,
  customer_id text not null references users(id),
  package_id text not null,
  package_name text not null,
  photo_quota integer not null check (photo_quota > 0),
  status text not null check (status in ('pending_deposit', 'booked', 'completed', 'cancelled')),
  total_amount integer not null check (total_amount > 0),
  deposit_amount integer not null check (deposit_amount > 0),
  balance_amount integer not null check (balance_amount >= 0),
  deposit_status text not null check (deposit_status in ('pending', 'paid')),
  balance_status text not null check (balance_status in ('pending', 'paid')),
  photographer_id text not null references studio_resources(id),
  makeup_id text references studio_resources(id),
  room_id text not null references studio_resources(id),
  shoot_starts_at timestamptz not null,
  shoot_ends_at timestamptz not null,
  makeup_starts_at timestamptz,
  makeup_ends_at timestamptz,
  final_file_url text,
  photos_ready boolean not null default false,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  foreign key (proposal_id, conversation_id) references proposals(id, conversation_id),
  check (deposit_amount + balance_amount = total_amount),
  check (shoot_starts_at < shoot_ends_at),
  check ((makeup_id is null and makeup_starts_at is null and makeup_ends_at is null) or
         (makeup_id is not null and makeup_starts_at is not null and makeup_ends_at is not null
          and makeup_starts_at < makeup_ends_at and makeup_ends_at <= shoot_starts_at))
);
create index if not exists bookings_shoot_resource_time on bookings(room_id, shoot_starts_at, shoot_ends_at)
  where status in ('booked', 'completed');
alter table bookings enable row level security;
