'use strict';
// Preview upload (S5): one JPEG or PNG per request, 1 byte to 5 MiB. The file's own first bytes decide the type,
// never the name or Content-Type the client sent. Rejected files are never written. Stored files get a server-made name
// in UPLOAD_DIR (outside server/src) and are only ever served as image/jpeg or image/png.
// Contract: docs/api/08-jobs.md.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');
const config = require('../../config/env');
const { AppError } = require('../../errors');

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const STORED_NAME = /^[a-f0-9]{32}\.(png|jpg)$/;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);

function detectImageType(buf) {
  if (buf.length >= PNG_MAGIC.length && buf.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC))
    return { mime: 'image/png', ext: 'png' };
  if (buf.length >= JPEG_MAGIC.length && buf.subarray(0, JPEG_MAGIC.length).equals(JPEG_MAGIC))
    return { mime: 'image/jpeg', ext: 'jpg' };
  return null;
}

const fileError = (message) => new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', { file: message });

// Reading stops at MAX_BYTES + 1, so an oversized body is never held whole in memory.
const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1, fields: 0, parts: 2 },
}).single('file');

// Puts { buffer, mime, ext } on req.image or fails with 400 and a field error on "file".
function readImage(req, res, next) {
  if (!req.is('multipart/form-data')) return next(fileError('Gửi ảnh bằng multipart/form-data, trường file.'));
  return parser(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return next(fileError('Ảnh tối đa 5 MiB.'));
      return next(fileError('Yêu cầu tải lên không hợp lệ: chỉ một trường file.'));
    }
    if (!req.file) return next(fileError('Vui lòng chọn một ảnh.'));
    if (req.file.size === 0) return next(fileError('Ảnh không được rỗng.'));
    const type = detectImageType(req.file.buffer);
    if (!type) return next(fileError('Chỉ nhận ảnh JPEG hoặc PNG.'));
    req.image = { buffer: req.file.buffer, ...type };
    return next();
  });
}

const uploadRoot = () => path.resolve(config.uploadDir);

// Writes the bytes under a random name and returns that name (the storage key to keep in the database).
async function saveImage({ buffer, ext }) {
  const key = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
  await fs.promises.mkdir(uploadRoot(), { recursive: true });
  await fs.promises.writeFile(path.join(uploadRoot(), key), buffer, { flag: 'wx' });
  return key;
}

// Sends a stored image. The key must be exactly a name saveImage made, so no path can escape UPLOAD_DIR.
function sendStoredImage(res, key) {
  const m = STORED_NAME.exec(key);
  if (!m) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy ảnh.');
  res.set({
    'Content-Type': m[1] === 'png' ? 'image/png' : 'image/jpeg',
    'X-Content-Type-Options': 'nosniff',
    'Content-Disposition': 'inline',
    'Cache-Control': 'private, no-store',
  });
  return new Promise((resolve, reject) => {
    res.sendFile(path.join(uploadRoot(), key), { dotfiles: 'deny', headers: {} }, (err) =>
      err ? reject(new AppError(404, 'NOT_FOUND', 'Không tìm thấy ảnh.')) : resolve(),
    );
  });
}

module.exports = { MAX_BYTES, ALLOWED_MIME_TYPES, detectImageType, readImage, saveImage, sendStoredImage };
