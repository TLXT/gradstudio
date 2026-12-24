import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../auth/AuthContext.jsx';
import { accountShortcut } from '../../../app/navigation.js';
import AccountMenu from '../../../app/layouts/AccountMenu.jsx';
import { chatPath } from '../../customer-chat/paths.js';
import { BrandMark } from './Symbols.jsx';
export function Brand() {
  return (
    <Link className="services-brand brand" to="/" aria-label="GradStudio — Dịch vụ">
      <BrandMark />
      <span>
        Grad<span>Studio</span>
      </span>
    </Link>
  );
}
export default function ServicesHeader() {
  const auth = useAuth(),
    header = useRef(null);
  const shortcut = accountShortcut(auth.user?.role);
  useLayoutEffect(() => {
    const node = header.current,
      owner = node.closest('.services-page');
    const measure = () =>
      owner.style.setProperty('--services-header-height', `${node.getBoundingClientRect().height}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <header className="services-header" ref={header}>
      <div className="container services-header-inner">
        <Brand />
        <nav className="services-nav" aria-label="Điều hướng chính">
          <Link to="/" aria-current="page">
            Dịch vụ
          </Link>
          <a href="#gallery">Ảnh tham khảo</a>
          <Link to={shortcut.path}>{shortcut.label}</Link>
          <Link to={chatPath}>Chat với studio</Link>
        </nav>
        <div className="services-account">
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
