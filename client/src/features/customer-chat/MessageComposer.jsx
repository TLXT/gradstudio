import { useEffect, useRef, useState } from 'react';
import { FieldError } from '../../components/DataState.jsx';
import { MessageMediaTools } from '../conversations/MessageMedia.jsx';
import { outgoingMessage } from '../conversations/message-media.js';
import { chatApi } from './api.js';
import { validateText } from './validation.js';
export default function MessageComposer({ conversationId, disabled, onPosted, headingLevel = 2 }) {
  const Heading = headingLevel === 4 ? 'h4' : 'h2';
  const [text, setText] = useState(''),
    [pending, setPending] = useState(false),
    [field, setField] = useState(''),
    [error, setError] = useState(''),
    [success, setSuccess] = useState('');
  const [attachments, setAttachments] = useState([]);
  const message = outgoingMessage(text, attachments);
  const lock = useRef(false),
    controller = useRef(null),
    input = useRef(null),
    summary = useRef(null),
    tried = useRef(false);
  useEffect(() => () => controller.current?.abort(), []);
  async function submit(event) {
    event.preventDefault();
    if (lock.current || disabled) return;
    tried.current = true;
    const invalid = validateText(message);
    setField(invalid || '');
    setError('');
    setSuccess('');
    if (invalid) {
      input.current?.focus();
      return;
    }
    lock.current = true;
    setPending(true);
    controller.current = new AbortController();
    try {
      const sent = await chatApi.send(conversationId, message, controller.current.signal);
      if (!controller.current.signal.aborted) {
        setText('');
        setAttachments([]);
        setField('');
        setSuccess('Tin nhắn đã được gửi.');
        onPosted(sent.id);
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        setField(e.status === 400 ? e.fieldErrors.text || '' : '');
        setError(e.message);
        requestAnimationFrame(() => (e.fieldErrors?.text ? input.current?.focus() : summary.current?.focus()));
      }
    } finally {
      lock.current = false;
      if (!controller.current.signal.aborted) setPending(false);
    }
  }
  return (
    <section className="paper customer-chat-composer" aria-labelledby="composer-title">
      <Heading id="composer-title">Gửi tin nhắn</Heading>
      <form onSubmit={submit} noValidate aria-busy={pending}>
        <div className="form-field customer-chat-reply-field">
          <div className="customer-chat-reply-label">
            <label htmlFor="reply-text">Nội dung tin nhắn</label>
            <p id="reply-length" className="fine-print">
              {message.length}/3000
            </p>
          </div>
          <textarea
            ref={input}
            id="reply-text"
            rows={2}
            value={text}
            disabled={disabled || pending}
            aria-invalid={!!field}
            aria-describedby={field ? 'reply-length reply-error' : 'reply-length'}
            onChange={(e) => {
              setText(e.target.value);
              setError('');
              setSuccess('');
              if (tried.current) setField(validateText(outgoingMessage(e.target.value, attachments)) || '');
            }}
          />
          <FieldError id="reply-error">{field}</FieldError>
        </div>
        <MessageMediaTools
          attachments={attachments}
          onChange={(items) => {
            setAttachments(items);
            setSuccess('');
            if (tried.current) setField(validateText(outgoingMessage(text, items)) || '');
          }}
          disabled={disabled || pending}
        >
          <button type="submit" className="button customer-chat-send" disabled={disabled || pending}>
            {pending ? 'Đang gửi…' : 'Gửi tin nhắn'}
          </button>
        </MessageMediaTools>
        {error && (
          <p ref={summary} role="alert" className="state state--error" tabIndex={-1}>
            {error}
          </p>
        )}
        <div role="status" className={pending || success ? 'customer-chat-reply-feedback' : 'visually-hidden'}>
          {pending ? 'Đang gửi tin nhắn…' : success}
        </div>
      </form>
    </section>
  );
}
