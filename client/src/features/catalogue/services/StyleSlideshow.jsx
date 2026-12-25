import { packageChatPath } from '../../customer-chat/paths.js';
import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EmptyState } from '../../../components/DataState.jsx';
import Photo from './Photo.jsx';
import { Icon } from './Symbols.jsx';
export default function StyleSlideshow({ slides, photos, onOpen }) {
  const [index, setIndex] = useState(0),
    [flipped, setFlipped] = useState(false),
    flip = useRef(null),
    back = useRef(null),
    location = useLocation();
  if (!slides.length) return <EmptyState>Chưa có chủ đề ảnh tham khảo.</EmptyState>;
  const current = Math.min(index, slides.length - 1),
    slide = slides[current],
    photo = (id) => photos.find((item) => item.id === id);
  function select(next) {
    setIndex((next + slides.length) % slides.length);
    setFlipped(false);
  }
  function unflip() {
    setFlipped(false);
    requestAnimationFrame(() => flip.current?.focus({ preventScroll: true }));
  }
  return (
    <section className="services-album" aria-label="Album ảnh tham khảo phong cách" data-services-ready="">
      <div className="services-album-stage">
        <span className="services-album-label">Những ngày đáng nhớ / GradStudio</span>
        <div className="services-polaroid-main-wrap">
          <Photo
            key={slide.mainPhotoId}
            photo={photo(slide.mainPhotoId)}
            onOpen={onOpen}
            className="services-polaroid services-polaroid-main"
            eager
          />
          <span className="services-tape" aria-hidden="true" />
        </div>
        <div
          className="services-polaroid-small"
          data-flipped={flipped ? '' : undefined}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && flipped) {
              event.preventDefault();
              unflip();
            }
          }}
        >
          <div hidden={flipped}>
            <Photo
              key={slide.companionPhotoId}
              photo={photo(slide.companionPhotoId)}
              onOpen={onOpen}
              className="services-polaroid"
              eager
            />
            <button
              ref={flip}
              className="services-flip-trigger"
              type="button"
              aria-label="Lật ảnh để xem ghi chú phong cách"
              aria-controls="album-photo-note"
              onClick={() => {
                setFlipped(true);
                requestAnimationFrame(() => back.current?.focus({ preventScroll: true }));
              }}
            >
              <span aria-hidden="true">↻</span>
            </button>
          </div>
          <div className="services-polaroid services-photo-note" id="album-photo-note" hidden={!flipped}>
            <div className="services-photo-note-header">
              <button
                ref={back}
                className="services-flip-return"
                type="button"
                aria-label="Về mặt ảnh"
                onClick={unflip}
              >
                <span aria-hidden="true">↶</span>
              </button>
              <p className="services-photo-note-label">Ghi chú phong cách</p>
            </div>
            <h3>{slide.note.title}</h3>
            <p>{slide.note.body}</p>
            <Link className="services-photo-consult" to={packageChatPath(slide.packageId)}>
              Tư vấn phong cách này
            </Link>
          </div>
        </div>
        <span className="services-stamp" aria-hidden="true">
          GRADSTUDIO
          <span>
            Giữ lại
            <br />
            thanh xuân
          </span>
          PHOTO JOURNAL
        </span>
        <p className="services-album-note">Ảnh tham khảo phong cách</p>
      </div>
      <div className="services-album-player">
        <div
          className="services-album-controls"
          role="group"
          aria-label="Chọn ảnh trong album"
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault();
              select(current + (event.key === 'ArrowLeft' ? -1 : 1));
            }
          }}
        >
          <button
            className="services-album-arrow services-album-arrow-prev"
            type="button"
            aria-label="Ảnh trước"
            disabled={slides.length < 2}
            onClick={() => select(current - 1)}
          >
            <Icon />
          </button>
          <div className="services-album-thumbnails">
            {slides.map((item, position) => {
              const thumbnail = photo(item.mainPhotoId);
              return (
                <button
                  className="services-album-thumbnail"
                  key={item.id}
                  type="button"
                  aria-label={`Ảnh ${position + 1}: ${item.title}`}
                  aria-pressed={position === current}
                  onClick={() => select(position)}
                >
                  {thumbnail ? (
                    <img src={thumbnail.src} alt="" width={thumbnail.width} height={thumbnail.height} />
                  ) : (
                    <span>{position + 1}</span>
                  )}
                </button>
              );
            })}
          </div>
          <button
            className="services-album-arrow"
            type="button"
            aria-label="Ảnh tiếp theo"
            disabled={slides.length < 2}
            onClick={() => select(current + 1)}
          >
            <Icon />
          </button>
        </div>
        <div className="services-album-footer">
          <p className="services-album-status" role="status">
            {slide.title}
          </p>
          <Link
            className="services-text-link"
            to={{ pathname: '/', search: location.search, hash: `#${slide.albumId}` }}
          >
            Xem bộ ảnh <Icon />
          </Link>
        </div>
      </div>
    </section>
  );
}
