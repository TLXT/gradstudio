import { useState } from 'react';
import { EmptyState, LoadingState } from '../../../components/DataState.jsx';
export default function Photo({
  photo,
  onOpen,
  className = 'services-gallery-photo',
  eager = false,
  captions = true,
  style,
}) {
  const [attempt, setAttempt] = useState(0),
    [status, setStatus] = useState('loading');
  if (!photo) return <EmptyState>Chưa có thông tin ảnh.</EmptyState>;
  function open(event) {
    if (!onOpen || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen(photo, event.currentTarget);
  }
  return (
    <figure className={className} style={style}>
      <a href={photo.src} onClick={open} aria-label={`Xem ảnh lớn: ${photo.caption}`}>
        <img
          key={`${photo.src}-${attempt}`}
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={eager ? 'eager' : 'lazy'}
          onLoad={() => setStatus('ready')}
          onError={() => setStatus('error')}
        />
      </a>
      {status === 'loading' && (
        <div className="services-image-loading">
          <LoadingState>Đang tải ảnh…</LoadingState>
        </div>
      )}
      {status === 'error' && (
        <div className="services-image-error" role="alert">
          <p>Chưa tải được ảnh.</p>
          <button
            className="button button--secondary"
            type="button"
            aria-label={`Thử lại ảnh: ${photo.caption}`}
            onClick={() => {
              setStatus('loading');
              setAttempt((x) => x + 1);
            }}
          >
            Thử lại ảnh
          </button>
        </div>
      )}
      {captions && <figcaption>{photo.caption}</figcaption>}
    </figure>
  );
}
