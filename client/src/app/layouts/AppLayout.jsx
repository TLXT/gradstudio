import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { roleHome } from '../navigation.js';
import { useAuth } from '../../auth/AuthContext.jsx';

export default function AppLayout() {
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector('main h1');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); document.title = `${heading.textContent} — GradStudio`; }
      if (!location.hash) window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, auth.status]);
  function logout() { auth.logout(); navigate('/sign-in', { replace: true }); }
  return <>
    <a className="skip-link" href="#main">Bỏ qua đến nội dung chính</a>
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/" aria-label="GradStudio — Dịch vụ"><span className="brand-camera" aria-hidden="true">▣</span>Grad<span>Studio</span></Link>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <NavLink to="/" end>Dịch vụ</NavLink>
          {auth.status === 'authenticated' && <NavLink to={roleHome(auth.user.role)}>Trang của tôi</NavLink>}
        </nav>
        <div className="account-nav">
          {auth.status === 'authenticated' ? <><span className="account-name">{auth.user.name}</span><button type="button" className="text-button" onClick={logout}>Đăng xuất</button></>
            : auth.status === 'checking' ? <span role="status">Đang xác thực…</span>
            : <Link className="button button--secondary" to="/sign-in">Đăng nhập</Link>}
        </div>
      </div>
    </header>
    <main id="main" className="container main-content" tabIndex={-1}>
      {auth.notice && <p className="state" role="status">{auth.notice}</p>}
      <Outlet />
    </main>
    <footer className="site-footer"><div className="container footer-inner"><p className="footer-brand">GradStudio</p><p>Một cuốn nhật ký bằng ảnh.</p><Link to="/">Danh mục dịch vụ</Link></div></footer>
  </>;
}
