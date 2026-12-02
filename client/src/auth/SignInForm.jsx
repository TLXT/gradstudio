import { useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

export function SignInForm() {
  const { signIn } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const activeSubmission = useRef(null);
  const errorNotice = useRef(null);
  const fields = error?.fieldErrors ?? {};

  useEffect(() => () => activeSubmission.current?.abort(), []);
  useEffect(() => {
    if (error) errorNotice.current?.focus();
  }, [error]);

  async function submit(event) {
    event.preventDefault();
    if (activeSubmission.current) return;

    const credentials = new FormData(event.currentTarget);
    const controller = new AbortController();
    activeSubmission.current = controller;
    setPending(true);
    setError(null);
    try {
      await signIn({
        email: credentials.get('email').trim(),
        password: credentials.get('password'),
      }, controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure);
    } finally {
      activeSubmission.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <form className="pa3-sign-in" onSubmit={submit}>
      {error && <p ref={errorNotice} className="pa3-error" role="alert" tabIndex={-1}>{error.message}</p>}
      <div>
        <label className="form-label" htmlFor="pa3-email">Email</label>
        <input className="form-control" id="pa3-email" name="email" type="email" autoComplete="username"
          aria-invalid={Boolean(fields.email)} aria-describedby={fields.email ? 'pa3-email-error' : undefined}
          required readOnly={pending} />
        {fields.email && <span className="pa3-error" id="pa3-email-error">{fields.email}</span>}
      </div>
      <div>
        <label className="form-label" htmlFor="pa3-password">Mật khẩu</label>
        <input className="form-control" id="pa3-password" name="password" type="password" autoComplete="current-password"
          aria-invalid={Boolean(fields.password)} aria-describedby={fields.password ? 'pa3-password-error' : undefined}
          required readOnly={pending} />
        {fields.password && <span className="pa3-error" id="pa3-password-error">{fields.password}</span>}
      </div>
      <button className="button" type="submit" disabled={pending}>
        {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </button>
    </form>
  );
}
