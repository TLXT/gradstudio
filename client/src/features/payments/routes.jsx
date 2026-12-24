import { useEffect, useRef } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  bookingApiPath,
  bookingRoute,
  bookingsRoute,
  errorCode,
  errorConflicts,
  errorFields,
  errorMessage,
  formatMoney,
} from '../customer-bookings/g7-data.js';
import { useMutation, useResource } from '../customer-bookings/g7-state.js';
import {
  BookingStatus,
  CustomerRoute,
  G7Page,
  MutationError,
  ReadState,
  Skeleton,
} from '../customer-bookings/g7-ui.jsx';
import { customerGalleryPath, galleryApiPath } from '../customer-gallery/api.js';
import { bookingHelpPath } from '../customer-chat/paths.js';
import './payment-result.css';
import {
  gatewayDestination,
  paymentApiPath,
  paymentKindLabel,
  paymentResultRoute,
  paymentTestRoute,
  submitGatewayResult,
} from './api.js';

const sessionStatuses = new Map([
  ['pending', 'Phiên đang chờ kết quả'],
  ['succeeded', 'Thanh toán thử thành công'],
  ['failed', 'Thanh toán thử thất bại'],
]);

// The ink stamp pressed on the receipt once the gateway has answered.
const stamps = { deposit: 'Đã đặt lịch', balance: 'Đã thanh toán' };

function SessionSummary({ session, result = false }) {
  const hasReceipt = result && session.kind === 'deposit' && session.status === 'succeeded';
  const stamp =
    !result || session.status === 'pending'
      ? null
      : session.status === 'succeeded'
        ? stamps[session.kind]
        : 'Chưa thành công';
  return (
    <section className={hasReceipt ? 'g7-card payment-receipt' : 'g7-card payment-summary'}>
      {stamp && (
        <p className="payment-stamp" data-state={session.status}>
          {stamp}
        </p>
      )}
      <h2>{sessionStatuses.get(session.status) ?? 'Chưa rõ kết quả thanh toán'}</h2>
      <dl className={hasReceipt ? 'g7-facts payment-receipt-stub' : 'g7-facts'}>
        <div>
          <dt>Mã booking</dt>
          <dd>{session.bookingId}</dd>
        </div>
        <div>
          <dt>{paymentKindLabel(session.kind)}</dt>
          <dd>{formatMoney(session.amount)}</dd>
        </div>
      </dl>
      {session.failureCode === 'gateway_declined' && <p>Cổng thanh toán thử đã từ chối giao dịch.</p>}
    </section>
  );
}

// Sends the gateway's answer to the server once, then reloads the session without the query string.
function GatewayConfirm({ request, session, onDone }) {
  const location = useLocation();
  const navigate = useNavigate();
  const sent = useRef(false);
  const { error, pending, run } = useMutation();
  const conflict = errorCode(error) === 'RESOURCE_CONFLICT';
  const reasons = conflict
    ? [
        ...new Set(
          errorConflicts(error)
            .map((item) => item.reason)
            .filter(Boolean),
        ),
      ]
    : [];

  function send() {
    const params = Object.fromEntries(new URLSearchParams(location.search));
    void run(
      (signal) => submitGatewayResult(request, session.id, params, signal),
      () => {
        void navigate(location.pathname, { replace: true });
        onDone();
      },
    );
  }

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    send();
  });

  return (
    <section className="g7-card g7-stack">
      {pending && <p role="status">Đang xác nhận kết quả với studio…</p>}
      {conflict ? (
        <div className="g7-notice payment-conflict" role="alert">
          <h3>Chưa thể cọc vì trùng lịch</h3>
          {reasons.length > 1 ? (
            <ul>
              {reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          ) : (
            <p>{reasons[0] ?? errorMessage(error)}</p>
          )}
          <p>
            Booking {session.bookingId} vẫn ở trạng thái <strong>Chờ cọc 30%</strong>. Hãy nhờ studio đổi giờ rồi kiểm
            tra lại.
          </p>
          <Link className="g7-button g7-button--secondary" to={bookingHelpPath(session.bookingId)}>
            Nhắn studio đổi lịch
          </Link>
        </div>
      ) : (
        <MutationError error={error} />
      )}
      {error && (
        <div className="g7-actions">
          <button className="g7-button" type="button" disabled={pending} onClick={send}>
            Kiểm tra lại
          </button>
        </div>
      )}
    </section>
  );
}

function BackToBooking({ session }) {
  const balance = session?.kind === 'balance';
  const path = session
    ? balance
      ? customerGalleryPath(session.bookingId)
      : bookingRoute(session.bookingId)
    : bookingsRoute;
  const label = session ? (balance ? 'Về thư viện ảnh' : `Về cuộc hẹn ${session.bookingId}`) : 'Về danh sách lịch chụp';
  // Once the gateway has answered, going back is the main next step.
  const answered = session && session.status !== 'pending';

  return (
    <div className="g7-actions">
      <Link className={answered ? 'g7-button' : 'g7-button g7-button--secondary'} to={path} viewTransition>
        {label}
      </Link>
      {balance && (
        <Link className="g7-button g7-button--secondary" to={bookingRoute(session.bookingId)}>
          Về lịch chụp
        </Link>
      )}
    </div>
  );
}

// Old links to the in-app test page go to the result page of the same session.
function PaymentTestRedirect() {
  const { paymentId } = useParams();
  return <Navigate to={paymentResultRoute + '/' + encodeURIComponent(paymentId)} replace />;
}

function BookingRecheck({ request, session }) {
  const balance = session.kind === 'balance';
  const path = balance ? galleryApiPath(session.bookingId) : bookingApiPath(session.bookingId);
  const resource = useResource(request, path);

  return (
    <section className="g7-card">
      <h2>Trạng thái lịch chụp</h2>
      <ReadState resource={resource} label="trạng thái lịch chụp" empty="Chưa có trạng thái lịch chụp để đối chiếu.">
        {(data) => {
          const status = balance ? data.bookingStatus : data.status;
          const paid = (balance ? data.payment.balanceStatus : data.payment.depositStatus) === 'paid';
          return (
            <dl className="g7-facts">
              <div>
                <dt>Lịch chụp</dt>
                <dd>
                  <BookingStatus status={status} />
                </dd>
              </div>
              <div>
                <dt>{paymentKindLabel(session.kind)}</dt>
                <dd>{paid ? 'Đã thanh toán' : 'Chờ thanh toán'}</dd>
              </div>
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
  const location = useLocation();
  const answered = new URLSearchParams(location.search).has('vnp_SecureHash');
  const targetUrl = session ? gatewayDestination(session) : null;

  return (
    <G7Page title="Kết quả thanh toán thử">
      <div className="g7-stack">
        <p className="g7-test-banner">
          <strong>Môi trường thử nghiệm</strong> · Không thu tiền.
        </p>
        {(session || resource.status !== 'loading') && <BackToBooking session={session} />}
        <ReadState
          resource={resource}
          label="kết quả thanh toán"
          empty="Chưa có phiên thanh toán này."
          skeleton={<Skeleton />}
        >
          {(data) => (
            <>
              <SessionSummary session={data} result />
              <BookingRecheck request={request} session={data} />
              {data.status === 'pending' && answered && (
                <GatewayConfirm key={data.id} request={request} session={data} onDone={resource.retry} />
              )}
              {data.status === 'pending' && !answered && (
                <div className="g7-actions">
                  <button className="g7-button g7-button--secondary" type="button" onClick={resource.retry}>
                    Kiểm tra lại kết quả
                  </button>
                  {targetUrl && (
                    <a className="g7-button" href={targetUrl}>
                      Mở trang thanh toán VNPay
                    </a>
                  )}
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
  return (
    <CustomerRoute useAuth={() => auth} signInPath={signInPath}>
      {children}
    </CustomerRoute>
  );
}

export function createPaymentRoutes({ request, useAuth, signInPath }) {
  return [
    {
      path: paymentTestRoute + '/:paymentId',
      element: (
        <PaymentCustomerRoute useAuth={useAuth} signInPath={signInPath}>
          <PaymentTestRedirect />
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
