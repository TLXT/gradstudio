-- Public catalogue (docs/api/02-catalogue.md). Read only through GET /api/catalogue.
-- Order of lists is kept in a "position" column. Cover/hero photo ids are plain text on purpose:
-- photos point to services and services point to photos, and a missing photo must not break the page.

create table if not exists catalogue_studio (
  id          text primary key,
  name        text not null check (char_length(name) between 1 and 100),
  headline    text not null check (char_length(headline) between 1 and 200),
  description text not null check (char_length(description) between 1 and 2000),
  hero_photo_id text
);

create table if not exists catalogue_process_steps (
  id          text primary key,
  studio_id   text not null references catalogue_studio(id) on delete cascade,
  position    integer not null,
  title       text not null check (char_length(title) between 1 and 100),
  description text not null check (char_length(description) between 1 and 500)
);

create table if not exists catalogue_shoot_types (
  id       text primary key,
  position integer not null,
  name     text not null check (char_length(name) between 1 and 100)
);

create table if not exists catalogue_services (
  id             text primary key,
  position       integer not null,
  name           text not null check (char_length(name) between 1 and 100),
  description    text not null check (char_length(description) between 1 and 1000),
  shoot_type     text not null check (char_length(shoot_type) between 1 and 100),
  shoot_type_id  text references catalogue_shoot_types(id),
  cover_photo_id text
);

create table if not exists catalogue_photos (
  id           text primary key,
  position     integer not null,
  service_id   text not null references catalogue_services(id),
  src          text not null check (src like '/shared/%' and src not like '%..%' and src !~ '^[a-z]+:'),
  alt          text not null check (char_length(alt) between 1 and 300),
  caption      text not null check (char_length(caption) between 1 and 300),
  width        integer not null check (width >= 1),
  height       integer not null check (height >= 1),
  author       text not null,
  source_url   text not null,
  license_name text not null,
  license_url  text not null
);

create table if not exists catalogue_extras (
  id           text primary key,
  position     integer not null,
  name         text not null check (char_length(name) between 1 and 100),
  description  text not null check (char_length(description) between 1 and 500),
  price_vnd    integer check (price_vnd >= 0),
  pricing_note text not null check (char_length(pricing_note) between 1 and 300)
);

create table if not exists catalogue_packages (
  id                text primary key,
  service_id        text not null references catalogue_services(id),
  position          integer not null,
  name              text not null check (char_length(name) between 1 and 120),
  price_vnd         integer check (price_vnd >= 0),
  price_unit        text not null check (price_unit in ('booking', 'person')),
  is_starting_price boolean not null,
  duration_minutes  integer check (duration_minutes >= 1),
  photo_quota       integer check (photo_quota >= 1),
  features          text[] not null default '{}',
  cover_photo_id    text,
  eyebrow           text not null check (char_length(eyebrow) between 1 and 150),
  description       text not null check (char_length(description) between 1 and 1000)
);

create table if not exists catalogue_package_extras (
  package_id text not null references catalogue_packages(id) on delete cascade,
  extra_id   text not null references catalogue_extras(id),
  position   integer not null,
  primary key (package_id, extra_id)
);

create table if not exists catalogue_reviews (
  id          text primary key,
  position    integer not null,
  package_id  text references catalogue_packages(id),
  author_name text not null check (char_length(author_name) between 1 and 100),
  text        text not null check (char_length(text) between 1 and 1000),
  rating      integer not null check (rating between 1 and 5),
  is_demo     boolean not null
);

-- Zero or one row: the background video, as the contract describes it.
create table if not exists catalogue_hero_video (
  id               text primary key,
  src              text not null,
  mime_type        text not null check (mime_type = 'video/mp4'),
  width            integer not null,
  height           integer not null,
  duration_seconds numeric not null check (duration_seconds > 0 and duration_seconds <= 600),
  poster_src       text not null,
  poster_alt       text not null,
  poster_width     integer not null,
  poster_height    integer not null,
  source_photo_ids text[] not null default '{}',
  creator          text,
  provenance_url   text not null,
  license_name     text not null,
  license_url      text not null
);

create table if not exists catalogue_albums (
  id             text primary key,
  position       integer not null,
  title          text not null check (char_length(title) between 1 and 120),
  service_id     text not null references catalogue_services(id),
  package_id     text not null references catalogue_packages(id),
  cover_photo_id text not null,
  spreads        jsonb not null default '[]'
);

create table if not exists catalogue_slides (
  id                 text primary key,
  position           integer not null,
  title              text not null check (char_length(title) between 1 and 120),
  service_id         text not null references catalogue_services(id),
  package_id         text not null references catalogue_packages(id),
  album_id           text not null references catalogue_albums(id),
  main_photo_id      text not null,
  companion_photo_id text not null,
  note_title         text not null,
  note_body          text not null
);

create table if not exists catalogue_style_frames (
  photo_id text primary key,
  position integer not null,
  title    text not null
);
