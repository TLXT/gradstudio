import { ApiError } from '../../api/client.js';

const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
export const formatPrice = (item) =>
  item.priceVnd === null
    ? 'Liên hệ báo giá'
    : `${item.isStartingPrice ? 'Từ ' : ''}${money.format(item.priceVnd)}${item.priceUnit === 'person' ? '/người' : '/gói'}`;
export const photosForService = (photos, serviceId) => photos.filter((photo) => photo.serviceId === serviceId);
export const includedExtras = (item, extras) =>
  item.includedExtraIds.map((id) => extras.find((extra) => extra.id === id)).filter(Boolean);
export function stylePhotos(catalogue) {
  return (catalogue.presentation.styleFrames ?? []).flatMap(({ photoId, title }) => {
    const photo = catalogue.photos.find((item) => item.id === photoId);
    return photo ? [{ ...photo, title }] : [];
  });
}
export function localPhotoPath(value) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/shared/') ||
    /[\\\s?#]/u.test(value) ||
    /%(?:2f|5c)/i.test(value)
  )
    return false;
  try {
    return !decodeURIComponent(value)
      .split('/')
      .some((part) => part === '..' || part === '.');
  } catch {
    return false;
  }
}
export function validateCatalogue(data) {
  const fail = () => {
    throw new ApiError('Chưa đọc được danh mục dịch vụ. Vui lòng thử lại.', { status: 502, code: 'INVALID_RESPONSE' });
  };
  const array = (value) => {
    if (!Array.isArray(value)) fail();
    return value;
  };
  const string = (value) => {
    if (typeof value !== 'string' || !value.length) fail();
  };
  const object = (value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail();
    return value;
  };
  const positive = (value) => {
    if (value !== null && (!Number.isSafeInteger(value) || value < 1)) fail();
  };
  const price = (value) => {
    if (value !== null && (!Number.isSafeInteger(value) || value < 0)) fail();
  };
  const webLink = (value) => {
    try {
      if (!['https:', 'http:'].includes(new URL(value).protocol)) fail();
    } catch {
      fail();
    }
  };
  object(data);
  const studio = object(data.studio);
  for (const key of ['id', 'name', 'headline', 'description']) string(studio[key]);
  if (studio.heroPhotoId !== null) string(studio.heroPhotoId);
  for (const step of array(studio.processSteps)) {
    object(step);
    for (const key of ['id', 'title', 'description']) string(step[key]);
  }
  for (const service of array(data.services)) {
    object(service);
    for (const key of ['id', 'name', 'description', 'shootType']) string(service[key]);
    for (const item of array(service.packages)) {
      object(item);
      for (const key of ['id', 'name', 'serviceId']) string(item[key]);
      price(item.priceVnd);
      positive(item.durationMinutes);
      positive(item.photoQuota);
      if (!['booking', 'person'].includes(item.priceUnit) || typeof item.isStartingPrice !== 'boolean') fail();
      array(item.features).forEach(string);
      array(item.includedExtraIds).forEach(string);
    }
  }
  for (const extra of array(data.extras)) {
    object(extra);
    for (const key of ['id', 'name', 'description', 'pricingNote']) string(extra[key]);
    price(extra.priceVnd);
  }
  for (const photo of array(data.photos)) {
    object(photo);
    for (const key of ['id', 'serviceId', 'alt', 'caption', 'author', 'licenseName']) string(photo[key]);
    if (
      !localPhotoPath(photo.src) ||
      !Number.isSafeInteger(photo.width) ||
      photo.width < 1 ||
      !Number.isSafeInteger(photo.height) ||
      photo.height < 1
    )
      fail();
    webLink(photo.sourceUrl);
    webLink(photo.licenseUrl);
  }
  for (const review of array(data.reviews)) {
    object(review);
    for (const key of ['id', 'authorName', 'text']) string(review[key]);
    if (
      !Number.isInteger(review.rating) ||
      review.rating < 1 ||
      review.rating > 5 ||
      typeof review.isDemo !== 'boolean'
    )
      fail();
  }
  array(data.shootTypes);
  const presentation = object(data.presentation);
  const nullableString = (value) => {
    if (value !== null) string(value);
  };
  if (presentation.heroVideo !== null) {
    const video = object(presentation.heroVideo);
    for (const key of ['id', 'posterAlt', 'licenseName']) string(video[key]);
    if (!localPhotoPath(video.src) || !localPhotoPath(video.posterSrc) || video.mimeType !== 'video/mp4') fail();
    for (const key of ['width', 'height', 'posterWidth', 'posterHeight'])
      if (!Number.isInteger(video[key]) || video[key] < 1 || video[key] > 16384) fail();
    if (!Number.isFinite(video.durationSeconds) || video.durationSeconds <= 0 || video.durationSeconds > 600) fail();
    array(video.sourcePhotoIds).forEach(string);
    nullableString(video.creator);
    webLink(video.provenanceUrl);
    webLink(video.licenseUrl);
  }
  for (const service of data.services)
    for (const item of service.packages) {
      nullableString(item.coverPhotoId);
      string(item.eyebrow);
      string(item.description);
    }
  for (const slide of array(presentation.slides)) {
    object(slide);
    for (const key of ['id', 'title', 'serviceId', 'packageId', 'albumId', 'mainPhotoId', 'companionPhotoId'])
      string(slide[key]);
    object(slide.note);
    string(slide.note.title);
    string(slide.note.body);
  }
  for (const frame of array(presentation.styleFrames ?? [])) {
    object(frame);
    string(frame.photoId);
    string(frame.title);
  }
  for (const album of array(presentation.albums)) {
    object(album);
    for (const key of ['id', 'title', 'serviceId', 'packageId', 'coverPhotoId']) string(album[key]);
    for (const spread of array(album.spreads)) {
      object(spread);
      string(spread.id);
      const pages = array(spread.pages);
      if (pages.length !== 0 && pages.length !== 2) fail();
      for (const page of pages) {
        object(page);
        string(page.id);
        nullableString(page.title);
        nullableString(page.body);
        if (!['intro', 'featured', 'pair-stacked', 'pair-side-by-side'].includes(page.layout)) fail();
        const ids = array(page.photoIds);
        ids.forEach(string);
        if (ids.length > (page.layout === 'intro' ? 0 : page.layout === 'featured' ? 1 : 2)) fail();
      }
    }
  }
  return data;
}
