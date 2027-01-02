import { useEffect, useId, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { clock, formatDateTime } from './format.js';
import { conflictsOf, errorMessage, fieldsOf } from './state.js';
import './m02.css';

const adminLinks = [
  ['/admin', 'Tổng quan'],
  ['/admin/conversations', 'Hội thoại'],
  ['/admin/bookings', 'Lịch và booking'],
];
const superadminLinks = [
  ['/superadmin', 'Tổng quan'],
  ['/superadmin/admins', 'Tài khoản Admin'],
  ['/superadmin/settings', 'Cài đặt studio'],
];
const navigation = {
  admin: { links: adminLinks, label: 'Công việc studio' },
  superadmin: { links: superadminLinks, label: 'Quản trị hệ thống' },
};

export function Page({ title, role = 'admin', summary, tools, className = '', children }) {
  const id = useId();
  const { links, label } = navigation[role];
  return (
    <section className={`m02-page ${className}`} aria-labelledby={id}>
      <nav className="m02-nav" aria-label={label}>
        {links.map(([path, text], index) => (
          <NavLink key={path} to={path} end={index === 0}>
            {text}
          </NavLink>
        ))}
      </nav>
      <header className="m02-header">
        <div>
          <h1 id={id}>{title}</h1>
          {summary && <p className="workspace-summary">{summary}</p>}
        </div>
        {tools && <div className="m02-actions">{tools}</div>}
      </header>
      {children}
    </section>
  );
}

export function Panel({ title, children, className = '' }) {
  const id = useId();
  return (
    <section className={`m02-panel ${className}`} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

export function ReadState({ resource, label, children }) {
  if (resource.status === 'loading' && resource.data === null) {
    return (
      <p className="m02-feedback" role="status">
        Đang tải {label}…
      </p>
    );
  }
  const failure =
    resource.status === 'error' ? (
      <div className="m02-feedback m02-feedback--error">
        <p role="alert">{errorMessage(resource.error)}</p>
        <button className="m02-button m02-button--quiet" type="button" onClick={resource.reload}>
          Thử lại
        </button>
      </div>
    ) : null;
  if (failure && (!resource.background || resource.data === null)) return failure;
  if (resource.data === null) return null;
  return (
    <>
      {resource.status === 'loading' && (
        <p className={resource.background ? 'visually-hidden' : 'm02-muted'} role="status">
          Đang cập nhật {label}…
        </p>
      )}
      {children(resource.data)}
      {failure}
    </>
  );
}

export function Field({ as: Element = 'input', label, name, error, hint, children, ...props }) {
  const id = useId();
  const message = fieldsOf(error)[name];
  const description = [hint ? id + '-hint' : '', message ? id + '-error' : ''].filter(Boolean).join(' ');
  return (
    <div className="m02-field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <span id={id + '-hint'} className="m02-muted">
          {hint}
        </span>
      )}
      <Element
        id={id}
        name={name}
        aria-invalid={message ? true : undefined}
        aria-describedby={description || undefined}
        {...props}
      >
        {children}
      </Element>
      {message && (
        <span className="m02-field-error" id={id + '-error'}>
          {message}
        </span>
      )}
    </div>
  );
}

export function FormNotice({ action }) {
  const ref = useRef(null);
  useEffect(() => {
    if (action.error) ref.current?.focus();
  }, [action.error]);
  if (action.error) {
    return (
      <div ref={ref} role="alert" tabIndex={-1} className="m02-feedback m02-feedback--error">
        {errorMessage(action.error)}
        <ConflictList conflicts={conflictsOf(action.error)} />
      </div>
    );
  }
  return action.notice ? (
    <p role="status" className="m02-feedback">
      {action.notice}
    </p>
  ) : null;
}

export function ConflictList({ conflicts }) {
  if (!conflicts.length) return null;
  return (
    <ul className="m02-reasons">
      {conflicts.map((item) => (
        <li key={`${item.resourceType}-${item.resourceId}-${item.startsAt}`}>{item.reason}</li>
      ))}
    </ul>
  );
}

export function Status({ values, value }) {
  return (
    <span className="m02-status" data-status={value}>
      {values[value] ?? value}
    </span>
  );
}

export function ScheduleSummary({ schedule, labels }) {
  const makeupLabel = schedule.makeup
    ? [`${formatDateTime(schedule.makeup.startsAt)}–${clock(schedule.makeup.endsAt)}`, labels?.makeupStaff]
        .filter(Boolean)
        .join(' · ')
    : '';
  const shootLabel = [
    `${formatDateTime(schedule.shoot.startsAt)}–${clock(schedule.shoot.endsAt)}`,
    labels?.photographer,
    labels?.room,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <dl className="m02-summary">
      {schedule.makeup && (
        <div>
          <dt>Makeup</dt>
          <dd>{makeupLabel}</dd>
        </div>
      )}
      <div>
        <dt>Chụp</dt>
        <dd>{shootLabel}</dd>
      </div>
    </dl>
  );
}
