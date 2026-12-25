'use strict';
// Gallery, photo selection, quick receive and preview files (R5, R6, S4). Contract: docs/api/09-gallery.md.
const express = require('express');
const db = require('../../db');
const { AppError } = require('../../errors');
const { requireAuth, requireRole } = require('../../middleware/auth');
const { validateBody } = require('../../middleware/validate');
const bookings = require('../bookings/service');
const { addJob, jobOfType } = require('../jobs/work');
const { sendStoredImage } = require('../jobs/uploads');
const { readGallery } = require('./state');
const fs = require('node:fs');
const path = require('node:path');
const placeholder = require('./placeholder');

// Seeded previews have no uploaded file. Show the licensed demo photo the PA3 mock used
// (client/public/demo, source in PROTOTYPE.md); fall back to a plain PNG when it is missing.
const DEMO_PHOTO = path.join(__dirname, '..', '..', '..', '..', 'client', 'public', 'demo', 'gs-1027-final.webp');
const seedImage = fs.existsSync(DEMO_PHOTO)
  ? { type: 'image/webp', bytes: fs.readFileSync(DEMO_PHOTO) }
  : { type: 'image/png', bytes: placeholder };

const router = express.Router();
const customer = [requireAuth, requireRole('customer')];

router.get('/bookings/:bookingId/gallery', ...customer, async (req, res) => {
  const booking = await bookings.ownedBooking(db, req.params.bookingId, req.user.id);
  res.json(await readGallery(db, booking));
});

router.put(
  '/bookings/:bookingId/gallery/selection',
  ...customer,
  validateBody({
    photoIds: { type: 'array', required: true },
  }),
  async (req, res) => {
    const { photoIds } = req.valid.body;
    const out = await db.tx(async (client) => {
      const booking = await bookings.ownedBooking(client, req.params.bookingId, req.user.id, { lock: true });
      const gallery = await readGallery(client, booking);
      // R5: only previews of this booking, no duplicates, at most the package quota.
      const own = new Set(gallery.photos.map((p) => p.id));
      if (
        photoIds.length > gallery.selectionLimit ||
        new Set(photoIds).size !== photoIds.length ||
        !photoIds.every((id) => own.has(id))
      ) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', {
          photoIds: `Chọn tối đa ${gallery.selectionLimit} ảnh khác nhau thuộc booking này.`,
        });
      }
      if (!gallery.canSelect)
        throw new AppError(409, 'SELECTION_NOT_ALLOWED', gallery.blockingReasons.select[0].message);

      await client.query('delete from gallery_selections where booking_id = $1', [booking.id]);
      for (const [position, id] of photoIds.entries()) {
        await client.query('insert into gallery_selections (booking_id, photo_id, position) values ($1, $2, $3)', [
          booking.id,
          id,
          position,
        ]);
      }
      if (photoIds.length && !(await jobOfType(client, booking.id, 'edit'))) {
        await addJob(client, {
          booking,
          taskType: 'edit',
          assigneeId: booking.photographer_id,
          title: 'Chỉnh ảnh',
          startsAt: null,
          endsAt: null,
          location: 'Studio',
        });
      }
      return readGallery(client, booking);
    });
    res.json(out);
  },
);

router.post('/bookings/:bookingId/receive', ...customer, async (req, res) => {
  const out = await db.tx(async (client) => {
    await bookings.lockBookingResources(client); // before any row lock, same order as the bookings module
    const booking = await bookings.ownedBooking(client, req.params.bookingId, req.user.id, { lock: true });
    const gallery = await readGallery(client, booking);
    if (booking.status === 'completed') return gallery;
    if (!gallery.canReceive) throw new AppError(409, 'DELIVERY_NOT_READY', gallery.blockingReasons.receive[0].message);
    const completed = await bookings.applyBookingTransition(booking.id, 'completed', client);
    return readGallery(client, completed);
  });
  res.json(out);
});

// Preview files are private: the booking's customer, staff with a job on it, or an admin.
router.get('/previews/:previewId/file', requireAuth, async (req, res) => {
  const { id, role } = req.user;
  const { rows } = await db.query(
    `select p.storage_key, b.customer_id,
            exists (select 1 from jobs j where j.booking_id = p.booking_id and j.assignee_id = $2) as assigned
       from previews p join bookings b on b.id = p.booking_id
      where p.id = $1`,
    [req.params.previewId, id],
  );
  const file = rows[0];
  const allowed =
    file &&
    ((role === 'customer' && file.customer_id === id) || (role === 'staff' && file.assigned) || role === 'admin');
  if (!allowed) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy ảnh.');
  if (file.storage_key.startsWith('seed:')) {
    res.set({
      'Content-Type': seedImage.type,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    });
    return res.send(seedImage.bytes);
  }
  return sendStoredImage(res, file.storage_key);
});

module.exports = router;
