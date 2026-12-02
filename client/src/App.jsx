import { useMemo } from 'react';
import { Link, Navigate, Outlet, Route, Routes, matchRoutes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import { SignInForm } from './auth/SignInForm.jsx';
import { createCustomerBookingRoutes } from './features/customer-bookings/routes.jsx';
import { bookingsRoute, remindersRoute } from './features/customer-bookings/g7-data.js';
import { createCustomerGalleryRoutes } from './features/customer-gallery/routes.jsx';
import { createCustomerReminderRoutes } from './features/customer-reminders/routes.jsx';
import { createM02Routes } from './features/m02/routes.jsx';
import { createPaymentRoutes } from './features/payments/routes.jsx';
import { staffJobsPath } from './features/staff-jobs/api.js';
import { createStaffJobRoutes } from './features/staff-jobs/routes.jsx';
import './app/shell.css';

const homePath = '/';
const signInPath = '/sign-in';

const roleHomes = {
  customer: {
    title: 'Tài khoản khách hàng',
    links: [[bookingsRoute, 'Lịch chụp của tôi'], [remindersRoute, 'Nhắc lịch']],
  },
  staff: { title: 'Tài khoản nhân viên', links: [[staffJobsPath, 'Công việc của tôi']] },
  admin: {
    title: 'Quản lý studio',
    links: [['/admin/conversations', 'Hội thoại'], ['/admin/bookings', 'Quản lý lịch chụp']],
  },
  superadmin: {
    title: 'Quản trị hệ thống',
    links: [['/superadmin/admins', 'Tài khoản Admin'], ['/superadmin/settings', 'Cài đặt studio']],
  },
};

function EntryPanel({ title, children }) {
  return (
    <div className="pa3-entry">
      <section className="pa3-panel" aria-labelledby="pa3-page-title">
        <h1 id="pa3-page-title">{title}</h1>
        {children}
      </section>
    </div>
  );
}

function SessionStatus() {
  const { error, retrySession } = useAuth();
  return (
    <EntryPanel title="Phiên đăng nhập">
      {error ? (
        <>
          <p className="pa3-error" role="alert">{error.message}</p>
          <button className="button button--secondary" type="button" onClick={retrySession}>Thử lại</button>
        </>
      ) : <p role="status">Đang kiểm tra phiên đăng nhập…</p>}
    </EntryPanel>
  );
}

function Shell() {
  const { user, token, signOut } = useAuth();

  return (
    <>
      <header className="pa3-header">
        <div className="container pa3-header-inner">
          <Link className="pa3-wordmark" to={homePath}>GradStudio</Link>
          {token && (
            <div className="pa3-header-account">
              {user && <span>{user.name}</span>}
              <button className="button button--secondary" type="button" onClick={signOut}>Đăng xuất</button>
            </div>
          )}
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}

function Home() {
  const { user, token } = useAuth();
  const { state } = useLocation();
  if (token && !user) return <SessionStatus />;
  if (!user) {
    return (
      <EntryPanel title="GradStudio">
        <p>Đăng nhập để mở lịch chụp hoặc công việc của bạn tại studio.</p>
        <Link className="button" to={signInPath}>Đăng nhập</Link>
      </EntryPanel>
    );
  }

  const home = roleHomes[user.role];
  if (!home) return <Forbidden />;
  return (
    <EntryPanel title={home.title}>
      {state?.accessDenied && <p className="pa3-error" role="status">Tài khoản hiện tại không có quyền mở trang đã yêu cầu.</p>}
      <nav className="pa3-entry-links" aria-label="Chức năng tài khoản">
        {home.links.map(([path, name]) => <Link className="button" key={path} to={path}>{name}</Link>)}
      </nav>
    </EntryPanel>
  );
}

function SignIn({ routeGroups }) {
  const { user, token } = useAuth();
  const { state } = useLocation();
  if (token && !user) return <SessionStatus />;
  if (user) {
    const from = state?.from;
    if (from && matchRoutes(routeGroups[user.role] ?? [], from)) {
      return <Navigate to={from} replace />;
    }
    return <Navigate to={homePath} replace state={from ? { accessDenied: true } : null} />;
  }
  return <EntryPanel title="Đăng nhập"><SignInForm /></EntryPanel>;
}

function Forbidden() {
  return (
    <EntryPanel title="Không có quyền truy cập">
      <p>Tài khoản hiện tại không có quyền mở trang này.</p>
      <Link className="button button--secondary" to={homePath}>Về trang chủ</Link>
    </EntryPanel>
  );
}

function NotFound() {
  return (
    <EntryPanel title="Không tìm thấy trang">
      <Link className="button button--secondary" to={homePath}>Về trang chủ</Link>
    </EntryPanel>
  );
}

function RequireRole({ role }) {
  const { user, token } = useAuth();
  const { pathname, search, hash } = useLocation();
  if (token && !user) return <SessionStatus />;
  if (!user) {
    return <Navigate to={signInPath} replace state={{ from: { pathname, search, hash } }} />;
  }
  return user.role === role ? <Outlet /> : <Forbidden />;
}

function AppRoutes() {
  const { request } = useAuth();
  const routeGroups = useMemo(() => {
    async function loadPackages(_key, { signal }) {
      try {
        const catalogue = await request('/api/catalogue', { signal });
        return catalogue.services.flatMap(service => service.packages.map(({ id, name }) => ({ id, name })));
      } catch (error) {
        if (error.status === 404) throw new Error('Danh mục gói dịch vụ chưa có trên mock.');
        throw error;
      }
    }

    const options = { request, useAuth, signInPath };
    return {
      ...createM02Routes({ request, loadPackages }),
      customer: [
        ...createCustomerBookingRoutes(options),
        ...createCustomerReminderRoutes(options),
        ...createPaymentRoutes(options),
        ...createCustomerGalleryRoutes(options),
      ],
      staff: createStaffJobRoutes({ ...options, homePath }),
    };
  }, [request]);

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path={homePath} element={<Home />} />
        <Route path={signInPath} element={<SignIn routeGroups={routeGroups} />} />
        {Object.entries(routeGroups).map(([role, routes]) => (
          <Route key={role} element={<RequireRole role={role} />}>
            {routes.map(route => <Route key={route.path} {...route} />)}
          </Route>
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
