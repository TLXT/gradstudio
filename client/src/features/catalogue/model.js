import { ApiError } from '../../api/client.js';

const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
export const formatPrice = item => item.priceVnd === null ? 'Liên hệ báo giá'
  : `${item.isStartingPrice ? 'Từ ' : ''}${money.format(item.priceVnd)}${item.priceUnit === 'person' ? '/người' : '/gói'}`;
export const photosForService = (photos, serviceId) => photos.filter(photo => photo.serviceId === serviceId);
export const includedExtras = (item, extras) => item.includedExtraIds.map(id => extras.find(extra => extra.id === id)).filter(Boolean);
export function localPhotoPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/shared/') || /[\\\s?#]/u.test(value) || /%(?:2f|5c)/i.test(value)) return false;
  try { return !decodeURIComponent(value).split('/').some(part => part === '..' || part === '.'); }
  catch { return false; }
}
export function validateCatalogue(data) {
  const fail = () => { throw new ApiError('Chưa đọc được danh mục dịch vụ. Vui lòng thử lại.', { status: 502, code: 'INVALID_RESPONSE' }); };
  const array = value => { if (!Array.isArray(value)) fail(); return value; };
  const string = value => { if (typeof value !== 'string' || !value.length) fail(); };
  const object = value => { if (!value || typeof value !== 'object' || Array.isArray(value)) fail(); return value; };
  const positive = value => { if (value !== null && (!Number.isSafeInteger(value) || value < 1)) fail(); };
  const price = value => { if (value !== null && (!Number.isSafeInteger(value) || value < 0)) fail(); };
  const webLink = value => { try { if (!['https:', 'http:'].includes(new URL(value).protocol)) fail(); } catch { fail(); } };
  object(data); const studio = object(data.studio);
  for (const key of ['id', 'name', 'headline', 'description']) string(studio[key]);
  if (studio.heroPhotoId !== null) string(studio.heroPhotoId);
  for (const step of array(studio.processSteps)) { object(step); for (const key of ['id', 'title', 'description']) string(step[key]); }
  for (const service of array(data.services)) {
    object(service); for (const key of ['id', 'name', 'description', 'shootType']) string(service[key]);
    for (const item of array(service.packages)) {
      object(item); for (const key of ['id', 'name', 'serviceId']) string(item[key]);
      price(item.priceVnd); positive(item.durationMinutes); positive(item.photoQuota);
      if (!['booking', 'person'].includes(item.priceUnit) || typeof item.isStartingPrice !== 'boolean') fail();
      array(item.features).forEach(string); array(item.includedExtraIds).forEach(string);
    }
  }
  for (const extra of array(data.extras)) { object(extra); for (const key of ['id', 'name', 'description', 'pricingNote']) string(extra[key]); price(extra.priceVnd); }
  for (const photo of array(data.photos)) {
    object(photo); for (const key of ['id', 'serviceId', 'alt', 'caption', 'author', 'licenseName']) string(photo[key]);
    if (!localPhotoPath(photo.src) || !Number.isSafeInteger(photo.width) || photo.width < 1 || !Number.isSafeInteger(photo.height) || photo.height < 1) fail();
    webLink(photo.sourceUrl); webLink(photo.licenseUrl);
  }
  for (const review of array(data.reviews)) {
    object(review); for (const key of ['id', 'authorName', 'text']) string(review[key]);
    if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5 || typeof review.isDemo !== 'boolean') fail();
  }
  array(data.shootTypes); return data;
}
