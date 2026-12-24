import { packageChatPath } from '../../customer-chat/paths.js';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../../components/DataState.jsx';
import AlbumPage from './AlbumPage.jsx';
import TurningLeaf from './TurningLeaf.jsx';
export default function AlbumBook({ album, photos, onOpen, onClose, reduced, focusOnOpen, volume }) {
  const [index, setIndex] = useState(0),
    [turn, setTurn] = useState(null),
    [opening, setOpening] = useState(!reduced && album.spreads[0]?.pages.length === 2);
  const spread = useRef(null),
    previous = useRef(null),
    next = useRef(null),
    close = useRef(null);
  useEffect(() => {
    if (focusOnOpen) close.current?.focus({ preventScroll: true });
  }, [focusOnOpen]);
  useEffect(() => {
    if (reduced) {
      setOpening(false);
      if (turn) {
        setIndex(turn.target);
        setTurn(null);
      }
    }
  }, [reduced, turn]);
  function complete(target = index) {
    const focused = document.activeElement;
    setIndex(target);
    setTurn(null);
    setOpening(false);
    requestAnimationFrame(() => {
      if (focused === next.current && target === album.spreads.length - 1)
        previous.current?.focus({ preventScroll: true });
      if (focused === previous.current && target === 0) next.current?.focus({ preventScroll: true });
    });
  }
  function move(direction) {
    const target = index + direction;
    if (opening || turn || target < 0 || target >= album.spreads.length) return;
    if (reduced || album.spreads[index].pages.length !== 2 || album.spreads[target].pages.length !== 2)
      complete(target);
    else setTurn({ target, direction });
  }
  const cover = photos.find((photo) => photo.id === album.coverPhotoId);
  const renderPage = (page, mirror = false) =>
    page ? (
      <AlbumPage page={page} photos={photos} onOpen={onOpen} mirror={mirror} volume={volume} />
    ) : (
      <EmptyState>Chưa có nội dung trang.</EmptyState>
    );
  const active = album.spreads[index],
    coming = turn && album.spreads[turn.target];
  return (
    <section
      className={`services-gallery-collection services-volume-${volume}`}
      id={album.id}
      tabIndex={-1}
      aria-labelledby={`${album.id}-title`}
    >
      <div className="services-gallery-collection-heading">
        <h3 id={`${album.id}-title`}>Bộ ảnh {album.title}</h3>
        <button ref={close} className="button button--secondary" type="button" onClick={onClose}>
          Đóng album
        </button>
      </div>
      {!album.spreads.length ? (
        <EmptyState>Chưa có trang trong album này.</EmptyState>
      ) : (
        <>
          <div className="services-gallery-book">
            {album.spreads.map((item, position) => (
              <div
                key={item.id}
                ref={position === index ? spread : undefined}
                className={`services-gallery-spread${opening && position === index ? ' services-gallery-spread--opening' : ''}`}
                hidden={position !== index}
                inert={position !== index}
                aria-hidden={position !== index ? true : undefined}
              >
                {!item.pages.length ? (
                  <EmptyState>Chưa có nội dung lượt trang.</EmptyState>
                ) : (
                  item.pages.map((page) => (
                    <AlbumPage key={page.id} page={page} photos={photos} onOpen={onOpen} volume={volume} />
                  ))
                )}
                {position === index && (opening || turn) && item.pages.length === 2 && (
                  <TurningLeaf
                    spread={spread}
                    direction={opening ? 1 : turn.direction}
                    opening={opening}
                    front={
                      opening ? (
                        <div className="services-gallery-page services-gallery-opening-cover">
                          {cover && <img src={cover.src} alt="" width={cover.width} height={cover.height} />}
                          <p className="services-gallery-cover-title">{album.title}</p>
                        </div>
                      ) : (
                        renderPage(active.pages[turn.direction > 0 ? 1 : 0], true)
                      )
                    }
                    back={renderPage(opening ? active.pages[0] : coming.pages[turn.direction > 0 ? 0 : 1], true)}
                    revealed={opening ? null : renderPage(coming.pages[turn.direction > 0 ? 1 : 0], true)}
                    onFinished={() => complete(turn ? turn.target : index)}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="services-actions services-gallery-controls" aria-label="Lật trang album">
            <button
              ref={previous}
              className="button button--secondary"
              type="button"
              disabled={index === 0}
              aria-disabled={!!turn || opening || undefined}
              onClick={() => move(-1)}
            >
              ← Trang trước
            </button>
            <p role="status">
              Trang {index * 2 + 1}–{index * 2 + 2} / {album.spreads.length * 2}
            </p>
            <button
              ref={next}
              className="button button--secondary"
              type="button"
              disabled={index === album.spreads.length - 1}
              aria-disabled={!!turn || opening || undefined}
              onClick={() => move(1)}
            >
              Trang sau →
            </button>
          </div>
        </>
      )}
      <Link className="services-text-link" to={packageChatPath(album.packageId)}>
        Tư vấn gói này
      </Link>
    </section>
  );
}
