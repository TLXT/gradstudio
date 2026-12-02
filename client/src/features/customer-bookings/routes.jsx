import { Link, useParams } from 'react-router-dom';
import { customerGalleryPath } from '../customer-gallery/api.js';
import { PaymentStart } from '../payments/payment-start.jsx';
import {
  bookingApiPath, bookingRoute, bookingsApiPath, bookingsRoute, formatDay, formatMoney, formatTime,
} from './g7-data.js';
import { BookingStatus, CustomerRoute, DateTime, G7Page, ReadState } from './g7-ui.jsx';
import { useResource } from './g7-state.js';

function BookingList({ request }) {
  const resource = useResource(request, bookingsApiPath);

  return (
    <G7Page title="Lịch chụp của tôi">
      <ReadState resource={resource} label="lịch chụp" empty="Bạn chưa có lịch chụp.">
        {bookings => (
          <ul className="g7-card-list" role="list">
            {bookings.map(booking => (
              <li key={booking.id}>
                <article className="g7-card">
                  <div className="g7-card-heading">
                    <h2>{booking.package.name}</h2>
                    <BookingStatus status={booking.status} />
                  </div>
                  <dl className="g7-facts">
                    <div><dt>Mã booking</dt><dd>{booking.id}</dd></div>
                    <div>
                      <dt>Bắt đầu chụp</dt>
                      <dd><DateTime value={booking.schedule.shoot.startsAt} /> · {booking.resourceLabels.room}</dd>
                    </div>
                  </dl>
                  <Link
                    className="g7-button g7-button--secondary"
                    to={bookingRoute(booking.id)}
                    aria-label={`Xem lịch chụp ${booking.id}`}
                  >
                    Xem lịch chụp
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        )}
      </ReadState>
    </G7Page>
  );
}

function ScheduleSlot({ label, slot, staff, room }) {
  return (
    <div className="g7-slot">
      <h3>{label}</h3>
      {slot ? (
        <>
          <p>
            <time dateTime={slot.startsAt}>{formatTime(slot.startsAt)}</time>
            {' – '}
            <time dateTime={slot.endsAt}>{formatTime(slot.endsAt)}</time>
            {' · '}{formatDay(slot.startsAt)}
          </p>
          <p>{staff}{room && <> · {room}</>}</p>
        </>
      ) : <p className="g7-muted">Buổi chụp này không có lịch makeup.</p>}
    </div>
  );
}

function PaymentAmounts({ payment }) {
  return (
    <dl className="g7-facts">
      <div><dt>Tổng giá</dt><dd>{formatMoney(payment.totalAmount)}</dd></div>
      <div>
        <dt>Cọc 30%</dt>
        <dd>{formatMoney(payment.depositAmount)} · {payment.depositStatus === 'paid' ? 'Đã thanh toán' : 'Chờ thanh toán'}</dd>
      </div>
      <div>
        <dt>Khoản còn lại</dt>
        <dd>{formatMoney(payment.balanceAmount)} · {payment.balanceStatus === 'paid' ? 'Đã thanh toán' : 'Chờ thanh toán'}</dd>
      </div>
    </dl>
  );
}

function BookingDetail({ request }) {
  const { bookingId } = useParams();
  const resource = useResource(request, bookingApiPath(bookingId));

  return (
    <G7Page title={`Lịch chụp ${bookingId}`}>
      <div className="g7-stack">
        <div className="g7-actions">
          <Link className="g7-button g7-button--secondary" to={bookingsRoute}>Tất cả lịch chụp</Link>
        </div>
        <ReadState resource={resource} label="chi tiết lịch chụp" empty="Chưa có chi tiết lịch chụp này.">
          {booking => {
            const { payment, resourceLabels, schedule } = booking;
            return (
              <>
                <div className="g7-card g7-card-heading">
                  <h2>{booking.package.name}</h2>
                  <BookingStatus status={booking.status} />
                  <Link className="g7-button g7-button--secondary" to={customerGalleryPath(booking.id)}>Thư viện ảnh</Link>
                </div>
                <div className="g7-details-grid">
                  <section className="g7-card">
                    <h2>Lịch tại studio</h2>
                    <ScheduleSlot label="Makeup" slot={schedule.makeup} staff={resourceLabels.makeupStaff} />
                    <ScheduleSlot label="Chụp ảnh" slot={schedule.shoot} staff={resourceLabels.photographer} room={resourceLabels.room} />
                  </section>
                  <section className="g7-card">
                    <h2>Thanh toán</h2>
                    <PaymentAmounts payment={payment} />
                    {booking.status === 'pending_deposit' && payment.depositStatus === 'pending' && (
                      <PaymentStart
                        request={request}
                        bookingId={booking.id}
                        kind="deposit"
                        onRecheck={resource.retry}
                      />
                    )}
                  </section>
                </div>
              </>
            );
          }}
        </ReadState>
      </div>
    </G7Page>
  );
}

export function createCustomerBookingRoutes({ request, useAuth, signInPath }) {
  return [
    {
      path: bookingsRoute,
      element: (
        <CustomerRoute useAuth={useAuth} signInPath={signInPath}>
          <BookingList request={request} />
        </CustomerRoute>
      ),
    },
    {
      path: bookingsRoute + '/:bookingId',
      element: (
        <CustomerRoute useAuth={useAuth} signInPath={signInPath}>
          <BookingDetail request={request} />
        </CustomerRoute>
      ),
    },
  ];
}
