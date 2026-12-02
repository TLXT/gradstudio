import { createBookingRoutes } from '../admin-bookings/routes.jsx';
import { createConversationRoutes } from '../admin-conversations/routes.jsx';
import { createSchedulingRoutes } from '../admin-scheduling/routes.jsx';
import { createSuperadminRoutes } from '../superadmin/routes.jsx';

export function createM02Routes({ request, loadPackages }) {
  return {
    admin: [
      ...createConversationRoutes(request),
      ...createSchedulingRoutes(request, loadPackages),
      ...createBookingRoutes(request),
    ],
    superadmin: createSuperadminRoutes(request),
  };
}
