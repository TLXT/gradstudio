import { useLayoutEffect, useRef } from 'react';
import { formatDay } from './g7-data.js';

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const dayNumber = new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', day: 'numeric' });
const dayLabel = new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
const studioDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' });

// The window shows 7 days with the chosen day fixed in the middle frame.
// BUFFER extra days on each side let the strip be dragged a full week either way.
const VISIBLE = 7, CENTER = 3, BUFFER = 7;

export function moveDay(date, count) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + count);
  return next;
}

export function dateKey(value) {
  const date = new Date(value);
  const parts = studioDate.formatToParts(date);
  const get = type => parts.find(part => part.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function DateFilm({ date, bookings, onDate }) {
  const selected = new Date(date);
  const weekday = (selected.getUTCDay() + 6) % 7;
  const days = Array.from({ length: VISIBLE + 2 * BUFFER }, (_, i) => moveDay(selected, i - CENTER - BUFFER));
  const bookingDays = new Set(bookings.map(booking => dateKey(booking.schedule.shoot.startsAt)));
  const drag = useRef(null);
  const skipClick = useRef(false);
  const viewport = useRef(null);
  const film = useRef({ travel: 0, pending: null, wheel: 0 });
  const keyOf = day => day.toISOString().slice(0, 10);

  const cellWidth = () => (viewport.current?.querySelector('.appointments-film-window')?.clientWidth ?? 0) / VISIBLE;
  const setOffset = (offset, travel = film.current.travel) => {
    viewport.current?.style.setProperty('--ap-film-drag', `${offset}px`);
    viewport.current?.style.setProperty('--ap-film-travel', `${travel + offset}px`);
  };

  // After the chosen day changes the strip is rebuilt around it. Start it where the
  // old strip was on screen, then let it glide (CSS transition) into the frame.
  useLayoutEffect(() => {
    const element = viewport.current, pending = film.current.pending;
    film.current.pending = null;
    if (!element || pending === null) return;
    element.dataset.apDragging = 'true';
    setOffset(pending.offset, pending.travel);
    element.getBoundingClientRect();
    delete element.dataset.apDragging;
    film.current.travel = pending.travel;
    setOffset(0);
  }, [date]);

  // Move the chosen day by `steps`. `offset` is how far the strip is already dragged.
  function shift(steps, offset = 0, focus = false) {
    const width = cellWidth();
    if (steps === 0) { setOffset(0); return; }
    film.current.pending = { offset: offset + steps * width, travel: film.current.travel - steps * width };
    onDate(keyOf(moveDay(selected, steps)));
    if (focus) requestAnimationFrame(() => viewport.current?.querySelector('[aria-pressed="true"]')?.focus());
  }

  function pointerDown(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    skipClick.current = false;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, width: cellWidth(), active: false,
      crossed: 0, touch: event.pointerType === 'touch', samples: [{ t: performance.now(), x: event.clientX }] };
  }

  function offsetFor(start, clientX) {
    // 1:1 with the finger, then a rubber band near the end of the loaded days.
    const distance = clientX - start.x, limit = (BUFFER - 1) * start.width;
    if (Math.abs(distance) <= limit) return distance;
    const extra = (Math.abs(distance) - limit) * 0.35;
    return Math.sign(distance) * Math.min(limit + extra, BUFFER * start.width);
  }

  function pointerMove(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const distance = event.clientX - start.x;
    if (!start.active) {
      if (Math.abs(distance) < 6 || Math.abs(distance) <= Math.abs(event.clientY - start.y)) return;
      start.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      viewport.current.dataset.apDragging = 'true';
    }
    const offset = offsetFor(start, event.clientX);
    start.samples.push({ t: performance.now(), x: event.clientX });
    while (start.samples.length > 2 && performance.now() - start.samples[0].t > 100) start.samples.shift();
    const crossed = Math.round(offset / start.width);
    if (crossed !== start.crossed) {
      start.crossed = crossed;
      if (start.touch) navigator.vibrate?.(4);
    }
    setOffset(offset);
  }

  function endPointer(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    const element = event.currentTarget;
    if (element.hasPointerCapture(start.id)) element.releasePointerCapture(start.id);
    delete viewport.current.dataset.apDragging;
    if (!start.active) { setOffset(0); return; }
    skipClick.current = true;
    const offset = offsetFor(start, event.clientX);
    if (event.type !== 'pointerup') { setOffset(0); return; }
    // Fling: velocity over the last 80 ms carries the strip on before it snaps.
    const now = performance.now();
    const recent = start.samples.filter(sample => now - sample.t <= 80);
    const first = recent[0] ?? start.samples.at(-1), last = start.samples.at(-1);
    const velocity = last.t > first.t ? (last.x - first.x) / ((last.t - first.t) / 1000) : 0;
    // A flick adds at most three days, so a quick drag still lands near the finger.
    const carry = Math.max(-3 * start.width, Math.min(3 * start.width, velocity * 0.18));
    const projected = offset + (reducedMotion() ? 0 : carry);
    const steps = Math.max(-BUFFER, Math.min(BUFFER, -Math.round(projected / start.width)));
    shift(steps, offset, viewport.current.contains(document.activeElement));
  }

  function onWheel(event) {
    // Trackpads and tilt wheels scroll sideways; every 60 px is one day.
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    film.current.wheel += event.deltaX;
    const steps = Math.trunc(film.current.wheel / 60);
    if (!steps) return;
    film.current.wheel -= steps * 60;
    shift(Math.max(-1, Math.min(1, steps)));
  }

  function onKey(event) {
    const steps = { ArrowLeft: -1, ArrowRight: 1, Home: -weekday, End: 6 - weekday };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    shift(steps[event.key], 0, true);
  }

  return (
    <div className="appointments-dates">
      <div className="appointments-film-header">
        <p><strong>Cuộn phim tháng {selected.getUTCMonth() + 1}</strong><span role="status">Ngày {formatDay(date)}</span></p>
        <div className="appointments-film-controls">
          <button type="button" aria-label="Lùi một ngày" onClick={() => shift(-1)}>←</button>
          <button type="button" aria-label="Tiến một ngày" onClick={() => shift(1)}>→</button>
        </div>
      </div>
      <div ref={viewport} className="appointments-film-viewport">
        <div className="appointments-film-window">
          <div className="appointments-week appointments-film-track" role="group" aria-label="Ngày chụp"
            onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={endPointer}
            onPointerCancel={endPointer} onLostPointerCapture={endPointer} onWheel={onWheel}
            onClickCapture={event => {
              if (!skipClick.current || event.detail === 0) return;
              skipClick.current = false;
              event.stopPropagation();
            }}>
            {days.map((day, position) => {
              const key = keyOf(day);
              const hasBooking = bookingDays.has(key);
              const steps = position - CENTER - BUFFER;
              const shown = Math.abs(steps) <= CENTER;
              return (
                <button type="button" key={key} aria-pressed={key === date} tabIndex={shown ? 0 : -1}
                  aria-hidden={shown ? undefined : 'true'}
                  aria-label={`${dayLabel.format(day)}${hasBooking ? ', có lịch chụp' : ''}`}
                  onKeyDown={onKey} onClick={() => shift(steps)}>
                  <span>{weekdays[(day.getUTCDay() + 6) % 7]}</span><span>{dayNumber.format(day)}</span>
                  {hasBooking && <span className="appointments-day-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
