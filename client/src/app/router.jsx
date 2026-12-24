import { createBrowserRouter } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import LoginPage from '../auth/LoginPage.jsx';
import { RequireAuth } from '../auth/RequireAuth.jsx';
import RoleHome from './pages/RoleHome.jsx';
import { ForbiddenPage, NotFoundPage, UnexpectedPage } from './pages/StatusPages.jsx';
import { catalogueRoutes } from '../features/catalogue/routes.jsx';
import { roleHomes } from './navigation.js';
import { customerChatRoutes, previousChatRoutes } from '../features/customer-chat/routes.jsx';

import { api } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { createM02Routes } from '../features/m02/routes.jsx';
import { createCustomerBookingRoutes } from '../features/customer-bookings/routes.jsx';
import { createCustomerReminderRoutes } from '../features/customer-reminders/routes.jsx';
import { createCustomerGalleryRoutes } from '../features/customer-gallery/routes.jsx';
import { createPaymentRoutes } from '../features/payments/routes.jsx';
import { createStaffJobRoutes } from '../features/staff-jobs/routes.jsx';

const request = api.request;
const routeOptions = { request, useAuth, signInPath: '/sign-in' };
const m02 = createM02Routes({
  request,
  async loadPackages(_key, { signal } = {}) {
    const { services } = await request('/api/catalogue', { signal });
    return services.flatMap((service) => service.packages.map(({ id, name }) => ({ id, name })));
  },
});
const featureRoutes = {
  customer: [
    ...customerChatRoutes,
    ...createCustomerBookingRoutes(routeOptions),
    ...createCustomerReminderRoutes(routeOptions),
    ...createCustomerGalleryRoutes(routeOptions),
    ...createPaymentRoutes(routeOptions),
  ],
  staff: createStaffJobRoutes({ ...routeOptions, homePath: roleHomes.staff }),
  admin: m02.admin,
  superadmin: m02.superadmin,
};

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <UnexpectedPage />,
    children: [
      ...catalogueRoutes,
      ...previousChatRoutes,
      { path: '/sign-in', element: <LoginPage /> },
      ...Object.entries(roleHomes).map(([role, path]) => ({
        element: <RequireAuth roles={[role]} />,
        children: [...(role === 'customer' ? [{ path, element: <RoleHome /> }] : []), ...featureRoutes[role]],
      })),
      {
        element: <RequireAuth roles={Object.keys(roleHomes)} />,
        children: [{ path: '/account/profile', element: <RoleHome profile /> }],
      },
      { path: '/forbidden', element: <ForbiddenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
