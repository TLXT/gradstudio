'use strict';
// Staff jobs and preview upload (R6, S4, S5). Contract: docs/api/08-jobs.md.
const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const db = require('../../db');
const config = require('../../config/env');
const { AppError } = require('../../errors');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { validateBody } = require('../../middleware/validate');
const bookings = require('../bookings/service');
const { readGallery, previewUrl } = require('../gallery/state');
const { jobOfType } = require('./work');
const uploads = require('./uploads');

const router = express.Router();
const staff = [requireAuth, requireRole('staff')];

const summary = (j) => ({
  id: j.id,
  bookingId: j.booking_id,
  assigneeId: j.assignee_id,
  title: j.title,
  taskType: j.task_type,
  status: j.status,
  startsAt: j.starts_at,
  endsAt: j.ends_at,
  location: j.location,
});

// Only the assignee sees a job; anyone else gets the same 404 as for a missing one.
async function assignedJob(client, jobId, userId, { lock = false } = {}) {
  const missing = new AppError(404, 'NOT_FOUND', 'Không tìm thấy công việc.');
  const mine = () => client.query('select * from jobs where id = $1 and assignee_id = $2', [jobId, userId]);
  const found = (await mine()).rows[0];
  if (!found) throw missing;
  const booking = await bookings.findBooking(client, found.booking_id, { lock });
  const job = (await mine()).rows[0]; // read again under the booking lock
  if (!booking || !job) throw missing;
  return { job, booking };
}

async function canUpload(client, job, booking) {
  if (job.task_type === 'makeup' || job.status === 'cancelled') return false;
  if (booking.status !== 'booked' || booking.balance_status !== 'pending') return false;
  return (await jobOfType(client, booking.id, 'shoot'))?.status === 'completed';
}

async function detail(client, job, booking) {
  let selectedPhotos = [];
  if (job.task_type === 'edit') {
    const gallery = await readGallery(client, booking);
    selectedPhotos = gallery.selectedPhotoIds.map((id) => gallery.photos.find((p) => p.id === id)).filter(Boolean);
  }
  const previewUpload =
    job.task_type === 'makeup'
      ? null
      : {
          allowedMimeTypes: uploads.ALLOWED_MIME_TYPES,
          maxBytes: uploads.MAX_BYTES,
          enabled: await canUpload(client, job, booking),
        };
  return { ...summary(job), previewUpload, selectedPhotos };
}

router.get('/me/jobs', ...staff, async (req, res) => {
  const { rows } = await db.query('select * from jobs where assignee_id = $1 order by starts_at asc nulls last, id', [
    req.user.id,
  ]);
  res.json(rows.map(summary));
});

router.get('/jobs/:jobId', ...staff, async (req, res) => {
  const { job, booking } = await assignedJob(db, req.params.jobId, req.user.id);
  res.json(await detail(db, job, booking));
});

router.patch(
  '/jobs/:jobId',
  ...staff,
  validateBody({
    status: {
      type: 'string',
      required: true,
      enum: ['in_progress', 'completed'],
      messages: { enum: 'Chọn in_progress hoặc completed.' },
    },
  }),
  async (req, res) => {
    const { status } = req.valid.body;
    const out = await db.tx(async (client) => {
      const { job, booking } = await assignedJob(client, req.params.jobId, req.user.id, { lock: true });
      const refuse = (message) => new AppError(409, 'JOB_NOT_EDITABLE', message);
      if (booking.status !== 'booked' || job.status === 'cancelled')
        throw refuse('Booking không còn cho phép cập nhật công việc.');
      if (job.status === status) return detail(client, job, booking);
      // R6: pending -> in_progress -> completed, one step at a time.
      if ({ pending: 'in_progress', in_progress: 'completed' }[job.status] !== status) {
        throw refuse('Cần cập nhật theo thứ tự tiến độ công việc.');
      }
      let current = booking;
      if (job.task_type === 'edit') {
        const gallery = await readGallery(client, booking);
        const shoot = await jobOfType(client, booking.id, 'shoot');
        if (shoot?.status !== 'completed' || !gallery.selectedPhotoIds.length)
          throw refuse('Cần chụp xong và có lựa chọn ảnh hợp lệ.');
        if (status === 'completed') {
          if (booking.deposit_status !== 'paid' || booking.balance_status !== 'paid') {
            throw refuse('Cần hoàn tất thanh toán trước khi hoàn thành chỉnh ảnh.');
          }
          await client.query('update bookings set photos_ready = true, updated_at = now() where id = $1', [booking.id]);
          current = await bookings.findBooking(client, booking.id);
        }
      }
      const { rows } = await client.query('update jobs set status = $2, updated_at = now() where id = $1 returning *', [
        job.id,
        status,
      ]);
      return detail(client, rows[0], current);
    });
    res.json(out);
  },
);

// Ownership is checked before the body is read, so another person's upload is never taken in.
const onlyAssignee = async (req, res, next) => {
  await assignedJob(db, req.params.jobId, req.user.id);
  next();
};

router.post('/jobs/:jobId/previews', ...staff, onlyAssignee, uploads.readImage, async (req, res) => {
  let key;
  try {
    const photo = await db.tx(async (client) => {
      const { job, booking } = await assignedJob(client, req.params.jobId, req.user.id, { lock: true });
      if (!(await canUpload(client, job, booking))) {
        throw new AppError(409, 'PREVIEW_UPLOAD_NOT_ALLOWED', 'Booking chưa cho phép tải ảnh xem trước.');
      }
      const { rows } = await client.query(
        'select coalesce(max(position), 0) + 1 as n from previews where booking_id = $1',
        [booking.id],
      );
      const n = rows[0].n;
      const id = `preview-${booking.id}-${n}`;
      const alt = `Ảnh xem trước ${n} của booking ${booking.id}`;
      key = await uploads.saveImage(req.image);
      await client.query(
        `insert into previews (id, booking_id, job_id, storage_key, mime, size_bytes, alt, position)
         values ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, booking.id, job.id, key, req.image.mime, req.image.buffer.length, alt, n],
      );
      return { id, url: previewUrl(id), alt };
    });
    res.status(201).json(photo);
  } catch (err) {
    if (key) await fs.promises.rm(path.join(path.resolve(config.uploadDir), key), { force: true });
    throw err;
  }
});

module.exports = router;
