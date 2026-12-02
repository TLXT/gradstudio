import { useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { errorCode, errorFields } from '../customer-bookings/g7-data.js';
import { useMutation } from '../customer-bookings/g7-state.js';
import { MutationError } from '../customer-bookings/g7-ui.jsx';
import { paymentDestination, paymentKindLabel, startPayment } from './api.js';

export function PaymentStart({ request, bookingId, kind, onRecheck, disabled = false }) {
  const navigate = useNavigate();
  const fieldId = useId();
  const { error, pending, run } = useMutation();
  const fieldError = errorFields(error).kind;

  function submit(event) {
    event.preventDefault();
    if (disabled) return;
    void run(
      signal => startPayment(request, bookingId, kind, signal),
      session => {
        const target = paymentDestination(session, 'targetUrl');
        if (!target || session.bookingId !== bookingId || session.kind !== kind) {
          throw new Error('Chưa mở được trang thanh toán thử cho lịch chụp này.');
        }
        void navigate(target);
      },
    );
  }

  return (
    <form className="g7-stack" onSubmit={submit}>
      <MutationError error={error} inlineField="kind" />
      <div>
        <button className="g7-button" type="submit" disabled={disabled || pending} aria-describedby={fieldError ? fieldId : undefined}>
          {error ? `Thử lại thanh toán · ${paymentKindLabel(kind)}` : `Thanh toán thử · ${paymentKindLabel(kind)}`}
        </button>
        {fieldError && <p id={fieldId} className="g7-error">{fieldError}</p>}
      </div>
      {pending && <p role="status">Đang mở phiên thanh toán thử…</p>}
      {onRecheck && errorCode(error) === 'PAYMENT_NOT_ELIGIBLE' && (
        <div className="g7-actions">
          <button className="g7-button g7-button--secondary" type="button" disabled={disabled} onClick={onRecheck}>
            {kind === 'balance' ? 'Kiểm tra lại thư viện' : 'Kiểm tra lại lịch chụp'}
          </button>
        </div>
      )}
    </form>
  );
}
