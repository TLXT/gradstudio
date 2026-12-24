import { Link } from 'react-router-dom';
import { conversationRoute } from '../admin-conversations/api.js';
import { bookingStates, conversationStates, formatDateTime, isFullyPaid } from '../m02/format.js';
import { useResource } from '../m02/state.js';
import { Page, Panel, ReadState, Status } from '../m02/ui.jsx';
import { bookingRoute } from './api.js';

function Metric({ to, count, children }) {
  return (
    <Link className="workspace-metric" to={to}>
      <strong>{count}</strong>
      <span>{children}</span>
      <span aria-hidden="true">↗</span>
    </Link>
  );
}

export function AdminOverview({ request }) {
  const conversations = useResource(request, '/api/conversations');
  const bookings = useResource(request, '/api/bookings');
  const loading = conversations.status === 'loading' || bookings.status === 'loading';
  return (
    <Page
      title="Trang quản trị"
      summary="Theo dõi hội thoại, lịch chụp và thanh toán của studio."
      tools={
        <button
          className="m02-button m02-button--quiet"
          type="button"
          disabled={loading}
          onClick={() => {
            conversations.reload();
            bookings.reload();
          }}
        >
          Làm mới tổng quan
        </button>
      }
    >
      <div className="m02-grid">
        <Panel title="Tư vấn khách hàng">
          <ReadState resource={conversations} label="hội thoại">
            {(items) => {
              const unanswered = items.filter((item) => item.status === 'unanswered');
              const advising = items.filter((item) => item.status === 'advising');
              const queue = [...unanswered, ...advising];
              return (
                <>
                  <div className="workspace-metrics">
                    <Metric to="/admin/conversations?status=unanswered" count={unanswered.length}>
                      Chưa trả lời
                    </Metric>
                    <Metric to="/admin/conversations?status=advising" count={advising.length}>
                      Đang tư vấn
                    </Metric>
                  </div>
                  <h3>Hội thoại cần theo dõi</h3>
                  {queue.length ? (
                    <ul className="m02-list workspace-queue">
                      {queue.slice(0, 4).map((item) => (
                        <li key={item.id}>
                          <Link className="m02-list-link" to={conversationRoute(item.id)}>
                            <strong>{item.customer.name}</strong>
                            <Status values={conversationStates} value={item.status} />
                            <time className="m02-muted" dateTime={item.updatedAt}>
                              {formatDateTime(item.updatedAt)}
                            </time>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="m02-muted">Không có hội thoại đang chờ hoặc đang tư vấn.</p>
                  )}
                </>
              );
            }}
          </ReadState>
          <div>
            <Link className="m02-button m02-button--quiet" to="/admin/conversations">
              Mở hộp thư studio
            </Link>
          </div>
        </Panel>
        <Panel title="Lịch chụp và thanh toán">
          <ReadState resource={bookings} label="booking">
            {(items) => {
              const confirmed = items
                .filter((item) => item.status === 'booked')
                .sort((a, b) => Date.parse(a.schedule.shoot.startsAt) - Date.parse(b.schedule.shoot.startsAt));
              const pending = items.filter((item) => item.status === 'pending_deposit');
              const paid = confirmed.filter((item) => isFullyPaid(item.payment));
              return (
                <>
                  <div className="workspace-metrics">
                    <Metric to="/admin/bookings?status=pending_deposit" count={pending.length}>
                      Chờ cọc 30%
                    </Metric>
                    <Metric to="/admin/bookings?status=booked" count={confirmed.length}>
                      Đã đặt lịch
                    </Metric>
                    <Metric to="/admin/bookings?status=booked&payment=paid" count={paid.length}>
                      Đã thanh toán đủ
                    </Metric>
                  </div>
                  <h3>Lịch đã xác nhận</h3>
                  {confirmed.length ? (
                    <ul className="m02-list workspace-queue">
                      {confirmed.slice(0, 4).map((item) => (
                        <li key={item.id}>
                          <Link className="m02-list-link" to={bookingRoute(item.id)}>
                            <strong>
                              {item.id} · {item.customer.name}
                            </strong>
                            <Status values={bookingStates} value={item.status} />
                            <span className="m02-muted">
                              <time dateTime={item.schedule.shoot.startsAt}>
                                {formatDateTime(item.schedule.shoot.startsAt)}
                              </time>{' '}
                              · {item.resourceLabels.room}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="m02-muted">Chưa có lịch chụp được xác nhận.</p>
                  )}
                </>
              );
            }}
          </ReadState>
          <div>
            <Link className="m02-button m02-button--quiet" to="/admin/bookings">
              Quản lý booking
            </Link>
          </div>
        </Panel>
      </div>
    </Page>
  );
}
