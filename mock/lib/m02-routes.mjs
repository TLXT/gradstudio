import { adminRoutes } from '../handlers/admins.mjs';
import { bookingRoutes } from '../handlers/bookings.mjs';
import { chatRoutes } from '../handlers/chat.mjs';
import { scheduleRoutes } from '../handlers/schedule.mjs';
import { settingsRoutes } from '../handlers/settings.mjs';

export const m02Routes = [...chatRoutes, ...scheduleRoutes, ...bookingRoutes, ...adminRoutes, ...settingsRoutes];
