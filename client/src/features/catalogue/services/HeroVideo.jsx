import { useEffect, useRef, useState } from 'react';
import useReducedMotion from './useReducedMotion.js';
export default function HeroVideo({ media, dialogOpen }) {
  const video = useRef(null),
    pausedByUser = useRef(false),
    update = useRef(() => {}),
    reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false),
    [failed, setFailed] = useState(false),
    [blocked, setBlocked] = useState(false),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const node = video.current;
    let visible = false,
      live = true,
      rejected = false;
    setFailed(false);
    setBlocked(false);
    const playState = () => setPlaying(!node.paused);
    function sync() {
      if (!live) return;
      if (
        reduced ||
        rejected ||
        pausedByUser.current ||
        !visible ||
        document.hidden ||
        dialogOpen ||
        document.querySelector('dialog[open]')
      ) {
        node.pause();
        if ((reduced || rejected) && node.hasAttribute('src')) {
          node.removeAttribute('src');
          node.load();
        }
        return;
      }
      if (!node.hasAttribute('src')) node.src = media.src;
      const started = node.play();
      started
        ?.then(() => {
          if (!live) return;
          setBlocked(false);
          if (!visible || document.hidden || dialogOpen || pausedByUser.current) node.pause();
        })
        .catch(() => {
          if (live) setBlocked(true);
        });
    }
    const error = () => {
      rejected = true;
      setFailed(true);
      sync();
    };
    update.current = sync;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.1;
        sync();
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    node.addEventListener('play', playState);
    node.addEventListener('pause', playState);
    node.addEventListener('error', error);
    document.addEventListener('visibilitychange', sync);
    const dialogs = new MutationObserver(sync);
    dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    return () => {
      live = false;
      observer.disconnect();
      dialogs.disconnect();
      document.removeEventListener('visibilitychange', sync);
      node.removeEventListener('play', playState);
      node.removeEventListener('pause', playState);
      node.removeEventListener('error', error);
      node.pause();
      update.current = () => {};
    };
  }, [media.src, reduced, dialogOpen, attempt]);
  return (
    <>
      <video
        ref={video}
        key={attempt}
        className="services-hero-video"
        id="services-hero-video"
        aria-hidden="true"
        width={media.width}
        height={media.height}
        muted
        loop
        playsInline
        preload="none"
        poster={media.posterSrc}
      />
      <div className="services-hero-video-toggle services-video-controls">
        {!reduced && !failed && (
          <button
            className="button button--secondary"
            type="button"
            aria-controls="services-hero-video"
            onClick={() => {
              pausedByUser.current = !video.current.paused;
              update.current();
            }}
          >
            {playing ? 'Tạm dừng video nền' : 'Phát video nền'}
          </button>
        )}
        {reduced && <p className="fine-print">Ảnh tĩnh theo lựa chọn giảm chuyển động.</p>}
        {blocked && !failed && <p role="status">Video chưa tự phát. Bạn có thể chọn Phát video nền.</p>}
        {failed && (
          <div role="alert">
            <p>Chưa phát được video nền. Đang dùng ảnh tĩnh.</p>
            <button
              className="button button--secondary"
              type="button"
              onClick={() => {
                pausedByUser.current = false;
                setAttempt((x) => x + 1);
              }}
            >
              Thử lại video
            </button>
          </div>
        )}
      </div>
    </>
  );
}
