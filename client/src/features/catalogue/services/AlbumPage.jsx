import { EmptyState } from '../../../components/DataState.jsx';
import Photo from './Photo.jsx';
export default function AlbumPage({ page, photos, onOpen, mirror = false, volume = 0 }) {
  const resolved = page.photoIds.map((id) => photos.find((photo) => photo.id === id));
  const kind =
    page.layout === 'intro'
      ? 'services-gallery-page--opening'
      : page.layout === 'pair-stacked'
        ? 'services-gallery-page--stacked'
        : page.layout === 'pair-side-by-side'
          ? 'services-gallery-page--paired'
          : '';
  const aspect = (photo) => (photo ? photo.width / photo.height : 1);
  return (
    <div
      className={`services-gallery-page ${kind}`}
      data-page={mirror ? undefined : ''}
      style={{ '--services-first-aspect': aspect(resolved[0]), '--services-second-aspect': aspect(resolved[1]) }}
    >
      {page.layout === 'intro' && (
        <p className="services-gallery-volume">Album {String(volume + 1).padStart(2, '0')}</p>
      )}
      {page.title && <p className="services-gallery-opening-title">{page.title}</p>}
      {page.body && <p>{page.body}</p>}
      {page.layout !== 'intro' &&
        (!page.photoIds.length ? (
          <EmptyState>Chưa có ảnh cho trang này.</EmptyState>
        ) : (
          resolved.map((photo, i) => <Photo key={page.photoIds[i]} photo={photo} onOpen={onOpen} eager />)
        ))}
    </div>
  );
}
