import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import { EmptyState } from '../../components/DataState.jsx';
import { stylePhotos } from '../catalogue/model.js';
import { bookingsRoute } from '../customer-bookings/g7-data.js';
import ResourceState from '../customer-chat/ResourceState.jsx';
import { PhotoViewer } from './PhotoViewer.jsx';
import './style-album.css';

export function StyleAlbum({ resource }) {
  const [view, setView] = useState(null);
  const { user } = useAuth();

  return (
    <section className="style-album" id="bo-anh-phong-cach" aria-labelledby="style-album-title">
      <div className="container">
        <h2 id="style-album-title">Những ngày đáng nhớ</h2>
        <ResourceState resource={resource}>
          {(data) => {
            const photos = stylePhotos(data);
            if (!photos.length) return <EmptyState>Chưa có ảnh tham khảo phong cách.</EmptyState>;
            return (
              <>
                <p>Ảnh tham khảo phong cách chụp. Chọn một khung hình để xem lớn.</p>
                <div className="style-album-frames">
                  {photos.map((photo, index) => (
                    <button
                      className="style-album-photo"
                      type="button"
                      key={photo.id}
                      onClick={() => setView(index)}
                      aria-label={`Xem ảnh ${photo.title}`}
                    >
                      <img src={photo.src} alt="" loading="lazy" width="420" height="315" />
                      <span>
                        {photo.title} <span aria-hidden="true">↗</span>
                      </span>
                    </button>
                  ))}
                </div>
                <PhotoViewer photos={photos} index={view} onChange={setView} onClose={() => setView(null)} />
              </>
            );
          }}
        </ResourceState>
        {(!user || user.role === 'customer') && (
          <Link className="button button--secondary style-album-studio-link" to={`${bookingsRoute}#goc-studio`}>
            Thử máy ảnh trong góc studio <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </section>
  );
}
