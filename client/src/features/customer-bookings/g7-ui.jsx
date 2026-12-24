import { Fragment, useEffect, useId, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { chatPath } from '../customer-chat/paths.js';
import {
  bookingStatusLabel,
  bookingsRoute,
  errorConflicts,
  errorFields,
  errorMessage,
  formatDay,
  formatTime,
  remindersRoute,
} from './g7-data.js';
import './g7.css';
import './skeleton.css';

// React Router sometimes skips a page-change animation it started (the page still changes, just
// without the animation) and leaves the rejected promise unhandled. Silence only that case.
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason?.name === 'AbortError' && /skipTransition/.test(event.reason.message)) event.preventDefault();
  });
}

// Grey shapes in the size of what is loading, so the page does not jump when data arrives.
// Screen readers hear the status text only.
export function Skeleton({ shape = 'ticket', count = 1, name }) {
  if (shape === 'photos') {
    return (
      <div className="g7-skeleton g7-skeleton-photos" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="g7-skeleton-photo" />
        ))}
      </div>
    );
  }
  return (
    <div className="g7-skeleton g7-skeleton-tickets" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="g7-skeleton-ticket"
          data-vt={i === 0 && name ? true : undefined}
          style={i === 0 && name ? { '--vt': name } : undefined}
        >
          <span className="g7-skeleton-block" />
          <span className="g7-skeleton-lines">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="g7-skeleton-lines">
            <i />
            <i />
            <i />
          </span>
        </div>
      ))}
    </div>
  );
}

export function G7Page({ title, children, showNavigation = true }) {
  const id = useId();
  const heading = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    heading.current.focus({ preventScroll: true });
  }, [pathname]);

  const header = (
    <header className="g7-header">
      <h1 id={id} ref={heading} tabIndex={-1}>
        {title}
      </h1>
    </header>
  );

  return (
    <section className="g7-page" aria-labelledby={id}>
      {showNavigation && (
        <nav className="g7-nav" aria-label="Tài khoản khách">
          <NavLink to={bookingsRoute}>Lịch chụp của tôi</NavLink>
          <NavLink to={remindersRoute} end>
            Nhắc lịch
          </NavLink>
          <NavLink to={chatPath}>Chat với studio</NavLink>
        </nav>
      )}
      {header}
      {children}
    </section>
  );
}

export function CustomerRoute({ useAuth, signInPath, children }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <G7Page title="Tài khoản khách" showNavigation={false}>
        <p className="g7-notice" role="status">
          Đang kiểm tra phiên đăng nhập…
        </p>
      </G7Page>
    );
  }
  if (!user || user.role !== 'customer') {
    const title = user ? 'Trang dành cho khách hàng' : 'Cần đăng nhập';
    return (
      <G7Page title={title} showNavigation={false}>
        <p className="g7-notice" role="status">
          {user ? 'Tài khoản hiện tại không có quyền xem trang này.' : 'Đăng nhập tài khoản khách hàng để tiếp tục.'}
        </p>
        {!user && signInPath && (
          <Link className="g7-button" to={signInPath} state={{ from: location }}>
            Đăng nhập
          </Link>
        )}
      </G7Page>
    );
  }
  // Reset resource and form state if the shared auth provider changes account.
  return <Fragment key={user.id}>{children}</Fragment>;
}

export function DateTime({ value }) {
  return (
    <time dateTime={value}>
      {formatTime(value)} · {formatDay(value)}
    </time>
  );
}

export function BookingStatus({ status }) {
  return (
    <span className="g7-status" data-status={status}>
      {bookingStatusLabel(status)}
    </span>
  );
}

export function ReadState({ resource, label, empty, skeleton, children }) {
  if (resource.status === 'loading') {
    if (skeleton) {
      return (
        <div role="status">
          <span className="visually-hidden">Đang tải {label}…</span>
          {skeleton}
        </div>
      );
    }
    return (
      <p className="g7-notice" role="status">
        Đang tải {label}…
      </p>
    );
  }
  if (resource.status === 'error') {
    return (
      <div className="g7-notice">
        <p className="g7-error" role="alert">
          {errorMessage(resource.error)}
        </p>
        <button className="g7-button g7-button--secondary" type="button" onClick={resource.retry}>
          Thử lại
        </button>
      </div>
    );
  }
  if (resource.data == null || (Array.isArray(resource.data) && !resource.data.length)) {
    return (
      <p className="g7-notice" role="status">
        {empty}
      </p>
    );
  }
  return children(resource.data);
}

export function MutationError({ error, inlineField }) {
  if (!error) return null;
  const otherFields = Object.entries(errorFields(error)).filter(([name]) => name !== inlineField);
  const conflicts = errorConflicts(error);

  return (
    <div className="g7-notice g7-error" role="alert">
      <p>{errorMessage(error)}</p>
      {otherFields.length > 0 && (
        <ul>
          {otherFields.map(([name, message]) => (
            <li key={name}>{message}</li>
          ))}
        </ul>
      )}
      {conflicts.length > 0 && (
        <ul>
          {conflicts.map(({ resourceId, startsAt, endsAt, reason }) => (
            <li key={JSON.stringify([resourceId, startsAt, endsAt, reason])}>
              {reason} · <DateTime value={startsAt} /> – <DateTime value={endsAt} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
