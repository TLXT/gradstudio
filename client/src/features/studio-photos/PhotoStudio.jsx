import { useLayoutEffect, useRef, useState } from 'react';
import { bookingIdKey } from '../customer-bookings/personal.js';
import { CameraArtwork } from './CameraArtwork.jsx';
import { studioFrames } from './frames.js';
import { useOwnFrames } from './useOwnFrames.js';
import { mountStudio } from './mountStudio.js';

const clips = [1, 2, 3];
const cardSlots = Array.from({ length: 9 }, (_, index) => index + 1);

export function PhotoStudio({ userId, sourceId, resource }) {
  const own = useOwnFrames(resource.data);
  const [expanded, setExpanded] = useState(false);
  const [full, setFull] = useState(false);
  const dialog = useRef(null);
  const opener = useRef(null);
  useLayoutEffect(() => {
    if (full) {
      dialog.current.showModal();
      dialog.current.querySelector('button').focus();
    }
  }, [full]);
  const loading = sourceId && (resource.status === 'loading' || (resource.data?.photos.length && !own));
  const failed = sourceId && (resource.status === 'error' || own?.length === 0);
  const frames = own?.length ? own : studioFrames;
  const storageKey =
    bookingIdKey(userId, own?.length ? sourceId : 'illustrations') +
    ':studio:' +
    frames.map((frame) => encodeURIComponent(frame.id ?? frame.title)).join(',');
  const content = (
    <>
      <div className="appointments-studio-heading">
        <strong>Góc studio</strong>
        <button
          className="appointments-text-link"
          ref={full ? null : opener}
          type="button"
          onClick={() => {
            if (full) dialog.current.close();
            else setFull(true);
          }}
        >
          {full ? 'Thu nhỏ' : 'Toàn màn hình'}
        </button>
      </div>
      {loading ? (
        <p role="status">Đang rửa ảnh xem trước…</p>
      ) : (
        <>
          <div className="ap-source">
            {own?.length
              ? (own.every((frame) => frame.demo) ? 'Ảnh minh họa trong thư viện · ' : 'Ảnh từ buổi chụp · ') + sourceId
              : 'Ảnh minh họa · GradStudio'}
            {failed && (
              <span role="alert">
                {' '}
                · Không tải được ảnh của bạn.{' '}
                <button type="button" className="appointments-text-link" onClick={resource.retry}>
                  Thử lại
                </button>
              </span>
            )}
          </div>
          <Studio key={storageKey} frames={frames} storageKey={storageKey} />
        </>
      )}
    </>
  );
  return (
    <div className="appointments-studio-column" id="goc-studio" data-expanded={expanded}>
      <button
        className="ap-expand appointments-button appointments-button-secondary"
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? 'Thu gọn Góc studio' : 'Khám phá Góc studio'}
      </button>
      <div className="ap-studio-inline">{!full && content}</div>
      <dialog
        className="ap-full"
        aria-label="Góc studio toàn màn hình"
        ref={dialog}
        onCancel={(event) => {
          if (dialog.current.querySelector('[data-ap-placement="dragging"]')) event.preventDefault();
        }}
        onClose={() => {
          setFull(false);
          requestAnimationFrame(() => opener.current?.focus());
        }}
      >
        {full && content}
      </dialog>
    </div>
  );
}

function Studio({ frames, storageKey }) {
  const root = useRef(null);
  useLayoutEffect(() => mountStudio(root.current, frames, storageKey), [frames, storageKey]);

  return (
    <div className="appointments-studio" id="ap-studio" ref={root} role="group" aria-label="Góc studio ảnh lưu niệm">
      <div className="appointments-studio-stage" id="ap-studio-stage">
        <svg className="appointments-studio-rope" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M16 16 Q500 112 984 16" />
          <circle cx="16" cy="16" r="5" />
          <circle cx="984" cy="16" r="5" />
        </svg>
        <div className="appointments-studio-table" aria-hidden="true" />
        <button
          className="appointments-studio-film appointments-studio-prop"
          id="ap-studio-reset"
          type="button"
          aria-label="Sắp lại góc studio"
        >
          <svg viewBox="22 0 96 80" aria-hidden="true">
            <path d="M35 14h43v49H35Z" />
            <ellipse cx="56.5" cy="14" rx="21.5" ry="8" />
            <ellipse cx="56.5" cy="63" rx="21.5" ry="8" />
            <path d="M78 24h32v33H78M88 29v6m12-6v6m-12 11v6m12-6v6M42 24v27" />
            <path d="M50 8h13v12H50Z" />
          </svg>
        </button>
        {clips.map((number) => (
          <span key={number} className={`appointments-studio-clip appointments-studio-clip-${number}`}>
            <button id={`ap-studio-clip-${number}`} type="button" disabled aria-label={`Kẹp ${number}`}>
              <span aria-hidden="true" />
            </button>
          </span>
        ))}
        {cardSlots.map((number) => (
          <figure
            key={number}
            className="appointments-studio-card"
            id={`ap-studio-card-${number}`}
            data-ap-card={number}
            hidden
          >
            <div className="appointments-studio-swing">
              <button
                className="appointments-studio-photo appointments-studio-object"
                id={`ap-studio-object-${number}`}
                type="button"
                aria-describedby="ap-studio-keyboard"
              >
                <span className="appointments-photo-flipper" id={`ap-photo-flipper-${number}`}>
                  <span className="appointments-photo-front" id={`ap-photo-front-${number}`}>
                    <span className="appointments-photo-caption">GradStudio</span>
                  </span>
                  <span className="appointments-photo-back" id={`ap-photo-back-${number}`} aria-hidden="true">
                    GradStudio — góc lưu niệm
                  </span>
                </span>
              </button>
            </div>
          </figure>
        ))}
        <button
          className="appointments-studio-camera appointments-studio-prop"
          id="ap-studio-camera"
          type="button"
          aria-label={frames.some((frame) => frame.own) ? 'In ảnh preview của bạn' : 'Tạo ảnh lưu niệm minh họa'}
          aria-controls="ap-studio-basket"
          aria-describedby="ap-studio-keyboard"
        >
          <CameraArtwork />
          <span className="ap-flash" aria-hidden="true" />
        </button>
        <div className="ap-camera-tip" aria-hidden="true">
          Bấm vào máy ảnh
          <br /> để khám phá nhé
          <svg viewBox="0 0 84 48" fill="none">
            <path d="M3 8Q30 63 77 10M55 14L78 8L75 31" />
          </svg>
        </div>
        <div
          className="appointments-studio-basket"
          id="ap-studio-basket"
          role="group"
          aria-label="Khung chứa ảnh lưu niệm"
        >
          <p>
            <span>Ảnh lưu niệm</span>
            <span id="ap-studio-count">0/9 ảnh · Đã treo 0/3</span>
          </p>
        </div>
      </div>
      <p className="ap-how">Chạm kẹp để treo ảnh. Lật ảnh trong khay để viết lời nhắn.</p>
      <p role="status" id="ap-studio-full" hidden>
        Khay đã đầy. Hãy tháo một ảnh hoặc xóa một lời nhắn để in tiếp.
      </p>
      <label id="ap-photo-editor" hidden>
        <span /> · Chỉ lưu trên máy này
        <textarea rows={2} maxLength={160} />
      </label>
      <p role="alert" id="ap-studio-warning" hidden>
        Không thể lưu bố cục trên trình duyệt này.
      </p>
      <p className="appointments-sr-only" id="ap-studio-keyboard">
        Bấm máy ảnh để tạo ảnh. Kéo ảnh vào kẹp hoặc dùng phím 1, 2, 3 để treo. Phím mũi tên di chuyển ảnh, Shift đi xa
        hơn. Enter hoặc Space lật ảnh trong khay hoặc tháo ảnh đang treo. Escape hủy kéo.
      </p>
      <p className="appointments-sr-only" id="ap-studio-status" role="status" aria-atomic="true" />
    </div>
  );
}
