create table if not exists users (
  id            text primary key check (char_length(id) between 1 and 64),
  name          text not null check (char_length(name) between 1 and 100),
  email         text not null unique check (char_length(email) between 1 and 254 and email = lower(email)),
  password_hash text not null,
  role          text not null check (role in ('customer', 'admin', 'staff', 'superadmin')),
  created_at    timestamptz not null default now()
);
