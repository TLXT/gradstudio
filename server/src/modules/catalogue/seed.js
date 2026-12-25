'use strict';
// Loads the demo catalogue from data.json (same content as the example in docs/api/02-catalogue.md).
// Every row is an upsert, so running the seed again gives the same rows and never duplicates.
const data = require('./data.json');

async function seed(client) {
  const { studio, services, shootTypes, extras, photos, reviews, presentation, packages } = data;
  const q = (text, params) => client.query(text, params);

  await q(
    `insert into catalogue_studio (id, name, headline, description, hero_photo_id)
     values ($1, $2, $3, $4, $5)
     on conflict (id) do update set name = excluded.name, headline = excluded.headline,
       description = excluded.description, hero_photo_id = excluded.hero_photo_id`,
    [studio.id, studio.name, studio.headline, studio.description, studio.heroPhotoId],
  );
  for (const [i, s] of studio.processSteps.entries()) {
    await q(
      `insert into catalogue_process_steps (id, studio_id, position, title, description)
       values ($1, $2, $3, $4, $5)
       on conflict (id) do update set studio_id = excluded.studio_id, position = excluded.position,
         title = excluded.title, description = excluded.description`,
      [s.id, studio.id, i, s.title, s.description],
    );
  }
  for (const [i, t] of shootTypes.entries()) {
    await q(
      `insert into catalogue_shoot_types (id, position, name) values ($1, $2, $3)
       on conflict (id) do update set position = excluded.position, name = excluded.name`,
      [t.id, i, t.name],
    );
  }
  for (const [i, s] of services.entries()) {
    await q(
      `insert into catalogue_services (id, position, name, description, shoot_type, shoot_type_id, cover_photo_id)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (id) do update set position = excluded.position, name = excluded.name,
         description = excluded.description, shoot_type = excluded.shoot_type,
         shoot_type_id = excluded.shoot_type_id, cover_photo_id = excluded.cover_photo_id`,
      [s.id, i, s.name, s.description, s.shootType, s.shootTypeId, s.coverPhotoId],
    );
  }
  for (const [i, p] of photos.entries()) {
    await q(
      `insert into catalogue_photos (id, position, service_id, src, alt, caption, width, height,
         author, source_url, license_name, license_url)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       on conflict (id) do update set position = excluded.position, service_id = excluded.service_id,
         src = excluded.src, alt = excluded.alt, caption = excluded.caption, width = excluded.width,
         height = excluded.height, author = excluded.author, source_url = excluded.source_url,
         license_name = excluded.license_name, license_url = excluded.license_url`,
      [
        p.id,
        i,
        p.serviceId,
        p.src,
        p.alt,
        p.caption,
        p.width,
        p.height,
        p.author,
        p.sourceUrl,
        p.licenseName,
        p.licenseUrl,
      ],
    );
  }
  for (const [i, e] of extras.entries()) {
    await q(
      `insert into catalogue_extras (id, position, name, description, price_vnd, pricing_note)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (id) do update set position = excluded.position, name = excluded.name,
         description = excluded.description, price_vnd = excluded.price_vnd,
         pricing_note = excluded.pricing_note`,
      [e.id, i, e.name, e.description, e.priceVnd, e.pricingNote],
    );
  }
  for (const [i, p] of packages.entries()) {
    await q(
      `insert into catalogue_packages (id, service_id, position, name, price_vnd, price_unit, is_starting_price,
         duration_minutes, photo_quota, features, cover_photo_id, eyebrow, description)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       on conflict (id) do update set service_id = excluded.service_id, position = excluded.position,
         name = excluded.name, price_vnd = excluded.price_vnd, price_unit = excluded.price_unit,
         is_starting_price = excluded.is_starting_price, duration_minutes = excluded.duration_minutes,
         photo_quota = excluded.photo_quota, features = excluded.features,
         cover_photo_id = excluded.cover_photo_id, eyebrow = excluded.eyebrow,
         description = excluded.description`,
      [
        p.id,
        p.serviceId,
        i,
        p.name,
        p.priceVnd,
        p.priceUnit,
        p.isStartingPrice,
        p.durationMinutes,
        p.photoQuota,
        p.features,
        p.coverPhotoId,
        p.eyebrow,
        p.description,
      ],
    );
    for (const [j, extraId] of p.includedExtraIds.entries()) {
      await q(
        `insert into catalogue_package_extras (package_id, extra_id, position) values ($1, $2, $3)
         on conflict (package_id, extra_id) do update set position = excluded.position`,
        [p.id, extraId, j],
      );
    }
  }
  for (const [i, r] of reviews.entries()) {
    await q(
      `insert into catalogue_reviews (id, position, package_id, author_name, text, rating, is_demo)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (id) do update set position = excluded.position, package_id = excluded.package_id,
         author_name = excluded.author_name, text = excluded.text, rating = excluded.rating,
         is_demo = excluded.is_demo`,
      [r.id, i, r.packageId, r.authorName, r.text, r.rating, r.isDemo],
    );
  }

  const v = presentation.heroVideo;
  if (v) {
    await q(
      `insert into catalogue_hero_video (id, src, mime_type, width, height, duration_seconds, poster_src,
         poster_alt, poster_width, poster_height, source_photo_ids, creator, provenance_url,
         license_name, license_url)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       on conflict (id) do update set src = excluded.src, mime_type = excluded.mime_type,
         width = excluded.width, height = excluded.height, duration_seconds = excluded.duration_seconds,
         poster_src = excluded.poster_src, poster_alt = excluded.poster_alt,
         poster_width = excluded.poster_width, poster_height = excluded.poster_height,
         source_photo_ids = excluded.source_photo_ids, creator = excluded.creator,
         provenance_url = excluded.provenance_url, license_name = excluded.license_name,
         license_url = excluded.license_url`,
      [
        v.id,
        v.src,
        v.mimeType,
        v.width,
        v.height,
        v.durationSeconds,
        v.posterSrc,
        v.posterAlt,
        v.posterWidth,
        v.posterHeight,
        v.sourcePhotoIds,
        v.creator,
        v.provenanceUrl,
        v.licenseName,
        v.licenseUrl,
      ],
    );
  }
  for (const [i, a] of presentation.albums.entries()) {
    await q(
      `insert into catalogue_albums (id, position, title, service_id, package_id, cover_photo_id, spreads)
       values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (id) do update set position = excluded.position, title = excluded.title,
         service_id = excluded.service_id, package_id = excluded.package_id,
         cover_photo_id = excluded.cover_photo_id, spreads = excluded.spreads`,
      [a.id, i, a.title, a.serviceId, a.packageId, a.coverPhotoId, JSON.stringify(a.spreads)],
    );
  }
  for (const [i, s] of presentation.slides.entries()) {
    await q(
      `insert into catalogue_slides (id, position, title, service_id, package_id, album_id, main_photo_id,
         companion_photo_id, note_title, note_body)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       on conflict (id) do update set position = excluded.position, title = excluded.title,
         service_id = excluded.service_id, package_id = excluded.package_id, album_id = excluded.album_id,
         main_photo_id = excluded.main_photo_id, companion_photo_id = excluded.companion_photo_id,
         note_title = excluded.note_title, note_body = excluded.note_body`,
      [
        s.id,
        i,
        s.title,
        s.serviceId,
        s.packageId,
        s.albumId,
        s.mainPhotoId,
        s.companionPhotoId,
        s.note.title,
        s.note.body,
      ],
    );
  }
  for (const [i, f] of presentation.styleFrames.entries()) {
    await q(
      `insert into catalogue_style_frames (photo_id, position, title) values ($1, $2, $3)
       on conflict (photo_id) do update set position = excluded.position, title = excluded.title`,
      [f.photoId, i, f.title],
    );
  }
}

module.exports = { seed };
