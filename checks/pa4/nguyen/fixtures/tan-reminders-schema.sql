-- Test reference only; unchanged schema from TLXT/gradstudio, Tan's #35.
-- Source commit: 29157bf557ba96fb8ac19a370720c69a34c63680
-- Path: server/src/modules/reminders/schema.sql
-- Used only in the isolated PostgreSQL test cluster; not a production fallback.
-- Reminders (docs/api/07-reminders.md "## Changes" 18/12/2026). Nguyen's R9 job only updates email_status and sent_at.
create table if not exists reminders (
  id           text primary key,
  booking_id   text not null,
  scheduled_at timestamptz not null,                          -- milestone_at minus getReminderOffsetHours()
  milestone_at timestamptz not null,
  channels     text[] not null default array['account', 'email']::text[] check (channels <@ array['account', 'email']::text[]),
  email_status text not null default 'pending' check (email_status in ('pending', 'sent', 'failed', 'cancelled')),
  message      text not null,
  sent_at      timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists reminders_booking on reminders (booking_id);
create index if not exists reminders_due on reminders (scheduled_at) where email_status = 'pending';
