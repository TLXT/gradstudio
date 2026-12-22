-- Booking foundation needs real conversation/proposal references before bookings is seeded.
-- Chat HTTP handlers are a later slice. No FK back from chat to the later bookings table.
create table if not exists conversations (
  id text primary key,
  customer_id text not null references users(id),
  package_id text,
  status text not null check (status in ('unanswered', 'advising', 'confirmed', 'completed')),
  created_at timestamptz not null,
  updated_at timestamptz not null
);
create table if not exists messages (
  id text primary key,
  conversation_id text not null references conversations(id),
  author_id text not null references users(id),
  kind text not null check (kind in ('text', 'booking_request', 'proposal')),
  text text,
  request_data jsonb,
  created_at timestamptz not null
);
create table if not exists proposals (
  id text primary key,
  conversation_id text not null references conversations(id),
  package_id text not null,
  schedule jsonb not null,
  status text not null check (status in ('pending', 'accepted', 'declined', 'superseded')),
  is_active boolean not null,
  created_at timestamptz not null,
  decided_at timestamptz,
  unique (id, conversation_id)
);
create unique index if not exists proposal_one_active on proposals(conversation_id) where is_active;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table proposals enable row level security;
-- Stable message order even with APP_NOW fixed and simultaneous requests.
alter table messages add column if not exists ordinal bigint generated always as identity;
create index if not exists messages_thread_order on messages(conversation_id, ordinal);
