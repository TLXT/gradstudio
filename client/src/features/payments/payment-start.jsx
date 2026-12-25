import { useId, useRef } from 'react';
import { errorCode, errorFields, formatMoney } from '../customer-bookings/g7-data.js';
import { useMutation } from '../customer-bookings/g7-state.js';
import { MutationError } from '../customer-bookings/g7-ui.jsx';
import { gatewayDestination, paymentKindLabel, startPayment } from './api.js';
import './payment-start.css';

export function PaymentStart({ request, bookingId, kind, amount, onRecheck, disabled = false, label }) {
  const fieldId = useId();
  const titleId = useId();
  const dialog = useRef(null);
  const trigger = useRef(null);
  const leaving = useRef(false);
  const { error, pending, run } = useMutation();
  const fieldError = errorFields(error).kind;

  // Ask before leaving the app: the customer sees the amount and that the page is a sandbox.
  function ask(event) {
    event.preventDefault();
    if (disabled || pending) return;
    if (typeof dialog.current?.showModal !== 'function') {
      go();
      return;
    }
    dialog.current.showModal();
  }

  function close() {
    if (pending) return;
    dialog.current?.close();
  }

  function go() {
    void run(
      (signal) => startPayment(request, bookingId, kind, signal),
      (session) => {
        const target = gatewayDestination(session);
        if (!target || session.bookingId !== bookingId || session.kind !== kind) {
          throw new Error('Chưa mở được trang thanh toán thử cho lịch chụp này.');
        }
        leaving.current = true;
        window.location.assign(target); // leaves the app for the VNPay sandbox page
      },
    ).finally(() => {
      // Still here means the start failed: close the box so the error beside the button shows.
      if (!leaving.current && dialog.current?.open) dialog.current.close();
    });
  }

  return (
    <form className="g7-stack" onSubmit={ask}>
      <MutationError error={error} inlineField="kind" />
      <div>
        <button
          ref={trigger}
          className="g7-button"
          type="submit"
          disabled={disabled || pending}
          aria-describedby={fieldError ? fieldId : undefined}
          aria-haspopup="dialog"
        >
          {error
            ? `Thử lại thanh toán · ${paymentKindLabel(kind)}`
            : (label ?? `Thanh toán thử · ${paymentKindLabel(kind)}`)}
        </button>
        {fieldError && (
          <p id={fieldId} className="g7-error">
            {fieldError}
          </p>
        )}
      </div>
      {onRecheck && errorCode(error) === 'PAYMENT_NOT_ELIGIBLE' && (
        <div className="g7-actions">
          <button className="g7-button g7-button--secondary" type="button" disabled={disabled} onClick={onRecheck}>
            {kind === 'balance' ? 'Kiểm tra lại thư viện' : 'Kiểm tra lại lịch chụp'}
          </button>
        </div>
      )}
      <dialog
        ref={dialog}
        className="payment-confirm"
        aria-labelledby={titleId}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        onClose={() => trigger.current?.focus()}
      >
        <p className="payment-confirm-tag">Cổng thử nghiệm · không thu tiền thật</p>
        <h2 id={titleId}>Sang trang thanh toán VNPay?</h2>
        <dl className="payment-confirm-stub">
          <div>
            <dt>Lịch chụp</dt>
            <dd>{bookingId}</dd>
          </div>
          <div>
            <dt>Khoản</dt>
            <dd>{paymentKindLabel(kind)}</dd>
          </div>
          {amount != null && (
            <div className="payment-confirm-amount">
              <dt>Số tiền</dt>
              <dd>{formatMoney(amount)}</dd>
            </div>
          )}
        </dl>
        <p>
          Bạn sẽ rời GradStudio để nhập thẻ thử trên trang VNPay sandbox. Xong bước đó, VNPay đưa bạn về lại đây để xem
          kết quả.
        </p>
        <div className="g7-actions">
          <button className="g7-button" type="button" disabled={pending} onClick={go} autoFocus>
            {pending ? 'Đang mở VNPay…' : 'Tiếp tục sang VNPay'}
          </button>
          <button className="g7-button g7-button--secondary" type="button" disabled={pending} onClick={close}>
            Để sau
          </button>
        </div>
        {pending && <p role="status">Đang mở phiên thanh toán thử…</p>}
      </dialog>
    </form>
  );
}
