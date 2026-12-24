import { reminderAtForBooking } from './booking-transitions.mjs';
import { createEditJob, planBookingWork } from './m03-booking-work.mjs';
import { readdir, readFile } from 'node:fs/promises';

const defaultData = new URL('../data/', import.meta.url);

export async function createState(dataDirectory = defaultData) {
  const files = (await readdir(dataDirectory)).filter((file) => file.endsWith('.json')).sort();
  const entries = await Promise.all(
    files.map(async (file) => {
      const target = dataDirectory instanceof URL ? new URL(file, dataDirectory) : `${dataDirectory}/${file}`;
      return [file.slice(0, -5), JSON.parse(await readFile(target, 'utf8'))];
    }),
  );
  const state = Object.fromEntries(entries);
  if (!Array.isArray(state.users) || !Array.isArray(state.catalogue?.packages)) {
    throw new Error('Cần seed users.json và catalogue.json chuẩn hóa trong mock/data/.');
  }
  const ids = new Set();
  const emails = new Set();
  for (const user of state.users) {
    if (!user.id || !user.email || ids.has(user.id) || emails.has(user.email.trim().toLowerCase())) {
      throw new Error('Seed users có ID/email thiếu hoặc trùng.');
    }
    ids.add(user.id);
    emails.add(user.email.trim().toLowerCase());
  }
  for (const selectedPackage of state.catalogue.packages) {
    // One canonical package record; quoted booking price is derived, never a separate catalogue store.
    selectedPackage.price =
      !selectedPackage.isStartingPrice &&
      selectedPackage.priceUnit === 'booking' &&
      Number.isSafeInteger(selectedPackage.priceVnd)
        ? selectedPackage.priceVnd
        : null;
  }
  if (state.m03) {
    const existing = state.bookings ?? [];
    const { bookings, payments, jobs, reminders, galleries } = state.m03;
    Object.assign(state, { bookings: [...existing, ...bookings], payments, jobs, reminders, galleries });
    for (const booking of existing.filter((item) => item.status === 'booked')) {
      const work = planBookingWork({
        state,
        previous: booking,
        next: booking,
        reminderAt: reminderAtForBooking(booking, state.settings),
      });
      if (booking.photosReady) {
        for (const job of work.jobs.filter((item) => item.bookingId === booking.id)) job.status = 'completed';
        work.jobs.push({ ...createEditJob(booking), status: 'completed' });
      }
      Object.assign(state, work);
    }
  }
  return state;
}
