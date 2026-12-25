import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/DataState.jsx';
import { useAuth } from './AuthContext.jsx';

export function RequireAuth({ roles }) {
  const auth = useAuth();
  const location = useLocation();
  if (auth.status === 'checking')
    return (
      <section className="page narrow">
        <h1>Đang xác thực</h1>
        <LoadingState>Đang kiểm tra phiên đăng nhập…</LoadingState>
      </section>
    );
  if (auth.status === 'error')
    return (
      <section className="page narrow">
        <h1>Chưa thể kiểm tra phiên</h1>
        <p>Phiên vẫn được giữ. Hãy thử lại khi kết nối với studio hoạt động.</p>
        <ErrorState error={auth.error} onRetry={auth.retry} />
        <button type="button" className="text-button" onClick={auth.logout}>
          Xóa phiên và đăng nhập lại
        </button>
      </section>
    );
  if (auth.status === 'anonymous')
    return <Navigate to="/sign-in" state={{ from: location.pathname + location.search + location.hash }} replace />;
  if (!roles.includes(auth.user.role)) return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}
