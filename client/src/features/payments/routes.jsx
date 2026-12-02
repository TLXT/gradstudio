import { useId, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  bookingApiPath, bookingRoute, bookingsRoute, errorCode, errorConflicts, errorFields, errorMessage, formatMoney,
} from '../customer-bookings/g7-data.js';
import { useMutation, useResource } from '../customer-bookings/g7-state.js';
import { BookingStatus, CustomerRoute, G7Page, MutationError, ReadState } from '../customer-bookings/g7-ui.jsx';
import { customerGalleryPath, galleryApiPath } from '../customer-gallery/api.js';
import { bookingHelpPath } from '../customer-chat/paths.js';
import {
  paymentApiPath, paymentDestination, paymentKindLabel, paymentResultRoute, paymentTestRoute, submitPaymentResult,
} from './api.js';

const outcomeOptions = [['success', 'Thành công'], ['failure', 'Thất bại']];
const sessionStatuses = new Map([
  ['pending', 'Phiên đang chờ kết quả'],
  ['succeeded', 'Thanh toán thử thành công'],
  ['failed', 'Thanh toán thử thất bại'],
]);

function SessionSummary({ session, result = false }) {
  const hasReceipt = result && session.kind === 'deposit' && session.status === 'succeeded';
  return (
    <section className={hasReceipt ? 'g7-card payment-receipt' : 'g7-card'}>
      <h2>{sessionStatuses.get(session.status) ?? 'Chưa rõ kết quả thanh toán'}</h2>
      <dl className={hasReceipt ? 'g7-facts payment-receipt-stub' : 'g7-facts'}>
        <div><dt>Mã booking</dt><dd>{session.bookingId}</dd></div>
        <div><dt>{paymentKindLabel(session.kind)}</dt><dd>{formatMoney(session.amount)}</dd></div>
      </dl>
      {session.failureCode === 'gateway_declined' && <p>Cổng thanh toán thử đã từ chối giao dịch.</p>}
    </section>
  );
}

function TestResultForm({ request, session }) {
  const navigate = useNavigate();
  const fieldId = useId();
  const firstOption = useRef(null);
  const [outcome, setOutcome] = useState('');
  const [missingOutcome, setMissingOutcome] = useState(false);
  const { error, pending, run } = useMutation();
  const finalized = errorCode(error) === 'PAYMENT_ALREADY_FINALIZED';
  const conflict = errorCode(error) === 'RESOURCE_CONFLICT';
  const returnUrl = paymentDestination(session, 'returnUrl');
  const fieldError = missingOutcome ? 'Chọn một kết quả thử.' : errorFields(error).outcome;
  const conflictReasons = conflict ? [...new Set(errorConflicts(error).map(item => item.reason).filter(Boolean))] : [];

  function submit(event) {
    event.preventDefault();
    if (!outcome) {
      setMissingOutcome(true);
      firstOption.current.focus();
      return;
    }
    void run(
      signal => submitPaymentResult(request, session.id, outcome, signal),
      result => {
        const destination = paymentDestination(result, 'returnUrl');
        if (!destination || result.id !== session.id) {
          throw new Error('Chưa mở được trang kết quả cho phiên này.');
        }
        void navigate(destination, { replace: true });
      },
    );
  }

  return (
    <section className="g7-card">
      <h2>Kết quả mô phỏng</h2>
      <form className="g7-stack g7-form" onSubmit={submit} noValidate>
        {conflict ? (
          <div className="g7-notice payment-conflict" role="alert">
            <h3>Chưa thể cọc vì trùng lịch</h3>
            {conflictReasons.length > 1 ? <ul>{conflictReasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
              : <p>{conflictReasons[0] ?? errorMessage(error)}</p>}
            <p>Booking {session.bookingId} vẫn ở trạng thái <strong>Chờ cọc 30%</strong>. Hãy nhờ studio đổi giờ rồi quay lại thử cọc.</p>
            <Link className="g7-button g7-button--secondary" to={bookingHelpPath(session.bookingId)}>Nhắn studio đổi lịch</Link>
          </div>
        ) : <MutationError error={error} inlineField="outcome" />}
        <fieldset disabled={pending || finalized}>
          <legend>Chọn kết quả thử</legend>
          {outcomeOptions.map(([value, label], index) => (
            <label className="g7-choice" key={value}>
              <input
                ref={index === 0 ? firstOption : undefined}
                type="radio"
                name="outcome"
                value={value}
                checked={outcome === value}
                required
                aria-invalid={fieldError ? true : undefined}
                aria-describedby={fieldError ? fieldId : undefined}
                onChange={() => { setOutcome(value); setMissingOutcome(false); }}
              />
              {label}
            </label>
          ))}
          {fieldError && <p id={fieldId} className="g7-error" role="alert">{fieldError}</p>}
        </fieldset>
        <div className="g7-actions">
          <button className="g7-button" type="submit" disabled={pending || finalized}>
            {conflict ? 'Kiểm tra lại sau khi đổi lịch' : error ? 'Thử lại' : 'Gửi kết quả thử'}
          </button>
          {finalized && returnUrl && (
            <Link className="g7-button g7-button--secondary" to={returnUrl}>Xem kết quả hiện tại</Link>
          )}
        </div>
        {pending && <p role="status">Đang gửi kết quả thử…</p>}
      </form>
    </section>
  );
}

function BackToBooking({ session }) {
  const balance = session?.kind === 'balance';
  const path = session ? (balance ? customerGalleryPath(session.bookingId) : bookingRoute(session.bookingId)) : bookingsRoute;
  const label = session ? (balance ? 'Về thư viện ảnh' : 'Về lịch chụp') : 'Về danh sách lịch chụp';

  return (
    <div className="g7-actions">
      <Link className="g7-button g7-button--secondary" to={path}>{label}</Link>
      {balance && <Link className="g7-button g7-button--secondary" to={bookingRoute(session.bookingId)}>Về lịch chụp</Link>}
    </div>
  );
}

function PaymentTest({ request }) {
  const { paymentId } = useParams();
  const resource = useResource(request, paymentApiPath(paymentId));
  const session = resource.data;
  const returnUrl = paymentDestination(session, 'returnUrl');

  return (
    <G7Page title="Thanh toán thử">
      <div className="g7-stack">
        <p className="g7-test-banner"><strong>Môi trường thử nghiệm</strong> · Không thu tiền.</p>
        {(session || resource.status !== 'loading') && <BackToBooking session={session} />}
        <ReadState resource={resource} label="phiên thanh toán" empty="Chưa có phiên thanh toán này.">
          {data => (
            <>
              <SessionSummary session={data} />
              {data.status === 'pending' ? (
                <TestResultForm key={data.id} request={request} session={data} />
              ) : (
                <div className="g7-actions">
                  {returnUrl ? (
                    <Link className="g7-button" to={returnUrl} replace>Xem kết quả thanh toán</Link>
                  ) : <p className="g7-notice">Chưa có đường dẫn về trang kết quả của phiên này.</p>}
                </div>
              )}
            </>
          )}
        </ReadState>
      </div>
    </G7Page>
  );
}

function BookingRecheck({ request, session }) {
  const balance = session.kind === 'balance';
  const path = balance ? galleryApiPath(session.bookingId) : bookingApiPath(session.bookingId);
  const resource = useResource(request, path);

  return (
    <section className="g7-card">
      <h2>Trạng thái lịch chụp</h2>
      <ReadState resource={resource} label="trạng thái lịch chụp" empty="Chưa có trạng thái lịch chụp để đối chiếu.">
        {data => {
          const status = balance ? data.bookingStatus : data.status;
          const paid = (balance ? data.payment.balanceStatus : data.payment.depositStatus) === 'paid';
          return (
            <dl className="g7-facts">
              <div><dt>Lịch chụp</dt><dd><BookingStatus status={status} /></dd></div>
              <div><dt>{paymentKindLabel(session.kind)}</dt><dd>{paid ? 'Đã thanh toán' : 'Chờ thanh toán'}</dd></div>
            </dl>
          );
        }}
      </ReadState>
    </section>
  );
}

function PaymentResult({ request }) {
  const { paymentId } = useParams();
  const resource = useResource(request, paymentApiPath(paymentId));
  const session = resource.data;
  const targetUrl = paymentDestination(session, 'targetUrl');

  return (
    <G7Page title="Kết quả thanh toán thử">
      <div className="g7-stack">
        <p className="g7-test-banner"><strong>Môi trường thử nghiệm</strong> · Không thu tiền.</p>
        {(session || resource.status !== 'loading') && <BackToBooking session={session} />}
        <ReadState resource={resource} label="kết quả thanh toán" empty="Chưa có phiên thanh toán này.">
          {data => (
            <>
              <SessionSummary session={data} result />
              <BookingRecheck request={request} session={data} />
              {data.status === 'pending' && (
                <div className="g7-actions">
                  <button className="g7-button g7-button--secondary" type="button" onClick={resource.retry}>Kiểm tra lại kết quả</button>
                  {targetUrl && <Link className="g7-button" to={targetUrl}>Mở phiên thanh toán thử</Link>}
                </div>
              )}
            </>
          )}
        </ReadState>
      </div>
    </G7Page>
  );
}

function PaymentCustomerRoute({ useAuth, signInPath, children }) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.status !== 'loading' && !auth.user && signInPath) {
    return <Navigate to={signInPath} state={{ from: location }} replace />;
  }
  return <CustomerRoute useAuth={() => auth} signInPath={signInPath}>{children}</CustomerRoute>;
}

export function createPaymentRoutes({ request, useAuth, signInPath }) {
  return [
    {
      path: paymentTestRoute + '/:paymentId',
      element: (
        <PaymentCustomerRoute useAuth={useAuth} signInPath={signInPath}>
          <PaymentTest request={request} />
        </PaymentCustomerRoute>
      ),
    },
    {
      path: paymentResultRoute + '/:paymentId',
      element: (
        <PaymentCustomerRoute useAuth={useAuth} signInPath={signInPath}>
          <PaymentResult request={request} />
        </PaymentCustomerRoute>
      ),
    },
  ];
}
