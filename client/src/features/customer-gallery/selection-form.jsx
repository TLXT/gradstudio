import { useEffect, useId, useState } from 'react';
import { errorFields } from '../customer-bookings/g7-data.js';
import { MutationError } from '../customer-bookings/g7-ui.jsx';
import { localFilePath } from './api.js';
import { PhotoViewer } from '../studio-photos/PhotoViewer.jsx';
import { useProtectedImage } from '../studio-photos/useProtectedImage.js';

export function BlockingReasons({ reasons, fallback }) {
  if (!reasons.length) return <p className="g7-muted">{fallback}</p>;
  return (
    <ul className="gallery-reasons">
      {reasons.map(({ code, message }) => (
        <li key={code}>{message}</li>
      ))}
    </ul>
  );
}

function PreviewImage({ photo, number, onOpen }) {
  const [failed, setFailed] = useState(false);
  const { src: source, failed: blocked } = useProtectedImage(localFilePath(photo.url));

  return (
    <div className="gallery-preview">
      {source && !failed ? (
        <button
          className="gallery-preview-open"
          type="button"
          aria-label={`Xem lớn ảnh ${number}`}
          onClick={() => onOpen(photo.id)}
        >
          <img src={source} alt={photo.alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
        </button>
      ) : (
        <p>{source === null && !blocked && !failed ? 'Đang tải ảnh…' : 'Chưa mở được ảnh xem trước.'}</p>
      )}
    </div>
  );
}

// Photos the studio added since this browser last opened the gallery get a "Mới" tag.
// Only a display hint kept in localStorage; the first visit marks nothing.
function useNewPhotos(bookingId, photos) {
  const key = 'gradstudio.gallery.seen.' + bookingId;
  const ids = photos.map((photo) => photo.id).join(',');
  const [seen] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? null : new Set(stored.split(','));
    } catch {
      return null;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, ids);
    } catch {
      /* storage full or blocked: no tags */
    }
  }, [key, ids]);
  return (photoId) => Boolean(seen) && !seen.has(photoId);
}

export function SelectionForm({ gallery, draft, setDraft, pending, error, feedback, onSave }) {
  const id = useId();
  const [quotaPhoto, setQuotaPhoto] = useState(null);
  const [validation, setValidation] = useState(null);
  const [viewId, setViewId] = useState(null);
  const { photos, selectedPhotoIds, selectionLimit, blockingReasons } = gallery;
  const viewerPhotos = photos.flatMap((photo, index) => {
    const src = localFilePath(photo.url);
    return src ? [{ id: photo.id, src, alt: photo.alt, title: `Ảnh ${String(index + 1).padStart(2, '0')}` }] : [];
  });
  const canSelect = gallery.canSelect && photos.length > 0;
  const received = gallery.bookingStatus === 'completed';
  const photoIds = canSelect ? (draft ?? selectedPhotoIds) : selectedPhotoIds;
  const chosen = new Set(photoIds);
  const fieldError = validation ?? errorFields(error).photoIds;
  const quotaMessage = `Đã đạt giới hạn ${selectionLimit} ảnh. Bỏ chọn một ảnh để chọn ảnh khác.`;
  const isNew = useNewPhotos(gallery.bookingId, photos);

  function change(nextIds) {
    setQuotaPhoto(null);
    setValidation(null);
    const savedIds = new Set(selectedPhotoIds);
    const matchesSaved = nextIds.length === savedIds.size && nextIds.every((photoId) => savedIds.has(photoId));
    setDraft(matchesSaved ? null : nextIds);
  }

  function toggle(photoId, checked) {
    if (checked && photoIds.length >= selectionLimit) {
      setQuotaPhoto(photoId);
      return;
    }
    change(checked ? [...photoIds, photoId] : photoIds.filter((id) => id !== photoId));
  }

  function submit(event) {
    event.preventDefault();
    if (!canSelect || pending || draft === null) return;

    const available = new Set(photos.map((photo) => photo.id));
    if (
      photoIds.length > selectionLimit ||
      new Set(photoIds).size !== photoIds.length ||
      photoIds.some((photoId) => !available.has(photoId))
    ) {
      setValidation(`Chọn tối đa ${selectionLimit} ảnh khác nhau trong thư viện hiện tại.`);
      return;
    }
    setValidation(null);
    setQuotaPhoto(null);
    onSave(photoIds);
  }

  return (
    <section className="g7-card gallery-selection" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Ảnh xem trước</h2>
      <form className="g7-stack" onSubmit={submit}>
        <div className="gallery-count" role="status">
          <p>
            <strong>
              {photoIds.length}/{selectionLimit}
            </strong>{' '}
            ảnh đã chọn
          </p>
          <p>
            {canSelect && draft !== null && 'Bản nháp chưa lưu · '}Đã lưu {selectedPhotoIds.length} ảnh
          </p>
        </div>
        {received ? (
          <p className="g7-muted">Lựa chọn đã lưu cho lịch chụp đã hoàn thành.</p>
        ) : (
          !canSelect && (
            <BlockingReasons reasons={blockingReasons.select} fallback="Hiện chưa thể thay đổi lựa chọn ảnh." />
          )
        )}
        <MutationError error={error} inlineField="photoIds" />
        {photos.length === 0 ? (
          <p className="g7-notice" role="status">
            Chưa có ảnh xem trước. Quay lại sau khi studio tải ảnh lên.
          </p>
        ) : (
          <fieldset className="gallery-choices" disabled={pending}>
            <legend>{canSelect ? 'Chọn ảnh để studio chỉnh sửa' : 'Danh sách ảnh'}</legend>
            {fieldError && (
              <p id={`${id}-error`} className="g7-error" role="alert">
                {fieldError}
              </p>
            )}
            <ul className="gallery-photos">
              {photos.map((photo, index) => {
                const checked = chosen.has(photo.id);
                const number = String(index + 1).padStart(2, '0');
                const atQuota = quotaPhoto === photo.id && canSelect && !checked && photoIds.length >= selectionLimit;
                const description = [fieldError && `${id}-error`, atQuota && `${id}-quota`].filter(Boolean).join(' ');
                return (
                  <li className="gallery-photo" data-selected={checked} key={photo.id}>
                    <PreviewImage key={photo.url} photo={photo} number={number} onOpen={setViewId} />
                    {isNew(photo.id) && <span className="gallery-new">Mới</span>}
                    {canSelect ? (
                      <label className="gallery-choice">
                        <input
                          type="checkbox"
                          name="photoIds"
                          value={photo.id}
                          checked={checked}
                          aria-label={`Chọn ảnh ${number}`}
                          aria-invalid={fieldError ? true : undefined}
                          aria-describedby={description || undefined}
                          onChange={(event) => toggle(photo.id, event.target.checked)}
                        />
                        Ảnh {number}
                        {isNew(photo.id) && <span className="visually-hidden">, ảnh mới</span>}
                      </label>
                    ) : (
                      <p className="gallery-caption">
                        Ảnh {number}
                        {checked && ' · Đã lưu'}
                      </p>
                    )}
                    {atQuota && (
                      <p className="gallery-caption g7-error" id={`${id}-quota`} role="status">
                        {quotaMessage}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </fieldset>
        )}
        {photos.length === 0 && fieldError && (
          <p className="g7-error" role="alert">
            {fieldError}
          </p>
        )}
        {canSelect || draft !== null ? (
          <div className="g7-actions gallery-form-actions">
            {canSelect && (
              <p className="gallery-bar-count" aria-hidden="true">
                <strong>
                  {photoIds.length}/{selectionLimit}
                </strong>{' '}
                đã chọn
              </p>
            )}
            {canSelect && (
              <>
                <button className="g7-button" type="submit" disabled={pending || draft === null}>
                  {error ? 'Thử lưu lại' : 'Lưu lựa chọn'}
                </button>
                {photoIds.length > 0 && (
                  <button
                    className="g7-button g7-button--secondary"
                    type="button"
                    disabled={pending}
                    onClick={() => change([])}
                  >
                    Bỏ chọn tất cả
                  </button>
                )}
              </>
            )}
            {draft !== null && (
              <button
                className="g7-button g7-button--secondary"
                type="button"
                disabled={pending}
                onClick={() => change(selectedPhotoIds)}
              >
                Khôi phục lựa chọn đã lưu
              </button>
            )}
          </div>
        ) : null}
        <p className="gallery-feedback" role="status">
          {feedback}
        </p>
      </form>
      <PhotoViewer
        photos={viewerPhotos}
        index={viewerPhotos.findIndex((photo) => photo.id === viewId)}
        onChange={(index) => setViewId(viewerPhotos[index].id)}
        onClose={() => setViewId(null)}
      />
    </section>
  );
}
