import { Link } from 'react-router-dom';
import { bookingRoute, remindersRoute } from '../customer-bookings/g7-data.js';
import { useResource } from '../customer-bookings/g7-state.js';
import { CustomerRoute, DateTime, G7Page, ReadState } from '../customer-bookings/g7-ui.jsx';

const channels = new Map([
  ['account', 'Trong tài khoản'],
  ['email', 'Email'],
]);
const emailStatuses = new Map([
  ['pending', 'Chờ gửi'],
  ['sent', 'Đã gửi'],
  ['failed', 'Gửi lỗi'],
  ['cancelled', 'Đã hủy'],
]);

function Reminder({ entry }) {
  return (
    <li>
      <article className="g7-card">
        <h2>Lịch chụp {entry.bookingId}</h2>
        <p>{entry.message}</p>
        <dl className="g7-facts">
          <div>
            <dt>Thời điểm nhắc</dt>
            <dd>
              <DateTime value={entry.scheduledAt} />
            </dd>
          </div>
          <div>
            <dt>Mốc chuẩn bị</dt>
            <dd>
              <DateTime value={entry.milestoneAt} />
            </dd>
          </div>
          <div>
            <dt>Kênh nhắc</dt>
            <dd>
              {entry.channels.length ? (
                <ul>
                  {entry.channels.map((channel) => (
                    <li key={channel}>{channels.get(channel) ?? channel}</li>
                  ))}
                </ul>
              ) : (
                'Không có kênh nhắc lịch.'
              )}
            </dd>
          </div>
          <div>
            <dt>Trạng thái email</dt>
            <dd>{emailStatuses.get(entry.emailStatus) ?? 'Chưa rõ trạng thái'}</dd>
          </div>
        </dl>
        <Link className="g7-button g7-button--secondary" to={bookingRoute(entry.bookingId)}>
          Xem lịch chụp {entry.bookingId}
        </Link>
      </article>
    </li>
  );
}

function Reminders({ request }) {
  const resource = useResource(request, '/api/me/reminders');
  return (
    <G7Page title="Nhắc lịch">
      <ReadState resource={resource} label="nhắc lịch" empty="Bạn chưa có lời nhắc lịch.">
        {(entries) => (
          <ul className="g7-card-list">
            {entries.map((entry) => (
              <Reminder key={entry.id} entry={entry} />
            ))}
          </ul>
        )}
      </ReadState>
    </G7Page>
  );
}

export function createCustomerReminderRoutes({ request, useAuth, signInPath }) {
  return [
    {
      path: remindersRoute,
      element: (
        <CustomerRoute useAuth={useAuth} signInPath={signInPath}>
          <Reminders request={request} />
        </CustomerRoute>
      ),
    },
  ];
}
