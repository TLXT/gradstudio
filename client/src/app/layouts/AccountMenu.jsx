import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import { accountShortcut } from '../navigation.js';

export default function AccountMenu() {
  const { status, user, logout } = useAuth();
  const { key } = useLocation();
  const navigate = useNavigate();
  const id = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);
  const signedIn = status === 'authenticated';
  const shortcut = signedIn ? accountShortcut(user.role) : null;

  useEffect(() => setOpen(false), [key]);
  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  function signOut() {
    setOpen(false);
    logout();
    navigate('/sign-in', { replace: true, flushSync: true });
  }

  if (status === 'checking') return <span role="status">Đang xác thực…</span>;

  return (
    <div
      className="account-menu"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        setOpen(false);
        trigger.current.focus();
      }}
    >
      <button
        className="account-menu-trigger"
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((previous) => !previous)}
      >
        <span className="account-menu-avatar" aria-hidden="true">
          {signedIn ? (
            user.name.trim().slice(0, 1)
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="12" cy="8" r="3.25" />
              <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
            </svg>
          )}
        </span>
        <span className="account-menu-name">{signedIn ? user.name : 'Tài khoản'}</span>
        <svg className="account-menu-chevron" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      <ul id={id} className="account-menu-list" hidden={!open}>
        {signedIn ? (
          <>
            <li>
              <Link to="/account/profile" onClick={() => setOpen(false)}>
                Hồ sơ cá nhân
              </Link>
            </li>
            <li>
              <Link to={shortcut.path} onClick={() => setOpen(false)}>
                {shortcut.label}
              </Link>
            </li>
            <li className="account-menu-signout">
              <button type="button" onClick={signOut}>
                Đăng xuất
              </button>
            </li>
          </>
        ) : (
          <li>
            <Link to="/sign-in" onClick={() => setOpen(false)}>
              Đăng nhập
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}
