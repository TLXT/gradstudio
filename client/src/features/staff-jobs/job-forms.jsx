import { useEffect, useId, useRef, useState } from 'react';
import { errorFields, errorMessage } from '../customer-bookings/g7-data.js';
import { updateJob, uploadPreview } from './api.js';

const nextStatuses = { pending: 'in_progress', in_progress: 'completed' };
export const statusLabels = {
  pending: 'Chờ thực hiện',
  in_progress: 'Đang thực hiện',
  completed: 'Đã hoàn thành',
  cancelled: 'Đã hủy',
};

function useFormRequest() {
  const active = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => () => active.current?.abort(), []);

  async function submit(action, onSuccess) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setError(null);
    setPending(true);

    try {
      const result = await action(controller.signal);
      if (!controller.signal.aborted) onSuccess(result);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure);
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return { pending, error, clearError: () => setError(null), submit };
}

function FormError({ error, field }) {
  if (!error) return null;
  const fields = errorFields(error);
  const messages = Object.entries(fields).filter(([name]) => name !== field);
  if (fields[field] && !messages.length) return null;

  return (
    <div className="staff-jobs-error" role="alert">
      <p>{errorMessage(error)}</p>
      {messages.length > 0 && (
        <ul>
          {messages.map(([name, message]) => (
            <li key={name}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function JobProgressForm({ job, request, onUpdate }) {
  const id = useId();
  const [value, setValue] = useState('');
  const [validation, setValidation] = useState('');
  const [saved, setSaved] = useState(false);
  const form = useFormRequest();
  const next = nextStatuses[job.status];
  const fieldError = validation || errorFields(form.error).status;

  function handleSubmit(event) {
    event.preventDefault();
    setSaved(false);
    if (!next || value !== next) {
      setValidation('Chọn trạng thái tiếp theo của công việc.');
      event.currentTarget.elements.status.focus();
      return;
    }

    void form.submit(
      (signal) => updateJob(request, job.id, value, signal),
      (updated) => {
        setValue('');
        onUpdate(updated);
        setSaved(true);
      },
    );
  }

  return (
    <section className="staff-jobs-panel" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>Cập nhật tiến độ</h2>
      {next ? (
        <form className="staff-jobs-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor={id}>Trạng thái tiếp theo</label>
          <select
            id={id}
            name="status"
            required
            disabled={form.pending}
            value={value}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={fieldError ? `${id}-error` : undefined}
            onChange={(event) => {
              setValue(event.target.value);
              setValidation('');
              setSaved(false);
              form.clearError();
            }}
          >
            <option value="">Chọn trạng thái</option>
            <option value={next}>{statusLabels[next]}</option>
          </select>
          {fieldError && (
            <p id={`${id}-error`} className="staff-jobs-error" role="alert">
              {fieldError}
            </p>
          )}
          <FormError error={form.error} field="status" />
          <button className="staff-jobs-button" type="submit" disabled={form.pending}>
            {form.pending ? 'Đang lưu…' : 'Lưu tiến độ'}
          </button>
        </form>
      ) : (
        <p>Trạng thái hiện tại đã kết thúc.</p>
      )}
      <div className="staff-jobs-feedback" role="status">
        {saved && 'Đã lưu tiến độ công việc.'}
      </div>
    </section>
  );
}

const mimeLabels = { 'image/jpeg': 'JPEG', 'image/png': 'PNG' };
const number = new Intl.NumberFormat('vi-VN');

function fileError(file, allowedMimeTypes, maxBytes) {
  if (!file) return 'Chọn một ảnh để tải lên.';
  const formats = allowedMimeTypes.map((type) => mimeLabels[type] ?? type).join(' hoặc ');
  if (!allowedMimeTypes.includes(file.type)) return `Chọn ảnh định dạng ${formats}.`;
  if (file.size < 1) return 'Ảnh đã chọn không có dữ liệu. Hãy chọn ảnh khác.';
  if (file.size > maxBytes) return `Ảnh vượt giới hạn ${number.format(maxBytes)} byte.`;
  return '';
}

export function PreviewUploadForm({ job, request }) {
  const id = useId();
  const [validation, setValidation] = useState('');
  const [saved, setSaved] = useState(false);
  const form = useFormRequest();
  const { allowedMimeTypes, enabled, maxBytes } = job.previewUpload;
  const canUpload = enabled && allowedMimeTypes.length > 0;
  const formats = allowedMimeTypes.map((type) => mimeLabels[type] ?? type).join(' hoặc ');
  const maxSize =
    maxBytes % (1024 * 1024) === 0
      ? `${number.format(maxBytes / (1024 * 1024))} MiB`
      : `${number.format(maxBytes)} byte`;
  const fieldError = validation || errorFields(form.error).file;

  function handleSubmit(event) {
    event.preventDefault();
    const input = event.currentTarget.elements.file;
    const file = input.files[0];
    setSaved(false);
    form.clearError();
    const issue = fileError(file, allowedMimeTypes, maxBytes);
    setValidation(issue);
    if (issue) {
      input.focus();
      return;
    }

    void form.submit(
      (signal) => uploadPreview(request, job.id, file, signal),
      () => {
        input.value = '';
        setSaved(true);
      },
    );
  }

  return (
    <section className="staff-jobs-panel" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>Thêm ảnh xem trước</h2>
      {!enabled && <p className="staff-jobs-notice">Booking hiện chưa cho phép tải ảnh xem trước.</p>}
      {enabled && !canUpload && <p className="staff-jobs-notice">Chưa có định dạng ảnh được hỗ trợ.</p>}
      {canUpload && (
        <form className="staff-jobs-form" onSubmit={handleSubmit} noValidate>
          <p id={`${id}-help`}>
            Mỗi lần chọn một ảnh {formats}, tối đa {maxSize}. Ảnh được thêm vào thư viện của booking {job.bookingId}.
          </p>
          <label htmlFor={id}>Tệp ảnh xem trước</label>
          <input
            id={id}
            name="file"
            type="file"
            accept={allowedMimeTypes.join(',')}
            required
            disabled={form.pending}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={`${id}-help${fieldError ? ` ${id}-error` : ''}${form.error ? ` ${id}-reselect` : ''}`}
            onChange={(event) => {
              setValidation(fileError(event.target.files[0], allowedMimeTypes, maxBytes));
              setSaved(false);
              form.clearError();
            }}
          />
          {fieldError && (
            <p id={`${id}-error`} className="staff-jobs-error" role="alert">
              {fieldError}
            </p>
          )}
          <FormError error={form.error} field="file" />
          {form.error && <p id={`${id}-reselect`}>Nếu ô tệp đã trống, hãy chọn lại ảnh trước khi gửi.</p>}
          <button className="staff-jobs-button" type="submit" disabled={form.pending}>
            {form.pending ? 'Đang tải ảnh lên…' : 'Tải ảnh lên'}
          </button>
        </form>
      )}
      <div className="staff-jobs-feedback" role="status">
        {saved && 'Đã thêm ảnh vào thư viện của booking.'}
      </div>
    </section>
  );
}
