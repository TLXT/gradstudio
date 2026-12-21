import { memo, useLayoutEffect, useRef } from 'react';
import { CameraArtwork } from './CameraArtwork.jsx';
import { studioFrames } from './frames.js';
import { useOwnFrames } from './useOwnFrames.js';
import { mountStudio } from './mountStudio.js';

const clips = [1, 2, 3];
const cardSlots = Array.from({ length: 9 }, (_, index) => index + 1);

export const PhotoStudio = memo(function PhotoStudio({ request, bookings }) {
  const own = useOwnFrames(request, bookings);
  // The corner remounts once when the customer's own photos arrive.
  return <Studio key={own ? 'own' : 'demo'} frames={own ?? studioFrames} />;
});

function Studio({ frames }) {
  const root = useRef(null);
  useLayoutEffect(() => mountStudio(root.current, frames), [frames]);

  return (
    <div className="appointments-studio-column" id="goc-studio" tabIndex={-1}>
      <div className="appointments-studio" id="ap-studio" ref={root} role="group" aria-label="Góc studio ảnh lưu niệm">
        <p className="appointments-studio-heading">Góc studio <span>Chờ một mùa để nhớ.</span></p>
        <div className="appointments-studio-stage" id="ap-studio-stage">
          <svg className="appointments-studio-rope" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M16 16 Q500 112 984 16" /><circle cx="16" cy="16" r="5" /><circle cx="984" cy="16" r="5" />
          </svg>
          <svg className="appointments-studio-softbox" viewBox="0 0 100 180" aria-hidden="true">
            <path d="m20 8 51 8 14 52-39 32L8 66Z" /><path d="m20 8 26 92M8 66l63-50M46 100v62m0-18-27 29m27-29 29 29" /><path d="m85 68 11 7-5 22-15-2" />
          </svg>
          <div className="appointments-studio-table" aria-hidden="true"><span>GradStudio / atelier</span></div>
          <button className="appointments-studio-film appointments-studio-prop" id="ap-studio-reset" type="button" aria-label="Sắp lại góc studio">
            <svg viewBox="22 0 96 80" aria-hidden="true">
              <path d="M35 14h43v49H35Z" /><ellipse cx="56.5" cy="14" rx="21.5" ry="8" /><ellipse cx="56.5" cy="63" rx="21.5" ry="8" />
              <path d="M78 24h32v33H78M88 29v6m12-6v6m-12 11v6m12-6v6M42 24v27" /><path d="M50 8h13v12H50Z" />
            </svg>
          </button>
          {clips.map(number => (
            <span key={number} className={`appointments-studio-clip appointments-studio-clip-${number}`}>
              <button id={`ap-studio-clip-${number}`} type="button" disabled aria-label={`Kẹp ${number}`}>
                <span aria-hidden="true" />
              </button>
            </span>
          ))}
          {cardSlots.map(number => (
            <figure key={number} className="appointments-studio-card" id={`ap-studio-card-${number}`} data-ap-card={number} hidden>
              <div className="appointments-studio-swing">
                <button className="appointments-studio-photo appointments-studio-object" id={`ap-studio-object-${number}`} type="button" aria-describedby="ap-studio-keyboard">
                  <span className="appointments-photo-flipper" id={`ap-photo-flipper-${number}`}>
                    <span className="appointments-photo-front" id={`ap-photo-front-${number}`}>
                      <span className="appointments-photo-caption">GradStudio</span>
                    </span>
                    <span className="appointments-photo-back" id={`ap-photo-back-${number}`} aria-hidden="true">GradStudio — góc lưu niệm</span>
                  </span>
                </button>
              </div>
            </figure>
          ))}
          <button className="appointments-studio-camera appointments-studio-prop" id="ap-studio-camera" type="button"
            aria-label={frames.some(frame => frame.own) ? 'In ảnh preview của bạn' : 'Tạo ảnh lưu niệm minh họa'} aria-controls="ap-studio-basket" aria-describedby="ap-studio-keyboard">
            <CameraArtwork />
          </button>
          <div className="appointments-studio-basket" id="ap-studio-basket" role="group" aria-label="Khung chứa ảnh lưu niệm">
            <p><span>Ảnh lưu niệm</span><span id="ap-studio-count">0/9 ảnh · 0/3 treo</span></p>
          </div>
        </div>
        <p className="appointments-sr-only" id="ap-studio-keyboard">Bấm máy ảnh để tạo ảnh. Kéo ảnh vào kẹp hoặc dùng phím 1, 2, 3 để treo. Phím mũi tên di chuyển ảnh, Shift đi xa hơn. Enter hoặc Space lật ảnh trong khay hoặc tháo ảnh đang treo. Escape hủy kéo.</p>
        <p className="appointments-sr-only" id="ap-studio-status" role="status" aria-atomic="true" />
      </div>
    </div>
  );
}
