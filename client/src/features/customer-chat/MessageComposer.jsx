import { useEffect, useRef, useState } from 'react';
import { FieldError } from '../../components/DataState.jsx';
import { chatApi } from './api.js';
import { validateText } from './validation.js';
export default function MessageComposer({ conversationId, disabled, onPosted, headingLevel = 2 }) {
  const Heading = headingLevel === 4 ? 'h4' : 'h2';
  const [text, setText] = useState(''), [pending, setPending] = useState(false), [field, setField] = useState(''), [error, setError] = useState(''), [success, setSuccess] = useState('');
  const lock = useRef(false), controller = useRef(null), input = useRef(null), summary = useRef(null), tried = useRef(false);
  useEffect(() => () => controller.current?.abort(), []);
  async function submit(event) {
    event.preventDefault(); if (lock.current || disabled) return; tried.current = true;
    const invalid = validateText(text); setField(invalid || ''); setError(''); setSuccess('');
    if (invalid) { input.current?.focus(); return; }
    lock.current = true; setPending(true); controller.current = new AbortController();
    try {
      await chatApi.send(conversationId, text, controller.current.signal);
      if (!controller.current.signal.aborted) { setText(''); setField(''); setSuccess('Tin nhắn đã được gửi.'); onPosted(); }
    } catch (e) {
      if (e.name !== 'AbortError') { setField(e.status === 400 ? e.fieldErrors.text || '' : ''); setError(e.message); requestAnimationFrame(() => e.fieldErrors?.text ? input.current?.focus() : summary.current?.focus()); }
    } finally { lock.current = false; if (!controller.current.signal.aborted) setPending(false); }
  }
  return <section className="paper customer-chat-composer" aria-labelledby="composer-title"><Heading id="composer-title">Gửi tin nhắn</Heading>
    <form onSubmit={submit} noValidate aria-busy={pending}><div className="form-field"><label htmlFor="reply-text">Nội dung tin nhắn</label>
      <textarea ref={input} id="reply-text" rows={4} value={text} disabled={disabled || pending} required aria-invalid={!!field} aria-describedby={field ? 'reply-error' : undefined}
        onChange={e => { setText(e.target.value); setError(''); setSuccess(''); if (tried.current) setField(validateText(e.target.value) || ''); }} />
      <FieldError id="reply-error">{field}</FieldError><p className="fine-print">{text.trim().length}/3000</p></div>
      {error && <p ref={summary} role="alert" className="state state--error" tabIndex={-1}>{error}</p>}
      {success && <p role="status">{success}</p>}
      <button type="submit" className="button" disabled={disabled || pending}>{pending ? 'Đang gửi…' : 'Gửi tin nhắn'}</button>
    </form>
  </section>;
}
