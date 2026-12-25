import { useState } from 'react';
import { LoadingState } from '../../components/DataState.jsx';
export default function ReferencePhoto({ photo, credits = false, eager = false }) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState('loading');
  return (
    <figure className="catalogue-photo">
      <div className="catalogue-photo-frame">
        <img
          key={`${photo.src}-${attempt}`}
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading={eager ? 'eager' : 'lazy'}
          className={status === 'ready' ? '' : 'catalogue-photo-pending'}
          onLoad={() => setStatus('ready')}
          onError={() => setStatus('error')}
        />
        {status === 'loading' && (
          <div className="catalogue-photo-message">
            <LoadingState>Đang tải ảnh tham khảo…</LoadingState>
          </div>
        )}
        {status === 'error' && (
          <div className="catalogue-photo-message" role="alert">
            <p>Chưa tải được ảnh tham khảo.</p>
            <button
              type="button"
              className="button button--secondary"
              aria-label={`Thử lại ảnh: ${photo.caption}`}
              onClick={() => {
                setStatus('loading');
                setAttempt((value) => value + 1);
              }}
            >
              Thử lại ảnh
            </button>
          </div>
        )}
      </div>
      <figcaption>
        {photo.caption}
        {credits && (
          <span className="catalogue-credit">
            Ảnh: {photo.author}.{' '}
            <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
              Nguồn ảnh
            </a>
            <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
              {photo.licenseName}
            </a>
          </span>
        )}
      </figcaption>
    </figure>
  );
}
