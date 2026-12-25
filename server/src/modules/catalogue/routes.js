'use strict';
// GET /api/catalogue (docs/api/02-catalogue.md): public, read only, no query, no body.
const express = require('express');
const db = require('../../db');
const { AppError } = require('../../errors');

const router = express.Router();

const isEmptyBody = (body) =>
  body === undefined ||
  (body !== null && typeof body === 'object' && !Array.isArray(body) && Object.keys(body).length === 0);

// The contract names the key as query.<name> and body, so this is checked here and not with validateQuery.
function refuseQueryAndBody(req, res, next) {
  const fieldErrors = {};
  for (const name of Object.keys(req.query)) {
    fieldErrors[`query.${name}`] = `Tham số ${name} không được hỗ trợ.`;
  }
  if (!isEmptyBody(req.body)) fieldErrors.body = 'GET không nhận body.';
  if (Object.keys(fieldErrors).length > 0) {
    return next(new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', fieldErrors));
  }
  return next();
}

const all = async (text) => (await db.query(text)).rows;

async function loadCatalogue() {
  const [
    studioRows,
    steps,
    shootTypes,
    services,
    photos,
    extras,
    packages,
    packageExtras,
    reviews,
    videos,
    albums,
    slides,
    frames,
  ] = await Promise.all([
    all('select * from catalogue_studio order by id'),
    all('select * from catalogue_process_steps order by position'),
    all('select * from catalogue_shoot_types order by position'),
    all('select * from catalogue_services order by position'),
    all('select * from catalogue_photos order by position'),
    all('select * from catalogue_extras order by position'),
    all('select * from catalogue_packages order by position'),
    all('select * from catalogue_package_extras order by package_id, position'),
    all('select * from catalogue_reviews order by position'),
    all('select * from catalogue_hero_video order by id'),
    all('select * from catalogue_albums order by position'),
    all('select * from catalogue_slides order by position'),
    all('select * from catalogue_style_frames order by position'),
  ]);

  const s = studioRows[0];
  const studio = {
    id: s.id,
    name: s.name,
    headline: s.headline,
    description: s.description,
    heroPhotoId: s.hero_photo_id,
    processSteps: steps
      .filter((x) => x.studio_id === s.id)
      .map((x) => ({ id: x.id, title: x.title, description: x.description })),
  };

  const packageOut = (p) => ({
    id: p.id,
    serviceId: p.service_id,
    name: p.name,
    priceVnd: p.price_vnd,
    priceUnit: p.price_unit,
    isStartingPrice: p.is_starting_price,
    durationMinutes: p.duration_minutes,
    photoQuota: p.photo_quota,
    includedExtraIds: packageExtras.filter((x) => x.package_id === p.id).map((x) => x.extra_id),
    features: p.features,
    coverPhotoId: p.cover_photo_id,
    eyebrow: p.eyebrow,
    description: p.description,
  });

  const video = videos[0];
  return {
    studio,
    services: services.map((x) => ({
      id: x.id,
      name: x.name,
      description: x.description,
      shootType: x.shoot_type,
      coverPhotoId: x.cover_photo_id,
      shootTypeId: x.shoot_type_id,
      packages: packages.filter((p) => p.service_id === x.id).map(packageOut),
    })),
    shootTypes: shootTypes.map((x) => ({ id: x.id, name: x.name })),
    extras: extras.map((x) => ({
      id: x.id,
      name: x.name,
      description: x.description,
      priceVnd: x.price_vnd,
      pricingNote: x.pricing_note,
    })),
    photos: photos.map((x) => ({
      id: x.id,
      serviceId: x.service_id,
      src: x.src,
      alt: x.alt,
      caption: x.caption,
      width: x.width,
      height: x.height,
      author: x.author,
      sourceUrl: x.source_url,
      licenseName: x.license_name,
      licenseUrl: x.license_url,
    })),
    reviews: reviews.map((x) => ({
      id: x.id,
      packageId: x.package_id,
      authorName: x.author_name,
      rating: x.rating,
      text: x.text,
      isDemo: x.is_demo,
    })),
    presentation: {
      styleFrames: frames.map((x) => ({ photoId: x.photo_id, title: x.title })),
      heroVideo: video
        ? {
            id: video.id,
            src: video.src,
            mimeType: video.mime_type,
            width: video.width,
            height: video.height,
            durationSeconds: Number(video.duration_seconds),
            posterSrc: video.poster_src,
            posterAlt: video.poster_alt,
            posterWidth: video.poster_width,
            posterHeight: video.poster_height,
            sourcePhotoIds: video.source_photo_ids,
            creator: video.creator,
            provenanceUrl: video.provenance_url,
            licenseName: video.license_name,
            licenseUrl: video.license_url,
          }
        : null,
      slides: slides.map((x) => ({
        id: x.id,
        title: x.title,
        serviceId: x.service_id,
        packageId: x.package_id,
        albumId: x.album_id,
        mainPhotoId: x.main_photo_id,
        companionPhotoId: x.companion_photo_id,
        note: { title: x.note_title, body: x.note_body },
      })),
      albums: albums.map((x) => ({
        id: x.id,
        title: x.title,
        serviceId: x.service_id,
        packageId: x.package_id,
        coverPhotoId: x.cover_photo_id,
        spreads: x.spreads,
      })),
    },
  };
}

router.get('/catalogue', refuseQueryAndBody, async (req, res) => {
  res.json(await loadCatalogue());
});

module.exports = router;
