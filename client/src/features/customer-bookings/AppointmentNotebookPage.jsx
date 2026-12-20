import { Fragment, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import { EmptyState } from '../../components/DataState.jsx';
import { getCatalogue } from '../catalogue/api.js';
import { stylePhotos } from '../catalogue/model.js';
import { customerGalleryPath } from '../customer-gallery/api.js';
import ResourceState from '../customer-chat/ResourceState.jsx';
import { useResource } from '../customer-chat/useResource.js';
import { PaymentStart } from '../payments/payment-start.jsx';
import { DateFilm, dateKey } from './DateFilm.jsx';
import { bookingRoute, bookingStatusLabel, formatDay, formatMoney, formatTime, remindersRoute } from './g7-data.js';
import { ReadState } from './g7-ui.jsx';
import '../../../../css/my-appointments.css';
import './booking-board.css';

const dateParts = { timeZone: 'Asia/Ho_Chi_Minh' };
const dateLong = new Intl.DateTimeFormat('vi-VN', { ...dateParts, dateStyle: 'long' });
const weekday = new Intl.DateTimeFormat('vi-VN', { ...dateParts, weekday: 'long' });
const monthYear = new Intl.DateTimeFormat('vi-VN', { ...dateParts, month: 'long', year: 'numeric' });
const dayOfMonth = new Intl.DateTimeFormat('vi-VN', { ...dateParts, day: 'numeric' });
const month = new Intl.DateTimeFormat('vi-VN', { ...dateParts, month: 'long' });
const filters = [
  ['all', 'Tất cả'],
  ['pending_deposit', 'Chờ cọc'],
  ['booked', 'Đã đặt lịch'],
  ['completed', 'Hoàn thành'],
  ['cancelled', 'Đã hủy'],
];

const shootDate = booking => booking.schedule.shoot.startsAt;
const dateOf = booking => dateKey(shootDate(booking));
const arrival = booking => new Date(Date.parse((booking.schedule.makeup ?? booking.schedule.shoot).startsAt) - 600_000);
const firstName = name => name.trim().split(/\s+/).at(-1);
const shortDate = date => formatDay(date).slice(0, 5);

function recentBookings(bookings) {
  const updated = booking => Date.parse(booking.updatedAt) || 0;
  return bookings.toSorted((first, second) => (
    Number(first.status === 'cancelled') - Number(second.status === 'cancelled')
    || updated(second) - updated(first)
    || Date.parse(shootDate(first)) - Date.parse(shootDate(second))
  ));
}

function Arrow() {
  return <svg className="appointments-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
}

function Time({ value }) {
  return <time dateTime={new Date(value).toISOString()}>{formatTime(value)}</time>;
}

function TimeRange({ slot }) {
  return <><Time value={slot.startsAt} />–<Time value={slot.endsAt} /></>;
}

function crew(booking) {
  const { schedule, resourceLabels } = booking;
  return [
    { label: 'Makeup', name: resourceLabels.makeupStaff, slot: schedule.makeup },
    { label: 'Chụp ảnh', name: resourceLabels.photographer, slot: schedule.shoot, room: resourceLabels.room },
  ].filter(item => item.slot);
}

// ISO week number of a yyyy-mm-dd studio date.
function weekNumber(key) {
  const date = new Date(key + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + 3 - (date.getUTCDay() + 6) % 7);
  return 1 + Math.floor((date - Date.UTC(date.getUTCFullYear(), 0, 1)) / 604_800_000);
}

// The booking card of Figma screen 3: code and status, facts, prices and the deposit button.
export function AppointmentTicket({ booking, request, retry, detail = false }) {
  const date = new Date(shootDate(booking));
  const { payment, schedule } = booking;
  const Title = detail ? 'h2' : 'h3';
  const first = schedule.makeup ?? schedule.shoot;
  const hours = (Date.parse(schedule.shoot.endsAt) - Date.parse(schedule.shoot.startsAt)) / 3_600_000;
  const [printing, setPrinting] = useState(false);

  function print() {
    flushSync(() => setPrinting(true));
    try { window.print(); }
    finally { setPrinting(false); }
  }
  return (
    <article className="board-card board-booking" aria-label={`Cuộc hẹn ${booking.id}`} data-status={booking.status}>
      <div className="board-booking-head">
        <p className="board-code">{booking.id}</p>
        <p className="board-badge">{bookingStatusLabel(booking.status)}</p>
      </div>
      <Title className="board-booking-title">Chụp ảnh tốt nghiệp</Title>
      <dl className="board-facts">
        <div><dt>Gói</dt><dd>{booking.package.name}</dd></div>
        <div><dt>Bao gồm</dt><dd>{schedule.makeup ? 'Makeup · ' : ''}{hours} giờ chụp</dd></div>
        <div><dt>Ngày</dt><dd><time dateTime={dateOf(booking)}>{weekday.format(date)}, {formatDay(date)}</time></dd></div>
        <div><dt>Bắt đầu</dt><dd><Time value={first.startsAt} />{schedule.makeup ? ' (makeup)' : ''}</dd></div>
      </dl>
      <dl className="board-prices">
        <div><dt>Giá gói</dt><dd>{formatMoney(payment.totalAmount)}</dd></div>
        <div className="board-deposit"><dt>Cọc 30%</dt><dd>{formatMoney(payment.depositAmount)}</dd></div>
        <div className="board-balance">
          <dt>Còn lại 70% · {payment.balanceStatus === 'paid' ? 'Đã thanh toán' : 'Thanh toán sau buổi chụp'}</dt>
          <dd>{formatMoney(payment.balanceAmount)}</dd>
        </div>
      </dl>
      {payment.depositStatus === 'paid' && <p className="board-paid">Đã thanh toán cọc.</p>}
      {booking.status === 'pending_deposit' && payment.depositStatus === 'pending' &&
        <PaymentStart request={request} bookingId={booking.id} kind="deposit" onRecheck={retry} />}
      <div className="board-links">
        {!detail && <Link to={bookingRoute(booking.id)}>Chi tiết lịch chụp {booking.id}</Link>}
        <Link to={customerGalleryPath(booking.id)}>Xem thư viện ảnh</Link>
        <button type="button" onClick={print}>In phiếu hẹn</button>
      </div>
      {printing && createPortal(
        <section className="appointments-page appointments-page--react appointments-receipt" aria-label="Phiếu hẹn">
          <p>GradStudio · {booking.id}</p><h2>Phiếu hẹn của {booking.customer.name}</h2>
          <p>{dateLong.format(date)} · {booking.package.name}</p><p>{bookingStatusLabel(booking.status)}</p>
          <dl>
            <div><dt>Có mặt</dt><dd><Time value={arrival(booking)} /></dd></div>
            {crew(booking).map(({ label, name, slot, room }) => (
              <div key={label}><dt>{label}</dt><dd><TimeRange slot={slot} />{name && ` · ${name}`}{room && ` · ${room}`}</dd></div>
            ))}
            <div><dt>Tổng giá</dt><dd>{formatMoney(payment.totalAmount)}</dd></div>
            <div><dt>Cọc 30%</dt><dd>{formatMoney(payment.depositAmount)}</dd></div>
            <div><dt>Còn lại</dt><dd>{formatMoney(payment.balanceAmount)}</dd></div>
          </dl>
          <p>Phiếu hẹn từ môi trường thử nghiệm GradStudio.</p>
        </section>, document.body)}
    </article>
  );
}

// The day's steps as the vertical timeline of the Figma screen.
export function DayTimeline({ booking }) {
  const date = new Date(shootDate(booking));
  return (
    <div className="board-day">
      <h3 className="board-day-title">{weekday.format(date)}, {shortDate(date)} · Ngày của {firstName(booking.customer.name)} · {booking.id}</h3>
      <ol className="board-timeline">
        {crew(booking).map(({ label, name, slot, room }, index) => (
          <li key={label} data-step={room === undefined ? 'makeup' : 'shoot'}>
            <p className="board-time"><TimeRange slot={slot} /></p>
            <p className="board-step">{name ? `${label} với ${name}` : label}</p>
            {index === 0 && <p className="board-note">Có mặt <Time value={arrival(booking)} />, sớm 10 phút để chuẩn bị</p>}
            {room && <p className="board-note">{room}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function StudioMap() {
  return (
    <section className="board-card board-map" aria-label="GradStudio">
      <div className="board-map-art" aria-hidden="true"><span>GradStudio</span></div>
      <p><strong>GradStudio</strong><span>TP. Hồ Chí Minh · Bản đồ minh họa</span></p>
    </section>
  );
}

export function BookingDetailBoard({ booking, request, retry }) {
  return (
    <div className="board-grid">
      <section className="board-card board-calendar" aria-label="Lịch trong ngày"><DayTimeline booking={booking} /></section>
      <div className="board-side">
        <AppointmentTicket booking={booking} request={request} retry={retry} detail />
        <StudioMap />
      </div>
    </div>
  );
}

function Notebook({ name, booking }) {
  const [page, setPage] = useState(1);
  const [turned, setTurned] = useState(false);
  const [checked, setChecked] = useState([false, false, false]);
  const next = useRef(null);
  const studioTitle = useRef(null);
  const tasks = ['Kiểm tra lại các mốc giờ trong lịch hẹn.', 'Chuẩn bị trang phục đã thống nhất.',
    booking ? `Lên kế hoạch đến trước 10 phút, lúc ${formatTime(arrival(booking))}.` : 'Lên kế hoạch đến trước giờ hẹn 10 phút.'];
  const count = checked.filter(Boolean).length;
  function turn(target) {
    setPage(target);
    setTurned(true);
    requestAnimationFrame(() => (target === 2 ? studioTitle : next).current?.focus());
  }

  return (
    <aside className="appointments-preparation" id="ap-preparation">
      <details className="appointments-notebook" open data-ap-page={page} data-ap-turning={turned}>
        <summary className="appointments-notebook-cover"><span>Sổ chuẩn bị của {name}</span><span aria-hidden="true">{booking && shortDate(shootDate(booking))}</span></summary>
        <div className="appointments-notebook-pages">
          <div className="appointments-notebook-page" data-ap-notebook-page="1" inert={page !== 1}>
            <p className="appointments-kicker">01 / Một chút chuẩn bị</p><h2>Mang theo tâm trạng thật vui.</h2>
            <p>Góc chuẩn bị dành cho một buổi chụp nhẹ nhàng.</p>
            <div className="appointments-progress"><p><strong>{count}</strong>/{tasks.length} việc đã sẵn sàng</p>
              <progress value={count} max={tasks.length} aria-label="Tiến độ chuẩn bị" /></div>
            <fieldset className="appointments-checklist">
              <legend className="appointments-sr-only">Ba việc cần chuẩn bị</legend>
              {tasks.map((task, index) => (
                <label key={index}><input type="checkbox" checked={checked[index]} onChange={event => {
                  const value = event.target.checked;
                  setChecked(previous => previous.map((item, position) => position === index ? value : item));
                }} /><span>{task}</span></label>
              ))}
            </fieldset>
            <button type="button" className="appointments-text-link appointments-notebook-next" ref={next} onClick={() => turn(2)}>Thông tin studio <Arrow /></button>
          </div>
          <div className="appointments-notebook-page" data-ap-notebook-page="2" inert={page !== 2}>
            <p className="appointments-kicker">02 / Nơi mình gặp nhau</p><h2 tabIndex={-1} ref={studioTitle}>Thông tin studio</h2>
            <p><strong>GradStudio{booking?.resourceLabels.room && ` · ${booking.resourceLabels.room}`}</strong></p>
            {booking && <p>{booking.resourceLabels.photographer && `Chụp với ${booking.resourceLabels.photographer} · `}<TimeRange slot={booking.schedule.shoot} /></p>}
            <button type="button" className="appointments-text-link appointments-notebook-back" onClick={() => turn(1)}><Arrow /> Về trang chuẩn bị</button>
          </div>
        </div>
      </details>
    </aside>
  );
}

function InspirationBoard({ resource }) {
  const [unpinned, setUnpinned] = useState(() => new Set());
  const [view, setView] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  return (
    <section className="appointments-inspiration" id="ap-inspiration" aria-labelledby="ap-inspiration-title">
      <div className="appointments-section-heading">
        <div><p className="appointments-kicker">03 / Vài khung hình gợi ý</p><h2 id="ap-inspiration-title">Giữ lại một chút thanh xuân.</h2></div>
        <p className="appointments-section-note">Ảnh tham khảo phong cách.</p>
      </div>
      <ResourceState resource={resource}>{data => {
        const photos = stylePhotos(data);
        if (!photos.length) return <EmptyState>Chưa có ảnh tham khảo phong cách.</EmptyState>;
        return <div className="appointments-photo-board">
        <p className="appointments-board-label">Bảng ghim ảnh</p>
        <div className="appointments-gallery">
          {photos.map((photo, index) => (
            <figure className="appointments-polaroid" key={photo.id}>
              <button type="button" className="appointments-photo-pin" aria-label={`Ghim ảnh ${photo.title}`} aria-pressed={!unpinned.has(photo.id)}
                onClick={() => setUnpinned(previous => {
                  const next = new Set(previous);
                  if (!next.delete(photo.id)) next.add(photo.id);
                  return next;
                })} />
              <a href={photo.src} aria-label={`Mở ảnh tham khảo ${photo.title}`} aria-haspopup="dialog" aria-controls="ap-image-dialog" onClick={event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                opener.current = event.currentTarget;
                flushSync(() => setView(photo));
                dialog.current.showModal();
              }}>
                <img src={photo.src} alt={photo.alt} width="420" height="350" loading="lazy" />
                <span className="appointments-photo-affordance" aria-hidden="true">Xem ảnh <Arrow /></span>
              </a>
              <figcaption><span className="appointments-frame-number">0{index + 1} /</span> {photo.title}</figcaption>
            </figure>
          ))}
        </div>
        </div>;
      }}</ResourceState>
      <dialog ref={dialog} id="ap-image-dialog" className="appointments-dialog appointments-image-dialog" aria-labelledby="ap-image-title" onClose={() => {
        setView(null);
        opener.current?.focus();
      }}>
        <div className="appointments-image-dialog-heading">
          <h2 id="ap-image-title">Ảnh gợi ý phong cách</h2>
          <form method="dialog"><button className="appointments-button appointments-button-secondary" type="submit" autoFocus>Đóng ảnh</button></form>
        </div>
        <p>Ảnh tham khảo phong cách chụp.</p>
        <div className="appointments-photo-developer"><div className="appointments-photo-print-window">
          {view && <figure className={view.height > view.width ? 'appointments-photo-print-portrait' : undefined}>
            <img src={view.src} alt={view.alt} /><figcaption>{view.title}</figcaption>
          </figure>}
        </div></div>
      </dialog>
    </section>
  );
}

function AppointmentFAQ({ booking }) {
  return (
    <section className="appointments-faq" aria-labelledby="ap-faq-title">
      <div><p className="appointments-kicker">Ghi chú bên lề</p><h2 id="ap-faq-title">Bạn có thể đang băn khoăn…</h2></div>
      <div>
        <details className="appointments-details"><summary>Khi nào tôi cần có mặt?</summary><div><p>Có mặt 10 phút trước mốc đầu tiên{booking && <> lúc <Time value={arrival(booking)} /></>}.</p></div></details>
        <details className="appointments-details"><summary>Tôi cần cọc bao nhiêu?</summary><div><p>Cọc 30%{booking && <> cho lịch {booking.id} là {formatMoney(booking.payment.depositAmount)}</>}.</p></div></details>
        <details className="appointments-details"><summary>Khoản còn lại thanh toán lúc nào?</summary><div><p>Thanh toán sau buổi chụp{booking && <>. Số tiền là {formatMoney(booking.payment.balanceAmount)}</>}.</p></div></details>
      </div>
    </section>
  );
}

function Schedule({ bookings, initialDate, request, retry }) {
  const [chosen, setChosen] = useState(null);
  const [filter, setFilter] = useState('all');
  const date = chosen ?? initialDate;
  const options = bookings.some(item => item.status === 'cancelled') ? filters : filters.slice(0, -1);
  const matching = bookings.filter(item => filter === 'all' || item.status === filter);
  const visible = matching.filter(item => dateOf(item) === date);

  function choose(status) {
    setFilter(status);
    // jump to a day that has a booking of the chosen status
    const first = bookings.find(item => status === 'all' || item.status === status);
    if (first) setChosen(dateOf(first));
  }

  return (
    <>
      <div className="board-tabs" role="group" aria-label="Lọc theo trạng thái">
        {options.map(([status, label]) => (
          <button type="button" key={status} aria-pressed={filter === status} onClick={() => choose(status)}>
            {label} <span>{status === 'all' ? bookings.length : bookings.filter(item => item.status === status).length}</span>
          </button>
        ))}
      </div>
      <div className="board-grid">
        <section className="board-card board-calendar" aria-label="Lịch theo tuần">
          <div className="board-week-head"><p>{monthYear.format(new Date(date))}</p><p>Tuần {weekNumber(date)}</p></div>
          <DateFilm date={date} bookings={matching} onDate={setChosen} />
          {visible.length
            ? visible.map(booking => <DayTimeline key={booking.id} booking={booking} />)
            : <div className="board-empty">
              <h3>Chưa có lịch chụp nào ở mục này.</h3>
              <button type="button" onClick={() => { setChosen(initialDate); setFilter('all'); }}>Xem lại ngày có lịch</button>
            </div>}
        </section>
        <div className="board-side">
          {visible.map(booking => <AppointmentTicket key={booking.id} booking={booking} request={request} retry={retry} />)}
          <StudioMap />
        </div>
      </div>
    </>
  );
}

export function AppointmentNotebookPage({ resource, request }) {
  const { user } = useAuth();
  const catalogue = useResource(getCatalogue);
  const name = firstName(user.name);
  const bookings = recentBookings(resource.data ?? []);
  const featured = bookings[0];
  return (
    <div className="appointments-page appointments-page--react">
      <div className="appointments-shell">
        <section className="board" id="ap-schedule" aria-labelledby="ap-title" tabIndex={-1}>
          <header className="board-header">
            <div>
              <h1 id="ap-title">Lịch chụp của tôi</h1>
              <p>Xem lại lịch đã thống nhất với studio và thanh toán cọc để giữ lịch.</p>
            </div>
            <Link to={remindersRoute}>Nhắc lịch</Link>
          </header>
          <ReadState resource={resource} label="lịch chụp" empty="Bạn chưa có lịch chụp.">
            {() => <Schedule bookings={bookings} initialDate={dateOf(featured)} request={request} retry={resource.retry} />}
          </ReadState>
        </section>
        <Notebook name={name} booking={featured} />
        <InspirationBoard resource={catalogue} />
        <AppointmentFAQ booking={featured} />
      </div>
    </div>
  );
}
