import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { EmptyState } from '../../../components/DataState.jsx';
import useReducedMotion from './useReducedMotion.js';
import AlbumBook from './AlbumBook.jsx';
export default function AlbumShelf({ albums, photos, onOpen }) {
  const [selected, setSelected] = useState(null),
    reduced = useReducedMotion(),
    location = useLocation(),
    navigate = useNavigate();
  const generation = useRef(0),
    motion = useRef(null),
    pending = useRef(null),
    covers = useRef(new Map()),
    focusOnOpen = useRef(false);
  useEffect(
    () => () => {
      generation.current++;
      motion.current?.cancel();
    },
    [],
  );
  useEffect(() => {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const match = albums.find((album) => album.id === id);
    generation.current++;
    motion.current?.cancel();
    pending.current = null;
    setSelected(match ? match.id : null);
  }, [location.hash, albums]);
  function finish(id) {
    pending.current = null;
    focusOnOpen.current = document.activeElement === covers.current.get(id);
    setSelected(id);
    navigate({ pathname: '/', search: location.search, hash: `#${id}` }, { state: { preserveAlbumScroll: true } });
  }
  const skipAnimation = useEffectEvent(() => {
    if (!pending.current) return;
    generation.current++;
    motion.current?.cancel();
    finish(pending.current);
  });
  useEffect(() => {
    if (reduced) skipAnimation();
  }, [reduced]);
  async function pick(event, album) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const current = ++generation.current;
    motion.current?.cancel();
    pending.current = album.id;
    if (!reduced && event.currentTarget.animate) {
      const animation = event.currentTarget.animate(
        [
          { transform: 'translateY(0) rotate(0deg) scale(1)' },
          { transform: 'translateY(-12px) rotate(-2deg) scale(1.025)', offset: 0.7 },
          { transform: 'translateY(-7px) rotate(-1deg) scale(1.012)' },
        ],
        { duration: 180, easing: 'ease-out' },
      );
      motion.current = animation;
      try {
        await animation.finished;
      } catch {
        return;
      }
    }
    if (current === generation.current) finish(album.id);
  }
  function close() {
    const id = selected;
    generation.current++;
    motion.current?.cancel();
    setSelected(null);
    navigate(
      { pathname: '/', search: location.search, hash: '#gallery' },
      { replace: true, state: { preserveAlbumScroll: true } },
    );
    requestAnimationFrame(() => covers.current.get(id)?.focus({ preventScroll: true }));
  }
  if (!albums.length) return <EmptyState>Chưa có album ảnh tham khảo.</EmptyState>;
  const book = albums.find((album) => album.id === selected);
  return (
    <>
      <nav className="services-gallery-shelf" aria-label="Chọn album ảnh">
        {albums.map((album, index) => {
          const photo = photos.find((item) => item.id === album.coverPhotoId);
          return (
            <a
              ref={(node) => {
                if (node) covers.current.set(album.id, node);
                else covers.current.delete(album.id);
              }}
              key={album.id}
              className="services-gallery-cover"
              href={`#${album.id}`}
              hidden={selected === album.id}
              aria-controls={selected === album.id ? album.id : undefined}
              onClick={(event) => pick(event, album)}
            >
              {photo ? (
                <img src={photo.src} alt="" width={photo.width} height={photo.height} loading="lazy" />
              ) : (
                <span>Chưa có ảnh bìa.</span>
              )}
              <span className="services-gallery-cover-copy">
                <span className="services-gallery-volume">Album {String(index + 1).padStart(2, '0')}</span>
                <span className="services-gallery-cover-title">{album.title}</span>
                <span className="services-gallery-cover-action">Mở album</span>
              </span>
            </a>
          );
        })}
      </nav>
      {book && (
        <AlbumBook
          key={book.id}
          album={book}
          photos={photos}
          onOpen={onOpen}
          onClose={close}
          reduced={reduced}
          focusOnOpen={focusOnOpen.current}
          volume={albums.indexOf(book)}
        />
      )}
    </>
  );
}
