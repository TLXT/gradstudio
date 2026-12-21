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
import { PhotoStudio } from '../studio-photos/PhotoStudio.jsx';
import { DateFilm, dateKey } from './DateFilm.jsx';
import { bookingRoute, bookingStatusLabel, formatDay, formatMoney, formatTime, remindersRoute } from './g7-data.js';
import { ReadState, Skeleton } from './g7-ui.jsx';
import '../../../../css/my-appointments.css';
import '../studio-photos/photo-studio.css';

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

function JournalHero({ booking, name, request, bookings }) {
  const date = booking && new Date(shootDate(booking));
  const teams = booking ? crew(booking).filter(item => item.name) : [];
  return (
    <section className="appointments-hero" aria-labelledby="ap-title">
      <div className="appointments-hero-copy">
        <p className="appointments-kicker">Nhật ký chụp ảnh{date && ` / Tháng ${dateOf(booking).slice(5, 7)}.${dateOf(booking).slice(0, 4)}`}</p>
        <h1 id="ap-title"><span className="appointments-title-line">Lịch chụp</span>{' '}
          <span className="appointments-title-script">của tôi
            <svg className="appointments-title-flourish" viewBox="0 0 320 24" preserveAspectRatio="none" aria-hidden="true">
              <path d="M4 17C88 3 194 4 310 11M47 22C140 13 233 14 316 18" />
            </svg>
          </span>
        </h1>
        <p className="appointments-hero-greeting">Chào {name}, hẹn một ngày thật đẹp.</p>
        <p className="appointments-hero-description">Xem lại cuộc hẹn và chuẩn bị cho buổi chụp của bạn.</p>
        <a className="appointments-text-link" href="#ap-schedule">Lật đến cuộc hẹn của {name} <Arrow /></a>
        {date && (
          <aside className="appointments-hero-note" aria-label={`Ghi nhớ cuộc hẹn ${booking.id}`}>
            <span className="appointments-note-day" aria-hidden="true">{dayOfMonth.format(date)}<span>{month.format(date)}</span></span>
            <div>
              <p className="appointments-note-kicker">Hẹn {name} vào {weekday.format(date).toLocaleLowerCase('vi')}</p>
              <p className="appointments-note-date"><time dateTime={dateOf(booking)}>{dateLong.format(date)}</time></p>
              <p>Có mặt <strong><Time value={arrival(booking)} /></strong> · {booking.schedule.makeup ? 'Makeup' : 'Chụp'} từ <strong><Time value={(booking.schedule.makeup ?? booking.schedule.shoot).startsAt} /></strong></p>
            </div>
          </aside>
        )}
        {teams.length > 0 && (
          <aside className="appointments-crew" aria-labelledby="ap-crew-title">
            <h2 id="ap-crew-title">Đồng hành cùng {name}</h2>
            <ul className="appointments-crew-list">{teams.map(({ label, name, slot }) => (
              <li key={label}><span className="appointments-crew-initial" aria-hidden="true">{name[0]}</span>
                <div><strong>{name}</strong><span>{label}</span></div><p><TimeRange slot={slot} /></p></li>
            ))}</ul>
          </aside>
        )}
        <nav className="appointments-film-nav" aria-label="Các phần trong nhật ký">
          <a href="#ap-schedule"><span className="appointments-film-index" aria-hidden="true">01</span><span>Cuộc hẹn</span></a>
          <a href="#ap-preparation"><span className="appointments-film-index" aria-hidden="true">02</span><span>Chuẩn bị</span></a>
          <a href="#ap-inspiration"><span className="appointments-film-index" aria-hidden="true">03</span><span>Khung hình</span></a>
        </nav>
      </div>
      <PhotoStudio request={request} bookings={bookings} />
    </section>
  );
}

export function AppointmentTicket({ booking, request, retry, detail = false }) {
  const date = new Date(shootDate(booking));
  const { payment } = booking;
  const Title = detail ? 'h2' : 'h3';
  const [printing, setPrinting] = useState(false);

  function print() {
    flushSync(() => setPrinting(true));
    try { window.print(); }
    finally { setPrinting(false); }
  }
  return (
    <article className="appointments-ticket" aria-label={`Cuộc hẹn ${booking.id}`} data-status={booking.status}
      style={{ viewTransitionName: `ticket-${booking.id}` }}>
      <div className="appointments-ticket-date">
        <time dateTime={dateOf(booking)}><span className="appointments-date-number">{dayOfMonth.format(date)}</span><span>{monthYear.format(date)}</span></time>
        <p>{weekday.format(date)}</p><span className="appointments-ticket-bars" aria-hidden="true" /><p className="appointments-ticket-code">{booking.id}</p>
      </div>
      <div className="appointments-ticket-info">
        <p className="appointments-kicker">Cuộc hẹn của {firstName(booking.customer.name)}</p><Title>{booking.package.name}</Title>
        <p className="appointments-stamp"><span>{bookingStatusLabel(booking.status)}</span></p>
        <p className="appointments-agreement">{booking.customer.name}</p>
        <dl className="appointments-ticket-times">
          <div><dt>Có mặt</dt><dd><strong><Time value={arrival(booking)} /></strong> · sớm 10 phút</dd></div>
          {crew(booking).map(({ label, name, slot, room }) => (
            <div key={label}><dt>{label}</dt><dd><TimeRange slot={slot} />{name && ` · ${name}`}{room && ` · ${room}`}</dd></div>
          ))}
        </dl>
        <details className="appointments-details">
          <summary>Chi tiết gói</summary><div><p>{booking.package.name} · {formatMoney(payment.totalAmount)}</p></div>
        </details>
        <div className="appointments-ticket-actions">
          {!detail && <Link className="appointments-text-link" to={bookingRoute(booking.id)} viewTransition>Chi tiết lịch chụp {booking.id} <Arrow /></Link>}
          <Link className="appointments-text-link" to={customerGalleryPath(booking.id)} viewTransition>Xem thư viện ảnh <Arrow /></Link>
          <button className="appointments-text-link" type="button" onClick={print}>In phiếu hẹn</button>
        </div>
      </div>
      <div className="appointments-ticket-payment">
        <p className="appointments-kicker">Cuống thanh toán</p>
        <dl className="appointments-prices">
          <div><dt>Tổng giá</dt><dd>{formatMoney(payment.totalAmount)}</dd></div>
          <div className="appointments-deposit"><dt>Cọc 30%</dt><dd>{formatMoney(payment.depositAmount)}</dd></div>
          <div><dt>Còn lại</dt><dd>{formatMoney(payment.balanceAmount)}</dd></div>
        </dl>
        <p className="appointments-balance-note">{payment.balanceStatus === 'paid' ? 'Đã thanh toán khoản còn lại.' : 'Khoản còn lại thanh toán sau buổi chụp.'}</p>
        {payment.depositStatus === 'paid' && <p>Đã thanh toán cọc.</p>}
        {booking.status === 'pending_deposit' && payment.depositStatus === 'pending' &&
          <PaymentStart request={request} bookingId={booking.id} kind="deposit" amount={payment.depositAmount} onRecheck={retry} />}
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

function Notebook({ name, booking }) {
  const [page, setPage] = useState(1);
  const [flipping, setFlipping] = useState(false);
  const leaf = useRef(null);
  const flip = useRef(null);
  const [checked, setChecked] = useState([false, false, false]);
  const next = useRef(null);
  const studioTitle = useRef(null);
  const tasks = ['Kiểm tra lại các mốc giờ trong lịch hẹn.', 'Chuẩn bị trang phục đã thống nhất.',
    booking ? `Lên kế hoạch đến trước 10 phút, lúc ${formatTime(arrival(booking))}.` : 'Lên kế hoạch đến trước giờ hẹn 10 phút.'];
  const count = checked.filter(Boolean).length;
  // Like a real notebook bound on the left: page 1 is the leaf that turns over the binding.
  // Forward, it lifts off and turns away to show page 2 under it; back, it turns down over page 2.
  function turn(target) {
    if (flip.current || target === page) return;
    const focus = () => requestAnimationFrame(() => (target === 2 ? studioTitle : next).current?.focus());
    const element = leaf.current;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still || typeof element?.animate !== 'function') { setPage(target); focus(); return; }
    const open = { transform: 'perspective(1400px) rotateY(0deg)', filter: 'brightness(1)', boxShadow: '0 0 0 transparent' };
    const lifted = { transform: 'perspective(1400px) rotateY(-55deg)', filter: 'brightness(.93)', boxShadow: '18px 8px 28px rgb(38 43 40 / 28%)', offset: 0.55 };
    const away = { transform: 'perspective(1400px) rotateY(-92deg)', filter: 'brightness(.82)', boxShadow: '4px 4px 10px rgb(38 43 40 / 12%)', opacity: 0 };
    const frames = target === 2 ? [open, lifted, away] : [away, { ...lifted, offset: 0.45 }, open];
    setFlipping(true);
    if (target === 1) setPage(1);
    flip.current = element.animate(frames, { duration: 560, easing: 'cubic-bezier(.45, .05, .25, 1)' });
    flip.current.finished.catch(() => {}).then(() => {
      flip.current = null;
      setFlipping(false);
      if (target === 2) setPage(2);
      focus();
    });
  }

  return (
    <aside className="appointments-preparation" id="ap-preparation">
      <details className="appointments-notebook" open data-ap-page={page} data-ap-flipping={flipping || undefined}>
        <summary className="appointments-notebook-cover"><span>Sổ chuẩn bị của {name}</span><span aria-hidden="true">{booking && shortDate(shootDate(booking))}</span></summary>
        <div className="appointments-notebook-pages">
          <div className="appointments-notebook-page" data-ap-notebook-page="1" inert={page !== 1} ref={leaf}>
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

export function AppointmentJournal({ booking, name }) {
  const steps = booking ? [
    { label: 'Đến và chuẩn bị', time: <Time value={arrival(booking)} />, note: 'Có mặt sớm 10 phút trước mốc đầu tiên.' },
    ...crew(booking).map(({ label, name, slot, room }) => ({
      label: name ? `${label} với ${name}` : label,
      time: <TimeRange slot={slot} />, note: room,
    })),
  ] : [];
  return (
    <div className="appointments-notebook-grid">
      <section className="appointments-journal" aria-labelledby="ap-journal-title">
        <p className="appointments-kicker">02 / Nhật ký buổi chụp</p><h2 id="ap-journal-title">Từng khoảnh khắc, thật thong thả.</h2>
        {booking ? <>
          <p className="appointments-journal-date">{dateLong.format(new Date(shootDate(booking)))} · {booking.id}</p>
          <ol className="appointments-journal-list">
            {steps.map(({ label, time, note }, index) => (
              <li key={label}><span className="appointments-step" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div><p className="appointments-journal-time">{time}</p><h3>{label}</h3>{note && <p>{note}</p>}</div></li>
            ))}
          </ol>
        </> : <p>Chưa có cuộc hẹn để ghi vào nhật ký.</p>}
      </section>
      <Notebook name={name} booking={booking} />
    </div>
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

function Schedule({ bookings, initialDate, request, retry, name }) {
  const [chosen, setChosen] = useState(null);
  const [filter, setFilter] = useState('all');
  const date = chosen ?? initialDate;
  const options = bookings.some(item => item.status === 'cancelled') ? filters : filters.slice(0, -1);
  const matching = bookings.filter(item => filter === 'all' || item.status === filter);
  const onDay = matching.filter(item => dateOf(item) === date);
  // An empty day keeps the nearest booked day on screen instead of wiping the list.
  const nearest = onDay.length || !matching.length ? null
    : matching.map(dateOf).sort((a, b) => Math.abs(Date.parse(a) - Date.parse(date)) - Math.abs(Date.parse(b) - Date.parse(date)))[0];
  const visible = nearest ? matching.filter(item => dateOf(item) === nearest) : onDay;

  return (
    <>
      <fieldset className="appointments-collection" data-ap-enhanced="true">
        <legend className="appointments-sr-only">Lọc lịch chụp theo trạng thái và ngày</legend>
        {options.map(([status, label]) => (
          <Fragment key={status}>
            <input className="appointments-filter-input" type="radio" name="appointment-filter" id={`ap-filter-${status}`}
              checked={filter === status} onChange={() => setFilter(status)} />
            <label className="appointments-filter" htmlFor={`ap-filter-${status}`}>
              {label} <span>{status === 'all' ? bookings.length : bookings.filter(item => item.status === status).length}</span>
            </label>
          </Fragment>
        ))}
        <DateFilm date={date} bookings={bookings} onDate={setChosen} />
        <div className="appointments-result">
          {nearest && (
            <p className="appointments-nearest" role="status">
              <span>Không có lịch ngày {formatDay(date)}. Đang hiện lịch gần nhất, ngày {formatDay(nearest)}.</span>
              <button type="button" className="appointments-button appointments-button-secondary" onClick={() => setChosen(nearest)}>
                Đến ngày {formatDay(nearest)}
              </button>
            </p>
          )}
          {visible.length ? visible.map(booking => <AppointmentTicket key={booking.id} booking={booking} request={request} retry={retry} />)
            : <div className="appointments-empty">
              <h3>Chưa có lịch chụp nào ở mục này.</h3>
              <button type="button" className="appointments-button appointments-button-secondary" onClick={() => {
                setChosen(initialDate);
                setFilter('all');
              }}>Xem lại ngày có lịch</button>
            </div>}
        </div>
      </fieldset>
      <AppointmentJournal name={name} booking={visible[0]} />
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
        <JournalHero name={name} booking={featured} request={request} bookings={bookings} />
        <section className="appointments-schedule" id="ap-schedule" aria-labelledby="ap-schedule-title" tabIndex={-1}>
          <div className="appointments-section-heading">
            <div><p className="appointments-kicker">01 / Cuộc hẹn</p><h2 id="ap-schedule-title">Đã hẹn một buổi chiều.</h2></div>
            <div className="appointments-section-note">
              {featured && <p>{monthYear.format(new Date(shootDate(featured)))}</p>}
              <Link className="appointments-text-link" to={remindersRoute}>Nhắc lịch <Arrow /></Link>
            </div>
          </div>
          <ReadState resource={resource} label="lịch chụp" empty="Bạn chưa có lịch chụp." skeleton={<Skeleton count={2} />}>
            {() => <Schedule bookings={bookings} initialDate={dateOf(featured)} name={name} request={request} retry={resource.retry} />}
          </ReadState>
          {resource.status !== 'ready' || !bookings.length ? <AppointmentJournal name={name} /> : null}
        </section>
        <InspirationBoard resource={catalogue} />
        <AppointmentFAQ booking={featured} />
      </div>
    </div>
  );
}
