import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ErrorState, FieldError, LoadingState } from '../components/DataState.jsx';
import { roleHome, safeReturnTo } from '../app/navigation.js';
import { useAuth } from './AuthContext.jsx';
import { validateLogin } from './validation.js';

export default function LoginPage() {
  const auth = useAuth();
  const location = useLocation();
  const [draft, setDraft] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const attempted = useRef(false);
  const inFlight = useRef(false);
  const controller = useRef(null);
  const errorSummary = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);
  const target = safeReturnTo(location.state?.from);
  if (auth.status === 'authenticated') return <Navigate to={target || roleHome(auth.user.role)} replace />;

  function change(event) {
    const next = { ...draft, [event.target.name]: event.target.value };
    setDraft(next);
    if (attempted.current) setFieldErrors(validateLogin(next));
    setMessage('');
  }
  function focusError(errors) {
    const name = ['email', 'password'].find(key => errors[key]);
    if (name) document.getElementById(`login-${name}`)?.focus();
    else requestAnimationFrame(() => errorSummary.current?.focus());
  }
  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    attempted.current = true;
    const errors = validateLogin(draft);
    setFieldErrors(errors); setMessage('');
    if (Object.keys(errors).length) { focusError(errors); return; }
    inFlight.current = true; setPending(true);
    controller.current = new AbortController();
    try {
      await auth.login({ email: draft.email.trim().toLowerCase(), password: draft.password }, { signal: controller.current.signal });
    } catch (error) {
      if (error.name !== 'AbortError') {
        const fields = error.status === 400 ? error.fieldErrors : {};
        setFieldErrors(fields); setMessage(error.message);
        // Re-enable the fieldset before moving focus to a failed field.
        requestAnimationFrame(() => focusError(fields));
      }
    } finally { inFlight.current = false; setPending(false); }
  }
  return <div className="login-layout page">
    <section className="login-intro">
      <p className="eyebrow">NHẬT KÝ GRADSTUDIO / TÀI KHOẢN</p>
      <h1>Đăng nhập</h1>
      <p className="lead">Tiếp tục câu chuyện của bạn.</p>
      <p>Dùng tài khoản demo đã được cung cấp. Vai trò được xác định từ tài khoản đăng nhập.</p>
      <Link className="text-link" to="/">← Về danh mục dịch vụ</Link>
      <div className="journal-mark" aria-hidden="true">GS<span>PHOTO JOURNAL</span></div>
    </section>
    <section className="paper login-card" aria-labelledby="login-form-title">
      <h2 id="login-form-title">Chào bạn trở lại</h2>
      {auth.status === 'checking' ? <LoadingState>Đang khôi phục phiên…</LoadingState>
        : auth.status === 'error' ? <>
          <ErrorState error={auth.error} onRetry={auth.retry} />
          <button type="button" className="text-button" onClick={auth.logout}>Xóa phiên và dùng tài khoản khác</button>
        </> : <form onSubmit={submit} noValidate aria-busy={pending}>
          <fieldset disabled={pending}>
            <legend className="visually-hidden">Thông tin đăng nhập</legend>
            <div className="form-field">
              <label htmlFor="login-email">Email</label>
              <input id="login-email" name="email" type="email" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck="false"
                required value={draft.email} onChange={change} aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? 'login-email-error' : undefined} />
              <FieldError id="login-email-error">{fieldErrors.email}</FieldError>
            </div>
            <div className="form-field">
              <label htmlFor="login-password">Mật khẩu</label>
              <input id="login-password" name="password" type="password" autoComplete="current-password" required value={draft.password} onChange={change}
                aria-invalid={!!fieldErrors.password} aria-describedby={fieldErrors.password ? 'login-password-error' : undefined} />
              <FieldError id="login-password-error">{fieldErrors.password}</FieldError>
            </div>
          </fieldset>
          {message && <p ref={errorSummary} className="state state--error" role="alert" tabIndex={-1}>{message}</p>}
          <button type="submit" className="button login-submit" disabled={pending}>{pending ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
          {pending && <LoadingState>Đang gửi thông tin đăng nhập…</LoadingState>}
        </form>}
      <p className="fine-print">Không có tài khoản? Liên hệ người phụ trách demo để nhận thông tin đăng nhập.</p>
    </section>
  </div>;
}
