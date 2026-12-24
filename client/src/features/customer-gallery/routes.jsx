import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { bookingRoute } from '../customer-bookings/g7-data.js';
import { useResource } from '../customer-bookings/g7-state.js';
import { CustomerRoute, G7Page, ReadState, Skeleton } from '../customer-bookings/g7-ui.jsx';
import { customerGalleryRoute, galleryApiPath } from './api.js';
import { Gallery } from './gallery-page.jsx';
import './gallery.css';

function GalleryBooking({ bookingId, request }) {
  const resource = useResource(request, galleryApiPath(bookingId));

  return (
    <G7Page title="Thư viện ảnh">
      <div className="g7-stack">
        <div className="g7-actions">
          <Link className="g7-button g7-button--secondary" to={bookingRoute(bookingId)} viewTransition>
            Về chi tiết lịch chụp
          </Link>
        </div>
        <ReadState
          resource={resource}
          label="thư viện ảnh"
          empty="Chưa có dữ liệu thư viện của lịch chụp này."
          skeleton={<Skeleton shape="photos" count={6} />}
        >
          {(gallery) => <Gallery initialGallery={gallery} request={request} />}
        </ReadState>
      </div>
    </G7Page>
  );
}

function GalleryRoute({ request, useAuth, signInPath }) {
  const auth = useAuth();
  const location = useLocation();
  const { bookingId } = useParams();

  if (auth.status !== 'loading' && !auth.user && signInPath) {
    return <Navigate to={signInPath} state={{ from: location }} replace />;
  }
  return (
    <CustomerRoute useAuth={() => auth} signInPath={signInPath}>
      <GalleryBooking key={bookingId} bookingId={bookingId} request={request} />
    </CustomerRoute>
  );
}

export function createCustomerGalleryRoutes({ request, useAuth, signInPath }) {
  return [{ path: customerGalleryRoute, element: <GalleryRoute {...{ request, useAuth, signInPath }} /> }];
}

export { customerGalleryPath } from './api.js';
