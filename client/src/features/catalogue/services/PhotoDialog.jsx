import { useEffect, useRef } from 'react';
import Photo from './Photo.jsx';
export default function PhotoDialog({ selection, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!selection) return;
    const dialog = ref.current;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [selection]);
  return (
    <dialog
      ref={ref}
      className="services-gallery-dialog"
      aria-labelledby="services-gallery-image-title"
      onClose={() => {
        const opener = selection?.opener;
        onClose();
        requestAnimationFrame(() => {
          if (opener?.isConnected) opener.focus({ preventScroll: true });
          else document.getElementById('gallery-title')?.focus({ preventScroll: true });
        });
      }}
    >
      <div className="services-gallery-dialog-header">
        <p id="services-gallery-image-title">{selection?.photo.caption || 'Ảnh tham khảo'}</p>
        <form method="dialog">
          <button className="button button--secondary" type="submit">
            Đóng
          </button>
        </form>
      </div>
      {selection && (
        <>
          <Photo
            key={selection.photo.id}
            photo={selection.photo}
            className="services-dialog-photo"
            eager
            captions={false}
          />
          <p className="fine-print">
            Ảnh tham khảo: {selection.photo.author}.{' '}
            <a href={selection.photo.sourceUrl} target="_blank" rel="noreferrer">
              Nguồn ảnh
            </a>{' '}
            ·{' '}
            <a href={selection.photo.licenseUrl} target="_blank" rel="noreferrer">
              {selection.photo.licenseName}
            </a>
          </p>
        </>
      )}
    </dialog>
  );
}
