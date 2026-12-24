import { findGallery, galleryForUpdate, hasValidSelection } from './gallery.mjs';
import { findJob } from '../lib/m03-booking-work.mjs';
import { isRecord, M03Error, m03Route, readField, rejectFields, response, validId } from '../lib/m03-request.mjs';

const allowedMimeTypes = ['image/jpeg', 'image/png'];
const maxBytes = 5 * 1024 * 1024;
const nextStatus = { pending: 'in_progress', in_progress: 'completed' };

function findAssignedJob(state, jobId, userId) {
  const job = validId(jobId) && state.jobs.find((item) => item.id === jobId && item.assigneeId === userId);
  const booking = job && state.bookings.find((item) => item.id === job.bookingId);
  if (!booking) throw new M03Error(404, 'NOT_FOUND', 'Không tìm thấy công việc.');
  return { job, booking };
}

function shootCompleted(state, booking) {
  return findJob(state, booking.id, 'shoot')?.status === 'completed';
}

function canUpload(state, job, booking) {
  return (
    job.taskType !== 'makeup' &&
    job.status !== 'cancelled' &&
    booking.status === 'booked' &&
    booking.payment.balanceStatus === 'pending' &&
    shootCompleted(state, booking)
  );
}

function jobDetail(state, job, booking) {
  const gallery = job.taskType === 'edit' ? findGallery(state, booking.id) : null;
  const selectedPhotos = gallery?.selectedPhotoIds
    .map((id) => gallery.photos.find((photo) => photo.id === id))
    .filter(Boolean);
  return {
    ...job,
    previewUpload:
      job.taskType === 'makeup' ? null : { allowedMimeTypes, maxBytes, enabled: canUpload(state, job, booking) },
    selectedPhotos: selectedPhotos ?? [],
  };
}

function listJobs({ state, user }) {
  const jobs = state.jobs.filter((job) => job.assigneeId === user.id);
  const startTime = (job) => (job.startsAt === null ? Infinity : Date.parse(job.startsAt));
  jobs.sort((a, b) => startTime(a) - startTime(b) || a.id.localeCompare(b.id));
  return response(jobs);
}

function readJob({ state, user, params }) {
  const { job, booking } = findAssignedJob(state, params.jobId, user.id);
  return response(jobDetail(state, job, booking));
}

function updateJob({ state, user, params, body }) {
  const { job, booking } = findAssignedJob(state, params.jobId, user.id);
  const status = readField(
    body,
    'status',
    (value) => ['in_progress', 'completed'].includes(value),
    'Chọn in_progress hoặc completed.',
  );
  const notEditable = (message) => new M03Error(409, 'JOB_NOT_EDITABLE', message);
  if (booking.status !== 'booked' || job.status === 'cancelled') {
    throw notEditable('Booking không còn cho phép cập nhật công việc.');
  }
  if (job.status === status) return response(jobDetail(state, job, booking));
  if (nextStatus[job.status] !== status) throw notEditable('Cần cập nhật theo thứ tự tiến độ công việc.');

  if (job.taskType === 'edit') {
    if (!shootCompleted(state, booking) || !hasValidSelection(state, booking)) {
      throw notEditable('Cần chụp xong và có lựa chọn ảnh hợp lệ.');
    }
    if (status === 'completed') {
      if (booking.payment.depositStatus !== 'paid' || booking.payment.balanceStatus !== 'paid') {
        throw notEditable('Cần hoàn tất thanh toán trước khi hoàn thành chỉnh ảnh.');
      }
      booking.photosReady = true;
      booking.updatedAt = new Date().toISOString();
    }
  }
  job.status = status;
  return response(jobDetail(state, job, booking));
}

function uploadPreview({ state, user, params, body }) {
  const { job, booking } = findAssignedJob(state, params.jobId, user.id);
  const file = body?.file;
  if (
    !isRecord(body) ||
    Object.keys(body).length !== 1 ||
    !isRecord(file) ||
    !allowedMimeTypes.includes(file.mimeType) ||
    !Number.isSafeInteger(file.size) ||
    file.size < 1 ||
    file.size > maxBytes
  ) {
    rejectFields({ file: 'Gửi đúng một ảnh JPEG hoặc PNG, dung lượng từ 1 byte đến 5 MiB.' });
  }
  if (!canUpload(state, job, booking)) {
    throw new M03Error(409, 'PREVIEW_UPLOAD_NOT_ALLOWED', 'Booking chưa cho phép tải ảnh xem trước.');
  }
  const gallery = galleryForUpdate(state, booking.id);
  const number = gallery.photos.length + 1;
  const photo = {
    id: `preview-${booking.id}-${number}`,
    url: '/demo/gs-1027-final.webp',
    alt: `Ảnh minh họa xem trước ${number} của booking ${booking.id}`,
  };
  gallery.photos.push(photo);
  return response(photo, 201);
}

export const jobRoutes = [
  m03Route('GET', '/api/me/jobs', 'staff', listJobs),
  m03Route('GET', '/api/jobs/{jobId}', 'staff', readJob),
  m03Route('PATCH', '/api/jobs/{jobId}', 'staff', updateJob),
  m03Route('POST', '/api/jobs/{jobId}/previews', 'staff', uploadPreview),
];
