import React, { useState } from 'react';
import { useAction, useResource } from '../m02/state.js';
import { Field, FormNotice, Page, Panel, ReadState } from '../m02/ui.jsx';
import { createSuperadminApi } from './api.js';

const emptyAdmin = { name: '', email: '', password: '' };

function AdminForm({ api, reload }) {
  const [value, setValue] = useState(emptyAdmin);
  const action = useAction();

  function edit(event) {
    const { name, value: next } = event.target;
    setValue(previous => ({ ...previous, [name]: next }));
    action.clear();
  }

  async function submit(event) {
    event.preventDefault();
    const body = { name: value.name.trim(), email: value.email.trim(), password: value.password };
    const errors = {};
    if (!body.name || body.name.length > 100) errors.name = 'Nhập tên từ 1 đến 100 ký tự.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) || body.email.length > 254) errors.email = 'Nhập địa chỉ email hợp lệ.';
    if (!body.password.trim() || body.password.length < 8 || body.password.length > 128) errors.password = 'Nhập mật khẩu từ 8 đến 128 ký tự.';
    if (Object.keys(errors).length) {
      action.invalidate(errors);
      return;
    }
    if (await action.run(() => api.createAdmin(body), 'Đã tạo tài khoản Admin.')) {
      setValue(emptyAdmin);
      reload();
    }
  }

  return (
    <form className="m02-form" noValidate onSubmit={submit}>
      <FormNotice action={action} />
      <Field label="Họ tên" name="name" autoComplete="name" required value={value.name} error={action.error} disabled={action.pending} onChange={edit} />
      <Field label="Email" name="email" type="email" autoComplete="email" required value={value.email} error={action.error} disabled={action.pending} onChange={edit} />
      <Field label="Mật khẩu" name="password" type="password" autoComplete="new-password" required
        hint="Từ 8 đến 128 ký tự." value={value.password} error={action.error} disabled={action.pending} onChange={edit} />
      <div><button className="m02-button" type="submit" disabled={action.pending}>Tạo tài khoản</button></div>
    </form>
  );
}

function AdminsPage({ api }) {
  const resource = useResource(api.read, '/api/admins');
  return (
    <Page role="superadmin" title="Tài khoản Admin">
      <div className="m02-grid">
        <Panel title="Danh sách Admin">
          <ReadState resource={resource} label="tài khoản Admin">{items => items.length ? (
            <ul className="m02-list">{items.map(user => <li key={user.id} className="m02-list-item">
              <strong>{user.name}</strong><span className="m02-muted">{user.email}</span>
            </li>)}</ul>
          ) : <p className="m02-muted">Chưa có tài khoản Admin.</p>}</ReadState>
        </Panel>
        <Panel title="Tạo tài khoản Admin"><AdminForm api={api} reload={resource.reload} /></Panel>
      </div>
    </Page>
  );
}

const validClock = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

function SettingsForm({ api, settings }) {
  const [values, setValues] = useState(() => ({
    opensAt: settings.openingHours.opensAt,
    closesAt: settings.openingHours.closesAt,
    reminderOffsetHours: String(settings.reminderOffsetHours),
  }));
  const action = useAction();
  function edit(key, event) {
    setValues(previous => ({ ...previous, [key]: event.target.value }));
    action.clear();
  }
  function submit(event) {
    event.preventDefault();
    const { opensAt, closesAt } = values;
    const reminderOffsetHours = Number(values.reminderOffsetHours);
    const errors = {};
    if (!validClock(opensAt)) errors['openingHours.opensAt'] = 'Nhập giờ mở cửa.';
    if (!validClock(closesAt)) errors['openingHours.closesAt'] = 'Nhập giờ đóng cửa.';
    else if (validClock(opensAt) && closesAt <= opensAt) errors['openingHours.closesAt'] = 'Giờ đóng cửa phải sau giờ mở cửa.';
    if (!Number.isInteger(reminderOffsetHours) || reminderOffsetHours < 1 || reminderOffsetHours > 168) {
      errors.reminderOffsetHours = 'Nhập từ 1 đến 168 giờ.';
    }
    if (Object.keys(errors).length) {
      action.invalidate(errors);
      return;
    }
    action.run(async () => {
      const saved = await api.updateSettings({ openingHours: { opensAt, closesAt }, reminderOffsetHours });
      setValues({ ...saved.openingHours, reminderOffsetHours: String(saved.reminderOffsetHours) });
    }, 'Đã lưu cài đặt.');
  }

  return (
    <form className="m02-form" noValidate onSubmit={submit}>
      <FormNotice action={action} />
      <fieldset className="m02-schedule-fields" disabled={action.pending}>
        <legend>Giờ làm việc hằng ngày</legend>
        <Field label="Giờ mở cửa" name="openingHours.opensAt" type="time" required value={values.opensAt}
          error={action.error} onChange={event => edit('opensAt', event)} />
        <Field label="Giờ đóng cửa" name="openingHours.closesAt" type="time" required value={values.closesAt}
          error={action.error} onChange={event => edit('closesAt', event)} />
      </fieldset>
      <Field label="Nhắc trước (giờ)" name="reminderOffsetHours" type="number" min="1" max="168" step="1" required
        disabled={action.pending} value={values.reminderOffsetHours}
        hint="Tính từ mốc bắt đầu sớm nhất. Lời nhắc đã lập giữ nguyên đến khi booking đổi lịch."
        error={action.error} onChange={event => edit('reminderOffsetHours', event)} />
      <p className="m02-muted">Múi giờ: {settings.timeZone}</p>
      <div><button className="m02-button" type="submit" disabled={action.pending}>Lưu cài đặt</button></div>
    </form>
  );
}

function SettingsPage({ api }) {
  const resource = useResource(api.read, '/api/settings');
  return (
    <Page role="superadmin" title="Cài đặt studio">
      <Panel title="Giờ mở cửa và nhắc lịch">
        <ReadState resource={resource} label="cài đặt">{settings => <SettingsForm api={api} settings={settings} />}</ReadState>
      </Panel>
    </Page>
  );
}

export function createSuperadminRoutes(request) {
  const api = createSuperadminApi(request);
  return [
    { path: '/superadmin/admins', element: <AdminsPage api={api} /> },
    { path: '/superadmin/settings', element: <SettingsPage api={api} /> },
  ];
}
