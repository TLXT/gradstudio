import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext.jsx';
import { router } from './router.jsx';
import ConnectionNotice from './layouts/ConnectionNotice.jsx';
export default function App() {
  return (
    <AuthProvider>
      <ConnectionNotice />
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
