import { useEffect, useId, useRef, useState } from 'react';
import './photo-viewer.css';
import { useProtectedImage } from './useProtectedImage.js';

function ViewerImage({ photo }) {
  const [failed, setFailed] = useState(false);
  const { src, failed: blocked } = useProtectedImage(photo.src);
  if (failed || blocked) return <p role="status">Chưa mở được ảnh này.</p>;
  if (!src) return <p role="status">Đang tải ảnh…</p>;
  return <img src={src} alt={photo.alt} data-tone={photo.tone} onError={() => setFailed(true)} />;
}

export function PhotoViewer({ photos, index, onChange, onClose }) {
  const dialog = useRef(null);
  const opener = useRef(null);
  const titleId = useId();
  const photo = photos[index];
  const open = Boolean(photo);

  useEffect(() => {
    const sheet = dialog.current;
    if (open && !sheet.open) {
      opener.current = document.activeElement;
      sheet.showModal();
    } else if (!open && sheet.open) {
      sheet.close();
    }
  }, [open]);

  function step(offset) {
    onChange((index + offset + photos.length) % photos.length);
  }

  return (
    <dialog
      className="photo-viewer"
      ref={dialog}
      aria-labelledby={titleId}
      onClose={() => {
        onClose();
        if (opener.current?.isConnected) opener.current.focus();
      }}
      onKeyDown={(event) => {
        if (photos.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }}
    >
      {photo && (
        <>
          <div className="photo-viewer-heading">
            <h2 id={titleId}>{photo.title}</h2>
            <form method="dialog">
              <button type="submit" className="button button--secondary" autoFocus>
                Đóng
              </button>
            </form>
          </div>
          <ViewerImage key={photo.src} photo={photo} />
          {photos.length > 1 && (
            <div className="photo-viewer-controls">
              <button className="button button--secondary" type="button" onClick={() => step(-1)}>
                Ảnh trước
              </button>
              <span role="status">
                {index + 1} / {photos.length}
              </span>
              <button className="button button--secondary" type="button" onClick={() => step(1)}>
                Ảnh sau
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
