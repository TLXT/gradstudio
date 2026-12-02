import { createBookingRoutes } from '../admin-bookings/routes.jsx';
import { AdminOverview } from '../admin-bookings/AdminOverview.jsx';
import { createConversationRoutes } from '../admin-conversations/routes.jsx';
import { createSchedulingRoutes } from '../admin-scheduling/routes.jsx';
import { createSuperadminRoutes } from '../superadmin/routes.jsx';

export function createM02Routes({ request, loadPackages }) {
  return {
    admin: [
      { path: '/admin', element: <AdminOverview request={request} /> },
      ...createConversationRoutes(request),
      ...createSchedulingRoutes(request, loadPackages),
      ...createBookingRoutes(request),
    ],
    superadmin: createSuperadminRoutes(request),
  };
}
