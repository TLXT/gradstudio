-- Payment sessions (docs/api/06-payments.md). booking_id points at Nguyen's bookings table (no FK: modules load in order and may be seeded alone).
create table if not exists payments (
  id            text primary key check (char_length(id) between 1 and 128),
  booking_id    text not null,
  kind          text not null check (kind in ('deposit', 'balance')),
  amount        integer not null check (amount > 0),         -- whole VND, copied from the booking when the session is made (R3)
  currency      text not null default 'VND' check (currency = 'VND'),
  status        text not null default 'pending' check (status in ('pending', 'succeeded', 'failed')),
  failure_code  text check (failure_code is null or failure_code = 'gateway_declined'),
  gateway_url   text not null,
  gateway_txn   text,                                         -- vnp_TransactionNo of the confirmed result
  created_at    timestamptz not null default now(),
  finalized_at  timestamptz
);
-- One waiting session per booking and kind, and one success per booking and kind: the database refuses a double apply (R8).
create unique index if not exists payments_one_pending on payments (booking_id, kind) where status = 'pending';
create unique index if not exists payments_one_success on payments (booking_id, kind) where status = 'succeeded';
create index if not exists payments_booking on payments (booking_id);
