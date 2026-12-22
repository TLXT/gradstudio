-- The customer's saved photo selection (docs/api/09-gallery.md). Replaced as a whole by PUT .../gallery/selection.
create table if not exists gallery_selections (
  booking_id text not null,
  photo_id   text not null references previews (id),
  position   integer not null,                                -- order of the last successful PUT
  primary key (booking_id, photo_id),
  unique (booking_id, position)
);
