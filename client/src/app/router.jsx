import { createBrowserRouter } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import LoginPage from '../auth/LoginPage.jsx';
import { RequireAuth } from '../auth/RequireAuth.jsx';
import RoleHome from './pages/RoleHome.jsx';
import { ForbiddenPage, NotFoundPage } from './pages/StatusPages.jsx';
import { catalogueRoutes } from '../features/catalogue/routes.jsx';
import { roleHomes } from './navigation.js';
import { customerChatRoutes } from '../features/customer-chat/routes.jsx';

// Register only routes with real source in this checkout. Peer feature routes arrive through handoff.
export const router = createBrowserRouter([{
  element: <AppLayout />,
  children: [
    ...catalogueRoutes,
    { path: '/sign-in', element: <LoginPage /> },
    { element: <RequireAuth roles={['customer']} />, children: customerChatRoutes },
    ...Object.entries(roleHomes).map(([role, path]) => ({
      element: <RequireAuth roles={[role]} />,
      children: [{ path, element: <RoleHome /> }],
    })),
    { path: '/forbidden', element: <ForbiddenPage /> },
    { path: '*', element: <NotFoundPage /> },
  ],
}]);
