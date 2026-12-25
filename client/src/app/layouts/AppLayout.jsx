import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { accountShortcut, roleHome } from '../navigation.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { BrandMark } from '../../features/catalogue/services/Symbols.jsx';
import { chatPath } from '../../features/customer-chat/paths.js';
import useRouteFocus from '../useRouteFocus.js';
import AccountMenu from './AccountMenu.jsx';

const workspaceLabels = { admin: 'Trang quản trị', staff: 'Công việc', superadmin: 'Quản trị hệ thống' };

export default function AppLayout() {
  const auth = useAuth();
  const location = useLocation();
  const shortcut = accountShortcut(auth.user?.role);
  const workspace = workspaceLabels[auth.user?.role];
  const appointments = location.pathname === '/bookings' && auth.user?.role === 'customer';
  useRouteFocus();
  if (location.pathname === '/') return <Outlet />;
  return (
    <>
      <a className="skip-link" href="#main">
        Bỏ qua đến nội dung chính
      </a>
      <header
        className={
          appointments ? 'site-header appointments-page appointments-page--react appointments-header' : 'site-header'
        }
      >
        <div className={appointments ? 'appointments-shell appointments-header-inner' : 'container header-inner'}>
          <Link className="brand" to="/" aria-label="GradStudio — Dịch vụ">
            <span className="brand-camera">
              <BrandMark />
            </span>
            Grad<span>Studio</span>
          </Link>
          <nav className={appointments ? 'appointments-nav' : 'main-nav'} aria-label="Điều hướng chính">
            <NavLink to="/" end>
              Dịch vụ
            </NavLink>
            {!appointments && auth.status === 'authenticated' && (
              <NavLink to={roleHome(auth.user.role)} end={!workspace}>
                {workspace ?? 'Trang của tôi'}
              </NavLink>
            )}
            {!workspace && <NavLink to={shortcut.path}>{shortcut.label}</NavLink>}
            {auth.user?.role === 'customer' && <NavLink to={chatPath}>Chat với studio</NavLink>}
          </nav>
          <div className={appointments ? 'account-nav appointments-account' : 'account-nav'}>
            <AccountMenu />
          </div>
        </div>
      </header>
      <main
        id="main"
        className={location.pathname === '/bookings' ? 'main-content' : 'container main-content'}
        tabIndex={-1}
      >
        {auth.notice && (
          <p className="state" role="status">
            {auth.notice}
          </p>
        )}
        <Outlet />
      </main>
      {appointments ? (
        <footer className="appointments-page appointments-page--react appointments-footer">
          <div className="appointments-shell appointments-footer-inner">
            <div>
              <Link className="brand" to="/" aria-label="GradStudio — Dịch vụ">
                <span className="brand-camera">
                  <BrandMark />
                </span>
                Grad<span>Studio</span>
              </Link>
              <p>Những ngày đáng nhớ, được giữ lại.</p>
            </div>
            <nav className="appointments-footer-nav" aria-label="Điều hướng cuối trang">
              <Link to="/">Dịch vụ</Link>
              <a href="#main">Về đầu trang</a>
            </nav>
          </div>
        </footer>
      ) : (
        <footer className="site-footer">
          <div className="container footer-inner">
            <p className="footer-brand">GradStudio</p>
            <p>Một cuốn nhật ký bằng ảnh.</p>
            <Link to="/">Danh mục dịch vụ</Link>
          </div>
        </footer>
      )}
    </>
  );
}
