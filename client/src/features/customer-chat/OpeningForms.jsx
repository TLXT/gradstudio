import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EmptyState, FieldError } from '../../components/DataState.jsx';
import { MessageMediaTools } from '../conversations/MessageMedia.jsx';
import { outgoingMessage } from '../conversations/message-media.js';
import { Icon } from '../catalogue/services/Symbols.jsx';
import { validateOpening, openingBody, preselectedPackage, bookingHelpText } from './validation.js';
import { chatApi } from './api.js';
import { conversationPath } from './paths.js';
import ResourceState from './ResourceState.jsx';

const blank = () => ({ packageId: '', text: '', shootTypeId: '', preferredDate: '', preferredTime: '', extraIds: [] });
function OpeningForm({ mode, active, catalogue, busy, onCreate, initialPackage, initialText = '', headingLevel }) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  const [draft, setDraft] = useState(() => ({ ...blank(), text: initialText })),
    [errors, setErrors] = useState({}),
    [error, setError] = useState('');
  const [attachments, setAttachments] = useState([]);
  const tried = useRef(false),
    summary = useRef(null);
  const prefix = `opening-${mode}`;
  const prefilled = useRef(false);
  const [packageResolved, setPackageResolved] = useState(!initialPackage);
  const intentPending = !!initialPackage && (!packageResolved || prefilled.current !== initialPackage);
  const composed = (next) => (mode === 'text' ? { ...next, text: outgoingMessage(next.text, attachments) } : next);
  useEffect(() => {
    if (catalogue.status !== 'ready' || prefilled.current === initialPackage) return;
    prefilled.current = initialPackage;
    const packageId = preselectedPackage(initialPackage, catalogue.data);
    if (packageId) setDraft((previous) => ({ ...previous, packageId }));
    setPackageResolved(true);
  }, [catalogue.status, catalogue.data, initialPackage]);
  function change(key, value, errorKey = key) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    setError('');
    setErrors((previous) => ({
      ...previous,
      [errorKey]: tried.current ? validateOpening(mode, composed(next), catalogue.data)[errorKey] : undefined,
    }));
  }
  const attrs = (key) => ({
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `${prefix}-${key}-error` : undefined,
  });
  const fieldError = (key) => <FieldError id={`${prefix}-${key}-error`}>{errors[key]}</FieldError>;
  async function submit(event) {
    event.preventDefault();
    if (busy || intentPending) return;
    tried.current = true;
    const message = composed(draft);
    const fields = validateOpening(mode, message, catalogue.data);
    setErrors(fields);
    setError('');
    if (Object.keys(fields).length) {
      document.getElementById(`${prefix}-${Object.keys(fields)[0]}`)?.focus();
      return;
    }
    try {
      await onCreate(openingBody(mode, message));
    } catch (e) {
      if (e.name === 'AbortError') return;
      const fields = e.status === 400 ? e.fieldErrors : {};
      setErrors(fields);
      setError(e.message);
      requestAnimationFrame(() => {
        const field = Object.keys(fields).find((key) => document.getElementById(`${prefix}-${key}`));
        if (field) document.getElementById(`${prefix}-${field}`).focus();
        else summary.current?.focus();
      });
    }
  }
  const packages = catalogue.data?.services.flatMap((service) => service.packages) ?? [];
  const booking = mode === 'booking_request';
  const submitButton = (
    <button
      type="submit"
      className="button customer-chat-opening-submit"
      disabled={
        busy || intentPending || (booking && (catalogue.status !== 'ready' || !catalogue.data?.shootTypes.length))
      }
    >
      {busy ? 'Đang gửi…' : booking ? 'Gửi yêu cầu đặt chụp' : 'Mở cuộc trò chuyện'}
    </button>
  );
  return (
    <section
      id={`${prefix}-panel`}
      className="paper customer-chat-form"
      aria-labelledby={`${prefix}-title`}
      hidden={!active}
    >
      <header className="customer-chat-opening-heading">
        <span className="customer-chat-opening-icon">
          <Icon name={booking ? 'camera' : 'chat'} />
        </span>
        <Heading id={`${prefix}-title`}>{booking ? 'Yêu cầu đặt chụp mới' : 'Mở cuộc trò chuyện mới'}</Heading>
      </header>
      {active && <ResourceState resource={catalogue}>{() => null}</ResourceState>}
      <form onSubmit={submit} noValidate aria-busy={busy}>
        <fieldset className="customer-chat-opening-fields" data-mode={mode} disabled={busy}>
          <legend className="visually-hidden">
            {booking ? 'Thông tin yêu cầu chụp' : 'Thông tin cuộc trò chuyện'}
          </legend>
          <div className="form-field">
            <label htmlFor={`${prefix}-packageId`}>Gói chụp (không bắt buộc)</label>
            <select
              id={`${prefix}-packageId`}
              value={draft.packageId}
              onChange={(e) => change('packageId', e.target.value)}
              disabled={catalogue.status !== 'ready'}
              {...attrs('packageId')}
            >
              <option value="">Chưa chọn gói</option>
              {packages.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            {fieldError('packageId')}
            {catalogue.status === 'ready' && !packages.length && <EmptyState>Chưa có gói chụp để chọn.</EmptyState>}
          </div>
          {!booking ? (
            <>
              <div className="form-field">
                <div className="customer-chat-reply-label">
                  <label htmlFor={`${prefix}-message.text`}>Tin nhắn mở đầu</label>
                  <p className="fine-print">{composed(draft).text.length}/3000</p>
                </div>
                <textarea
                  id={`${prefix}-message.text`}
                  rows={3}
                  value={draft.text}
                  onChange={(e) => change('text', e.target.value, 'message.text')}
                  {...attrs('message.text')}
                />
                {fieldError('message.text')}
              </div>
              <MessageMediaTools
                attachments={attachments}
                onChange={(items) => {
                  setAttachments(items);
                  setErrors((previous) => ({ ...previous, 'message.text': undefined }));
                }}
                disabled={busy}
              >
                {submitButton}
              </MessageMediaTools>
            </>
          ) : (
            <>
              <div className="form-field">
                <label htmlFor={`${prefix}-message.request.shootTypeId`}>Loại chụp</label>
                <select
                  id={`${prefix}-message.request.shootTypeId`}
                  value={draft.shootTypeId}
                  disabled={catalogue.status !== 'ready'}
                  onChange={(e) => change('shootTypeId', e.target.value, 'message.request.shootTypeId')}
                  required
                  {...attrs('message.request.shootTypeId')}
                >
                  <option value="">Chọn loại chụp</option>
                  {catalogue.data?.shootTypes.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {fieldError('message.request.shootTypeId')}
                {catalogue.status === 'ready' && !catalogue.data.shootTypes.length && (
                  <EmptyState>Chưa có loại chụp để chọn.</EmptyState>
                )}
              </div>
              <div className="form-field">
                <label htmlFor={`${prefix}-message.request.preferredDate`}>Ngày mong muốn</label>
                <input
                  id={`${prefix}-message.request.preferredDate`}
                  type="date"
                  value={draft.preferredDate}
                  onChange={(e) => change('preferredDate', e.target.value, 'message.request.preferredDate')}
                  required
                  {...attrs('message.request.preferredDate')}
                />
                {fieldError('message.request.preferredDate')}
              </div>
              <div className="form-field">
                <label htmlFor={`${prefix}-message.request.preferredTime`}>Giờ mong muốn (giờ Việt Nam)</label>
                <input
                  id={`${prefix}-message.request.preferredTime`}
                  type="time"
                  value={draft.preferredTime}
                  onChange={(e) => change('preferredTime', e.target.value, 'message.request.preferredTime')}
                  required
                  {...attrs('message.request.preferredTime')}
                />
                {fieldError('message.request.preferredTime')}
              </div>
              <fieldset
                className="customer-chat-extras"
                aria-describedby={
                  errors['message.request.extraIds'] ? `${prefix}-message.request.extraIds-error` : undefined
                }
              >
                <legend>Dịch vụ thêm</legend>
                <div className="customer-chat-extras-list">
                  <ResourceState resource={catalogue}>
                    {(data) =>
                      data.extras.length ? (
                        data.extras.map((extra) => (
                          <label key={extra.id}>
                            <input
                              type="checkbox"
                              checked={draft.extraIds.includes(extra.id)}
                              onChange={(e) =>
                                change(
                                  'extraIds',
                                  e.target.checked
                                    ? [...draft.extraIds, extra.id]
                                    : draft.extraIds.filter((id) => id !== extra.id),
                                  'message.request.extraIds',
                                )
                              }
                            />
                            {extra.name}
                          </label>
                        ))
                      ) : (
                        <EmptyState>Chưa có dịch vụ thêm để chọn.</EmptyState>
                      )
                    }
                  </ResourceState>
                </div>
                {fieldError('message.request.extraIds')}
              </fieldset>
              <p className="fine-print customer-chat-opening-note">
                Studio sẽ tư vấn và thống nhất lịch với bạn. Lịch được giữ sau khi cọc thành công và studio kiểm tra lại
                nhân sự, phòng chụp.
              </p>
            </>
          )}
        </fieldset>
        {error && (
          <p ref={summary} role="alert" className="state state--error" tabIndex={-1}>
            {error}
          </p>
        )}
        {intentPending && <p role="status">Đang chờ danh mục để xác nhận gói từ liên kết.</p>}
        {initialPackage && packageResolved && !preselectedPackage(initialPackage, catalogue.data) && (
          <p>Gói trong liên kết chưa có trong danh mục. Bạn có thể chọn gói khác hoặc để trống.</p>
        )}
        {booking && <div className="customer-chat-opening-footer">{submitButton}</div>}
      </form>
    </section>
  );
}
export default function OpeningForms({ catalogue, activeMode, onCreated, headingLevel = 2 }) {
  const [busy, setBusy] = useState(false),
    lock = useRef(false),
    controller = useRef(null);
  const navigate = useNavigate();
  const [query] = useSearchParams();
  const initialText = bookingHelpText(query.get('bookingId'));
  useEffect(() => () => controller.current?.abort(), []);
  async function create(body) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    controller.current = new AbortController();
    try {
      const result = await chatApi.create(body, controller.current.signal);
      if (!controller.current.signal.aborted) {
        if (onCreated) onCreated(result);
        else navigate(conversationPath(result.id));
      }
    } finally {
      lock.current = false;
      if (!controller.current.signal.aborted) setBusy(false);
    }
  }
  return (
    <div className="customer-chat-opening-forms">
      <OpeningForm
        key={initialText}
        mode="text"
        active={activeMode === 'text'}
        catalogue={catalogue}
        busy={busy}
        onCreate={create}
        initialPackage={query.get('packageId')}
        initialText={initialText}
        headingLevel={headingLevel}
      />
      <OpeningForm
        mode="booking_request"
        active={activeMode === 'booking_request'}
        catalogue={catalogue}
        busy={busy}
        onCreate={create}
        initialPackage={query.get('packageId')}
        headingLevel={headingLevel}
      />
    </div>
  );
}
