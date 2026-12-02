import { useLayoutEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../auth/AuthContext.jsx';
import { roleHome } from '../../../app/navigation.js';
import { BrandMark } from './Symbols.jsx';
export function Brand() { return <Link className="services-brand brand" to="/" aria-label="GradStudio — Dịch vụ"><BrandMark /><span>Grad<span>Studio</span></span></Link>; }
export default function ServicesHeader() {
  const auth = useAuth(), navigate = useNavigate(), header = useRef(null);
  useLayoutEffect(() => {
    const node = header.current, owner = node.closest('.services-page');
    const measure = () => owner.style.setProperty('--services-header-height', `${node.getBoundingClientRect().height}px`);
    measure(); const observer = new ResizeObserver(measure); observer.observe(node); return () => observer.disconnect();
  }, []);
  return <header className="services-header" ref={header}><div className="container services-header-inner">
    <Brand /><nav className="services-nav" aria-label="Điều hướng chính"><Link to="/" aria-current="page">Dịch vụ</Link><a href="#gallery">Ảnh tham khảo</a><span className="services-unavailable">Lịch chụp của tôi<small>Chưa tích hợp</small></span><a href="#chat">Chat với studio</a></nav>
    <div className="services-account">{auth.status === 'authenticated' ? <><span className="services-initial" aria-hidden="true">{auth.user.name.slice(0, 1)}</span><div><Link to={roleHome(auth.user.role)}>{auth.user.name}</Link><button className="text-button" type="button" onClick={() => { auth.logout(); navigate('/sign-in', { replace: true }); }}>Đăng xuất</button></div></> : auth.status === 'checking' ? <span role="status">Đang xác thực…</span> : <Link className="button button--secondary" to="/sign-in">Đăng nhập</Link>}</div>
  </div></header>;
}
