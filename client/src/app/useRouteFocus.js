import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Data/auth transitions update the document title, never the user's focus.
export default function useRouteFocus() {
  const location = useLocation(), previous = useRef(null);
  useEffect(() => {
    const updateTitle = () => { const h1 = document.querySelector('h1'); if (h1) document.title = `${h1.textContent} — GradStudio`; };
    updateTitle(); const observer = new MutationObserver(updateTitle);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const before = previous.current;
    previous.current = location;
    let frame, observer;
    if (location.state?.preserveAlbumScroll) return;
    const routeChanged = before && before.pathname !== location.pathname;
    if (!location.hash && !routeChanged) return;
    let finished = false;
    const move = () => {
      if (finished) return;
      if (document.activeElement?.matches('input,textarea,select')) { finished = true; observer?.disconnect(); return; }
      let target;
      if (location.hash) {
        try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
      } else target = document.querySelector('main h1') || document.querySelector('main');
      if (!target || target.closest('[hidden],[inert]')) return;
      if (!target.hasAttribute('tabindex') && !target.matches('a,button,input,select,textarea')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      if (location.hash) target.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
      finished = true; observer?.disconnect();
    };
    frame = requestAnimationFrame(move);
    observer = new MutationObserver(move); observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    return () => { finished = true; cancelAnimationFrame(frame); observer.disconnect(); };
  }, [location.key, location.pathname, location.search, location.hash, location.state]);
}
