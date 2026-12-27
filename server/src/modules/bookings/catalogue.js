'use strict';
// Nguyen's read adapter for Vinh's published catalogue schema (50e3be9).
// No seed fallback: production must integrate the owner's catalogue module.
const { AppError } = require('../../errors');

async function readPackage(client, id, { forAction } = {}) {
  const table = (await client.query("select to_regclass('public.catalogue_packages') as name")).rows[0];
  if (!table.name)
    throw new AppError(503, 'CATALOGUE_UNAVAILABLE', 'Danh mục dịch vụ chưa được kết nối. Vui lòng thử lại sau.');
  const row = (
    await client.query(
      `select id,name,price_vnd,photo_quota,price_unit,is_starting_price
    from catalogue_packages where id=$1 for share`,
      [id],
    )
  ).rows[0];
  if (!row) {
    if (forAction === 'booking') throw new AppError(409, 'CONFLICT', 'Gói của hội thoại không còn hợp lệ.');
    throw new AppError(400, 'VALIDATION_ERROR', 'Gói dịch vụ không hợp lệ.', {
      packageId: 'Chọn gói có trong danh mục.',
    });
  }
  if (
    forAction &&
    (!Number.isSafeInteger(row.price_vnd) ||
      row.price_vnd < 2 ||
      row.price_vnd > 2147483647 ||
      !Number.isInteger(row.photo_quota) ||
      row.photo_quota < 1 ||
      row.price_unit !== 'booking' ||
      row.is_starting_price)
  ) {
    if (forAction === 'proposal') {
      throw new AppError(400, 'VALIDATION_ERROR', 'Gói dịch vụ chưa đủ điều kiện để gửi đề xuất.', {
        packageId: 'Chọn gói có giá cố định theo booking và số lượng ảnh hợp lệ.',
      });
    }
    throw new AppError(
      409,
      'CONFLICT',
      'Gói chưa có giá cố định theo booking và số lượng ảnh hợp lệ. Cần chốt gói trước khi tạo booking.',
    );
  }
  return row;
}

async function validateOpeningChoices(client, request) {
  const tables = (
    await client.query(`select to_regclass('public.catalogue_shoot_types') as types,
    to_regclass('public.catalogue_extras') as extras`)
  ).rows[0];
  if (!tables.types || !tables.extras) {
    throw new AppError(503, 'CATALOGUE_UNAVAILABLE', 'Danh mục dịch vụ chưa được kết nối. Vui lòng thử lại sau.');
  }
  const type = (await client.query('select id from catalogue_shoot_types where id=$1 for share', [request.shootTypeId]))
    .rows[0];
  const extras = (
    await client.query('select id from catalogue_extras where id=any($1::text[]) for share', [request.extraIds])
  ).rows;
  const errors = Object.create(null);
  if (!type) errors['message.request.shootTypeId'] = 'Chọn loại buổi chụp có trong danh mục.';
  if (extras.length !== request.extraIds.length)
    errors['message.request.extraIds'] = 'Chọn dịch vụ thêm có trong danh mục.';
  if (Object.keys(errors).length) throw new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', errors);
}

module.exports = { readPackage, validateOpeningChoices };
