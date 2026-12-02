import React, { useEffect, useId, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { clock, formatDateTime } from './format.js';
import { conflictsOf, errorMessage, fieldsOf } from './state.js';
import './m02.css';

const adminLinks = [
  ['/admin/conversations', 'Hội thoại'],
  ['/admin/bookings', 'Booking'],
];
const superadminLinks = [
  ['/superadmin/admins', 'Tài khoản Admin'],
  ['/superadmin/settings', 'Cài đặt studio'],
];

export function Page({ title, role = 'admin', tools, children }) {
  const id = useId();
  const links = role === 'superadmin' ? superadminLinks : adminLinks;
  return (
    <section className="m02-page" aria-labelledby={id}>
      <nav className="m02-nav" aria-label={role === 'superadmin' ? 'Quản trị hệ thống' : 'Công việc studio'}>
        {links.map(([path, label]) => <NavLink key={path} to={path}>{label}</NavLink>)}
      </nav>
      <header className="m02-header">
        <h1 id={id}>{title}</h1>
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
    return <p className="m02-feedback" role="status">Đang tải {label}…</p>;
  }
  if (resource.status === 'error') {
    return (
      <div className="m02-feedback m02-feedback--error">
        <p role="alert">{errorMessage(resource.error)}</p>
        <button className="m02-button m02-button--quiet" type="button" onClick={resource.reload}>Thử lại</button>
      </div>
    );
  }
  if (resource.data === null) return null;
  return <>
    {resource.status === 'loading' && <p className="m02-muted" role="status">Đang cập nhật {label}…</p>}
    {children(resource.data)}
  </>;
}

export function Field({ as: Element = 'input', label, name, error, hint, children, ...props }) {
  const id = useId();
  const message = fieldsOf(error)[name];
  const description = [hint ? id + '-hint' : '', message ? id + '-error' : ''].filter(Boolean).join(' ');
  return (
    <div className="m02-field">
      <label htmlFor={id}>{label}</label>
      {hint && <span id={id + '-hint'} className="m02-muted">{hint}</span>}
      <Element id={id} name={name} aria-invalid={message ? true : undefined} aria-describedby={description || undefined} {...props}>
        {children}
      </Element>
      {message && <span className="m02-field-error" id={id + '-error'}>{message}</span>}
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
  return action.notice ? <p role="status" className="m02-feedback">{action.notice}</p> : null;
}

export function ConflictList({ conflicts }) {
  if (!conflicts.length) return null;
  return <ul className="m02-reasons">
    {conflicts.map(item => <li key={`${item.resourceType}-${item.resourceId}-${item.startsAt}`}>{item.reason}</li>)}
  </ul>;
}

export function Status({ values, value }) {
  return <span className="m02-status" data-status={value}>{values[value] ?? value}</span>;
}

export function ScheduleSummary({ schedule, labels }) {
  const makeupLabel = schedule.makeup ? [
    `${formatDateTime(schedule.makeup.startsAt)}–${clock(schedule.makeup.endsAt)}`,
    labels?.makeupStaff,
  ].filter(Boolean).join(' · ') : '';
  const shootLabel = [
    `${formatDateTime(schedule.shoot.startsAt)}–${clock(schedule.shoot.endsAt)}`,
    labels?.photographer, labels?.room,
  ].filter(Boolean).join(' · ');
  return (
    <dl className="m02-summary">
      {schedule.makeup && <div><dt>Makeup</dt><dd>{makeupLabel}</dd></div>}
      <div><dt>Chụp</dt><dd>{shootLabel}</dd></div>
    </dl>
  );
}
