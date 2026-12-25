import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { stylePhotos } from '../catalogue/model.js';
import ResourceState from '../customer-chat/ResourceState.jsx';
import { chatPath } from '../customer-chat/paths.js';
import { bookingIdKey } from './personal.js';
import { bookingsRoute, formatDay, formatTime } from './g7-data.js';

const tasks = ['Trang phục đã thống nhất với studio', 'Phụ kiện và đồ dùng cá nhân', 'Giấy tờ cần mang theo'];
const titles = ['Chuẩn bị', 'Studio', 'Phong cách', 'Ghi chú'];

function readBook(key) {
  const empty = { checked: [], pins: [], address: '', notes: '' };
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (
      Array.isArray(data?.checked) &&
      Array.isArray(data.pins) &&
      typeof data.address === 'string' &&
      typeof data.notes === 'string'
    )
      return data;
  } catch {
    /* Private browsing or damaged data. */
  }
  return empty;
}

export function useBook(userId, id) {
  const key = bookingIdKey(userId, id) + ':book';
  const [record, setRecord] = useState(() => ({ key, data: readBook(key) }));
  if (record.key !== key) setRecord({ key, data: readBook(key) });

  function update(fields) {
    const data = { ...record.data, ...fields };
    try {
      localStorage.setItem(key, JSON.stringify(data));
      setRecord({ key, data });
    } catch {
      setRecord({ key, data, failed: true });
    }
  }
  function toggle(field, value) {
    const items = record.data[field];
    update({ [field]: items.includes(value) ? items.filter((item) => item !== value) : [...items, value] });
  }
  return { ...record.data, failed: record.failed, toggle, update };
}

export function Notebook({ name, booking, book, catalogue, detail }) {
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState(null);
  const pages = useRef(null);
  const focusTitle = useRef(false);
  const { checked, address, notes, pins, update, toggle } = book;
  const shoot = booking.schedule.shoot;

  // The upper sheet always rotates around the left binding, in reverse on the way back.
  useLayoutEffect(() => {
    if (turn === null) {
      if (focusTitle.current) pages.current.children[page].querySelector('h2').focus({ preventScroll: true });
      focusTitle.current = false;
      return;
    }
    const leaf = pages.current.children[Math.min(page, turn)];
    const finish = () => {
      focusTitle.current = true;
      setPage(turn);
      setTurn(null);
    };
    if (!leaf.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    const animation = leaf.animate(
      [
        { transform: 'perspective(1400px) rotateY(0)', filter: 'brightness(1)', boxShadow: '0 0 0 transparent' },
        {
          transform: 'perspective(1400px) rotateY(-55deg)',
          filter: 'brightness(.93)',
          boxShadow: '18px 8px 28px rgb(38 43 40 / 28%)',
          offset: 0.55,
        },
        { transform: 'perspective(1400px) rotateY(-92deg)', filter: 'brightness(.82)', opacity: 0 },
      ],
      { duration: 520, easing: 'cubic-bezier(.45,.05,.25,1)', direction: turn > page ? 'normal' : 'reverse' },
    );
    animation.onfinish = finish;
    return () => {
      animation.onfinish = null;
      animation.cancel();
    };
  }, [page, turn]);

  const content = [
    <>
      <div className="appointments-progress">
        <p>
          <strong>{checked.length}</strong>/{tasks.length} việc đã sẵn sàng
        </p>
        <progress value={checked.length} max={tasks.length} aria-label="Tiến độ chuẩn bị" />
      </div>
      <fieldset className="appointments-checklist">
        <legend className="appointments-sr-only">Ba việc cần chuẩn bị</legend>
        {tasks.map((task, index) => (
          <label key={task}>
            <input type="checkbox" checked={checked.includes(index)} onChange={() => toggle('checked', index)} />
            <span>{task}</span>
          </label>
        ))}
      </fieldset>
    </>,
    <>
      <p>
        <strong>GradStudio · {booking.resourceLabels.room}</strong>
      </p>
      <p>
        {booking.resourceLabels.photographer} · {formatTime(shoot.startsAt)}–{formatTime(shoot.endsAt)}
      </p>
      <label>
        Địa chỉ studio bạn đã nhận
        <input type="text" value={address} maxLength={300} onChange={(e) => update({ address: e.target.value })} />
      </label>
      {address.trim() ? (
        <a
          className="appointments-text-link"
          target="_blank"
          rel="noreferrer"
          href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address.trim())}
        >
          Chỉ đường trên Google Maps ↗
        </a>
      ) : (
        <Link className="appointments-text-link" to={chatPath}>
          Hỏi studio địa chỉ
        </Link>
      )}
    </>,
    <>
      {!pins.length ? (
        <p>Chưa ghim ảnh cho phiếu này.</p>
      ) : (
        <ResourceState resource={catalogue}>
          {(data) => {
            const photos = stylePhotos(data).filter((photo) => pins.includes(photo.id));
            return photos.length ? (
              <div className="ap-pinned">
                {photos.map((photo) => (
                  <figure key={photo.id}>
                    <img src={photo.src} alt={photo.alt} loading="lazy" />
                    <figcaption>{photo.title}</figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <p>Ảnh đã ghim hiện không có trong danh mục.</p>
            );
          }}
        </ResourceState>
      )}
      {detail ? (
        <Link
          className="appointments-text-link"
          to={bookingsRoute + '?booking=' + encodeURIComponent(booking.id) + '#ap-inspiration'}
        >
          Mở bảng ghim ảnh
        </Link>
      ) : (
        <a className="appointments-text-link" href="#ap-inspiration">
          Mở bảng ghim ảnh
        </a>
      )}
    </>,
    <label>
      Lời nhắc cá nhân và yêu cầu đặc biệt
      <textarea rows={5} maxLength={2000} value={notes} onChange={(e) => update({ notes: e.target.value })} />
      <small>
        Chỉ lưu trên trình duyệt này. Muốn gửi yêu cầu, hãy <Link to={chatPath}>nhắn studio</Link>.
      </small>
    </label>,
  ];
  return (
    <aside className="appointments-preparation" id="ap-preparation">
      <details className="appointments-notebook" open data-ap-page={page + 1}>
        <summary className="appointments-notebook-cover">
          <span>Sổ chuẩn bị của {name}</span>
          <span>
            {booking.id} · {formatDay(shoot.startsAt).slice(0, 5)}
          </span>
        </summary>
        <div className="appointments-notebook-pages" ref={pages}>
          {titles.map((title, index) => (
            <div
              className="appointments-notebook-page"
              key={title}
              data-ap-away={(index !== page && index !== turn) || undefined}
              data-leaf={(turn !== null && index === Math.min(turn, page)) || undefined}
              inert={index !== page}
            >
              <p className="appointments-kicker">0{index + 1} / 04</p>
              <h2 tabIndex={-1}>{title}</h2>
              {content[index]}
            </div>
          ))}
        </div>
        <div className="ap-tabs" role="group" aria-label="Trang sổ chuẩn bị">
          {titles.map((title, index) => (
            <button
              type="button"
              key={title}
              aria-pressed={index === page}
              onClick={() => {
                if (turn === null && index !== page) setTurn(index);
              }}
            >
              {title}
            </button>
          ))}
        </div>
        {book.failed && <p role="alert">Không thể lưu sổ trên trình duyệt này.</p>}
      </details>
    </aside>
  );
}
