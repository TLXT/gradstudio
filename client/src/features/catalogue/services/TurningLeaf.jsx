import { useLayoutEffect, useRef } from 'react';
// React owns both leaf faces. WAAPI only animates their measured presentation.
export default function TurningLeaf({ spread, direction, opening, front, back, revealed, onFinished }) {
  const leaf = useRef(null), reveal = useRef(null), backFace = useRef(null), finish = useRef(onFinished); finish.current = onFinished;
  useLayoutEffect(() => {
    const host = spread.current || leaf.current?.closest('.services-gallery-spread');
    if (!host) return;
    const pages = [...host.children].filter(node => node.hasAttribute('data-page')), from = direction > 0 ? 1 : 0;
    if (pages.length !== 2) { finish.current(); return; }
    const [first, second] = pages, outgoing = pages[from], stacked = first.offsetLeft === second.offsetLeft;
    const gap = stacked ? second.offsetTop - first.offsetTop - first.offsetHeight : second.offsetLeft - first.offsetLeft - first.offsetWidth;
    const hinge = from === 0 ? `calc(100% + ${gap / 2}px)` : `${-gap / 2}px`, axis = stacked ? 'rotateX' : 'rotateY', angle = (from === 0 ? 1 : -1) * (stacked ? -180 : 180);
    const bounds = { left: `${outgoing.offsetLeft}px`, top: `${outgoing.offsetTop}px`, width: `${outgoing.offsetWidth}px`, height: `${outgoing.offsetHeight}px` };
    Object.assign(leaf.current.style, bounds, { transformOrigin: stacked ? `center ${hinge}` : `${hinge} center` });
    leaf.current.dataset.axis = axis; leaf.current.dataset.angle = String(angle); backFace.current.style.transform = `${axis}(180deg)`;
    if (reveal.current) Object.assign(reveal.current.style, bounds);
    let live = true;
    const motion = leaf.current.animate([{ transform: `${axis}(0deg)` }, { transform: `${axis}(${angle}deg)` }], { duration: 540, easing: 'ease-in-out' });
    motion.finished.then(() => { if (live) finish.current(); }).catch(() => {});
    const resize = () => { if (live) { live = false; motion.cancel(); finish.current(); } };
    window.addEventListener('resize', resize);
    return () => { live = false; motion.cancel(); window.removeEventListener('resize', resize); };
  }, [spread, direction, opening]);
  return <div className="services-gallery-turn-layer" aria-hidden="true" inert>
    {revealed && <div ref={reveal} className="services-gallery-turn-reveal">{revealed}</div>}
    <div ref={leaf} className="services-gallery-turn-leaf"><div className="services-gallery-leaf-front">{front}</div><div ref={backFace} className="services-gallery-leaf-back">{back}</div></div>
  </div>;
}
