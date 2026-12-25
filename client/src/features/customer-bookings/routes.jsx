import { Link, useParams } from 'react-router-dom';
import { DetailJournal, AppointmentNotebookPage, AppointmentTicket } from './AppointmentNotebookPage.jsx';
import { bookingApiPath, bookingsApiPath, bookingsRoute } from './g7-data.js';
import { CustomerRoute, G7Page, ReadState, Skeleton } from './g7-ui.jsx';
import { useResource } from './g7-state.js';

function BookingList({ request }) {
  const resource = useResource(request, bookingsApiPath);
  return <AppointmentNotebookPage resource={resource} request={request} />;
}

function BookingDetail({ request }) {
  const { bookingId } = useParams();
  const resource = useResource(request, bookingApiPath(bookingId));
  return (
    <G7Page title={`Lịch chụp ${bookingId}`}>
      <div className="g7-stack">
        <div className="g7-actions">
          <Link className="g7-button g7-button--secondary" to={bookingsRoute} viewTransition>
            Tất cả lịch chụp
          </Link>
        </div>
        <ReadState
          resource={resource}
          label="chi tiết lịch chụp"
          empty="Chưa có chi tiết lịch chụp này."
          skeleton={<Skeleton name={`ticket-${bookingId}`} />}
        >
          {(booking) => (
            <div className="appointments-page appointments-page--react ap-detail">
              <AppointmentTicket booking={booking} request={request} retry={resource.retry} detail />
              {booking.status !== 'cancelled' && (
                <DetailJournal booking={booking} name={booking.customer.name.trim().split(/\s+/).at(-1)} />
              )}
            </div>
          )}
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
