import { galleryRoutes } from '../handlers/gallery.mjs';
import { jobRoutes } from '../handlers/jobs.mjs';
import { paymentRoutes } from '../handlers/payments.mjs';
import { reminderRoutes } from '../handlers/reminders.mjs';

export { planBookingWork } from './m03-booking-work.mjs';
export const m03Routes = [...paymentRoutes, ...reminderRoutes, ...jobRoutes, ...galleryRoutes];
