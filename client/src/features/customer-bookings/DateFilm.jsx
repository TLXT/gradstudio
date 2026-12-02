import { useRef } from 'react';
import { formatDay } from './g7-data.js';

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const dayNumber = new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', day: 'numeric' });
const dayLabel = new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
const studioDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' });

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

export function DateFilm({ date, bookings, onDate }) {
  const selected = new Date(date);
  const index = (selected.getUTCDay() + 6) % 7;
  const week = weekdays.map((_, day) => moveDay(selected, day - index));
  const bookingDays = new Set(bookings.map(booking => dateKey(booking.schedule.shoot.startsAt)));
  const drag = useRef(null);
  const skipClick = useRef(false);
  const track = useRef(null);
  const keyOf = day => day.toISOString().slice(0, 10);

  function choose(day, focus = false) {
    onDate(keyOf(day));
    if (focus) requestAnimationFrame(() => track.current?.querySelector('[aria-pressed="true"]')?.focus());
  }

  function pointerDown(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    skipClick.current = false;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, width: event.currentTarget.clientWidth / 7, active: false };
  }

  function pointerMove(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const distance = event.clientX - start.x;
    if (!start.active) {
      if (Math.abs(distance) < 6 || Math.abs(distance) <= Math.abs(event.clientY - start.y)) return;
      start.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.apDragging = 'true';
    }
    const offset = Math.max(-index * start.width, Math.min((6 - index) * start.width, distance));
    event.currentTarget.style.setProperty('--ap-film-drag', `${offset}px`);
  }

  function endPointer(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    const element = event.currentTarget;
    if (element.hasPointerCapture(start.id)) element.releasePointerCapture(start.id);
    delete element.dataset.apDragging;
    element.style.removeProperty('--ap-film-drag');
    if (!start.active) return;
    skipClick.current = true;
    if (event.type === 'pointerup') {
      const shift = Math.round((event.clientX - start.x) / start.width);
      const next = Math.max(0, Math.min(6, index + shift));
      choose(week[next], element.contains(document.activeElement));
    }
  }

  function onKey(event, day) {
    const steps = { ArrowLeft: -1, ArrowRight: 1, Home: -day, End: 6 - day };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    choose(moveDay(week[day], steps[event.key]), true);
  }

  return (
    <div className="appointments-dates">
      <div className="appointments-film-header">
        <p><strong>Cuộn phim tháng {selected.getUTCMonth() + 1}</strong><span role="status">Ngày {formatDay(date)}</span></p>
        <div className="appointments-film-controls">
          <button type="button" aria-label="Lùi một ngày" onClick={() => choose(moveDay(selected, -1))}>←</button>
          <button type="button" aria-label="Tiến một ngày" onClick={() => choose(moveDay(selected, 1))}>→</button>
        </div>
      </div>
      <div className="appointments-film-viewport">
        <div ref={track} className="appointments-week appointments-film-track" role="group" aria-label="Ngày chụp"
          style={{ '--ap-film-index': index }}
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={endPointer}
          onPointerCancel={endPointer} onLostPointerCapture={endPointer}
          onPointerLeave={event => { if (!drag.current?.active) endPointer(event); }}
          onClickCapture={event => {
            if (!skipClick.current || event.detail === 0) return;
            skipClick.current = false;
            event.stopPropagation();
          }}>
          {week.map((day, position) => {
            const key = keyOf(day);
            const hasBooking = bookingDays.has(key);
            return (
              <button type="button" key={key} aria-pressed={key === date}
                aria-label={`${dayLabel.format(day)}${hasBooking ? ', có lịch chụp' : ''}`}
                onKeyDown={event => onKey(event, position)} onClick={() => choose(day)}>
                <span>{weekdays[position]}</span><span>{dayNumber.format(day)}</span>
                {hasBooking && <span className="appointments-day-dot" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
