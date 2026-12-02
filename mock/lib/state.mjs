import { readFile } from 'node:fs/promises';
import { reminderAtForBooking } from './booking-transitions.mjs';
import { createEditJob, planBookingWork } from './m03-booking-work.mjs';

async function readSeed(name) {
  return JSON.parse(await readFile(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
}

export async function createState() {
  const [availability, bookings, conversations, settings, users, m03] = await Promise.all(
    ['availability', 'bookings', 'conversations', 'settings', 'users', 'm03'].map(readSeed),
  );
  const { package: demoPackage, payment } = m03.bookings[0];
  const state = {
    availability, conversations, settings, users,
    bookings: [...bookings, ...m03.bookings],
    payments: m03.payments,
    jobs: m03.jobs,
    reminders: m03.reminders,
    galleries: m03.galleries,
    catalogue: {
      packages: [{
        ...demoPackage,
        price: payment.totalAmount,
        photoQuota: m03.packagePhotoQuotas[demoPackage.id],
      }],
      shootTypes: [{ id: 'graduation-individual' }],
      extras: [{ id: 'makeup' }],
    },
  };
  for (const booking of bookings.filter(item => item.status === 'booked')) {
    const { jobs, reminders } = planBookingWork({
      state, previous: booking, next: booking, reminderAt: reminderAtForBooking(booking, settings),
    });
    if (booking.photosReady) {
      for (const job of jobs.filter(item => item.bookingId === booking.id)) job.status = 'completed';
      jobs.push({ ...createEditJob(booking), status: 'completed' });
    }
    state.jobs = jobs;
    state.reminders = reminders;
  }
  return state;
}
